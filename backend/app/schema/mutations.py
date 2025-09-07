import uuid
import datetime
import base64
import strawberry
import re
import math

from typing import List, Optional
from firebase_admin import db

from .types import (
    SessionMember,
    TipResponse,
    SplitEvenlyResponse,
    Item,
    Receipt,
    Session,
    FinalizePaymentResponse,
    AddMemberResponse,
)
from app.services.ocr import parse_receipt, extract_items_from_text
from app.broadcast import broadcaster


def extract_total_amount(text: str) -> Optional[float]:
    lines = text.lower().splitlines()
    for line in lines:
        if ("total" in line or "amount" in line) and "subtotal" not in line:
            match = re.search(r"\$?(\d+(?:\.\d{2})?)", line)
            if match:
                return float(match.group(1))
    return None

@strawberry.type
class Mutation:

    @strawberry.mutation
    def create_session(
        self,
        leader_user_id: str,
        session_name: str,
    ) -> Session:
        session_id = str(uuid.uuid4())
        session_code = str(uuid.uuid4())[:6].upper()
        created_at = datetime.datetime.utcnow().isoformat() + "Z"

        session_data = {
            "session_code": session_code,
            "leader_user_id": leader_user_id,
            "session_name": session_name,
            "total_bill_amount": 0.0,
            "split_method": "itemized",
            "created_at": created_at,
            "status": "open",
            "tip": 0.0,
            "members": {
                leader_user_id: {
                    "allocated_amount": 0.0,
                    "acceptance_status": "accepted",
                    "assigned_items": [],
                }
            },
            "items": {},
        }

        db.reference(f"/sessions/{session_id}").set(session_data)

        # return the initial Session object
        return Session(
            id=session_id,
            session_code=session_code,
            session_name=session_name,
            leader_user_id=leader_user_id,
            total_bill_amount=0.0,
            split_method="itemized",
            created_at=created_at,
            status="open",
            tip=0.0,
            members=[
                SessionMember(
                    user_id=leader_user_id,
                    allocated_amount=0.0,
                    acceptance_status="accepted",
                    assigned_items=[],
                )
            ],
            receipt_id=None,
            items=[],
        )

    @strawberry.mutation
    async def add_member(self, session_id: str, member_id: str) -> SessionMember:
        # Write the new member into Firebase
        new_member = {
            "allocated_amount": 0.0,
            "acceptance_status": "accepted",
            "assigned_items": [],
        }
        db.reference(f"/sessions/{session_id}/members/{member_id}").set(new_member)

        # Broadcast to any subscribers
        await broadcaster.publish(
            channel=f"session_{session_id}_members",
            message={
                "user_id": member_id,
                "allocated_amount": 0.0,
                "acceptance_status": "accepted",
                "assigned_items": [],
            },
        )

        return SessionMember(
            user_id=member_id,
            allocated_amount=0.0,
            acceptance_status="accepted",
            assigned_items=[],
        )

    @strawberry.mutation
    async def upload_receipt(self, session_id: str, image_base64: str, image_url: str) -> Receipt:
        try:
            # Decode base64 image to bytes
            image_bytes = base64.b64decode(image_base64)

            # OCR the receipt image to text
            extracted_text = parse_receipt(image_bytes)

            # Extract total amount from OCR text
            total_amount = extract_total_amount(extracted_text)
            if total_amount is None:
                raise Exception("Could not extract total amount from receipt")

            # (Optional) Extract items for internal use or future features
            parsed_items = extract_items_from_text(extracted_text)

            # Create a new receipt ID and timestamp
            receipt_id = str(uuid.uuid4())
            uploaded_at = datetime.datetime.utcnow().isoformat() + "Z"

            # Save receipt info in Firebase
            db.reference(f"receipts/{receipt_id}").set({
                "session_id": session_id,
                "image_url": image_url,
                "uploaded_at": uploaded_at,
                "total_amount": total_amount
            })

            # Save items in DB (you can skip returning them if you want)
            items_to_return = []
            for item in parsed_items:
                item_id = str(uuid.uuid4())
                item_data = {
                    "session_id": session_id,
                    "receipt_id": receipt_id,
                    "item_name": item["item_name"],
                    "item_price": item["item_price"]
                }
                db.reference(f"items/{item_id}").set(item_data)
                items_to_return.append(Item(
                    item_id=item_id,
                    item_name=item["item_name"],
                    item_price=item["item_price"],
                    session_id=session_id
                ))

            # Update the session with this receipt and total amount
            session_ref = db.reference(f"/sessions/{session_id}")
            session_ref.update({
                "total_bill_amount": total_amount,
                "split_method": "even",  # default split method; can toggle later
                "receipt_id": receipt_id
            })

            return Receipt(
                receipt_id=receipt_id,
                session_id=session_id,
                image_url=image_url,
                uploaded_at=uploaded_at,
                total_amount=total_amount,
                items=items_to_return
            )
        except Exception as e:
            raise Exception(f"Failed to process receipt: {str(e)}")

    @strawberry.mutation
    def update_item(
        self,
        item_id: str,
        item_name: str,
        item_price: float,
    ) -> Item:
        db.reference(f"/items/{item_id}").update({
            "item_name": item_name,
            "item_price": item_price,
        })
        return Item(item_id=item_id, item_name=item_name, item_price=item_price)

    @strawberry.mutation
    def set_tip(
        self,
        session_id: str,
        amount: float,
    ) -> TipResponse:
        session_ref = db.reference(f"/sessions/{session_id}")
        if not session_ref.get():
            return TipResponse(success=False, message="Session not found")

        session_ref.update({"tip": amount})
        return TipResponse(success=True, message=f"Tip set to {amount}")

    @strawberry.mutation
    def split_evenly(self, session_id: str) -> SplitEvenlyResponse:
        session_ref = db.reference(f"/sessions/{session_id}")
        session = session_ref.get()
        members = session.get("members", {})
        tip = session.get("tip", 0.0)
        total_cost = session.get("total_bill_amount", 0.0) + tip
        leader_user_id = session.get("leader_user_id")

        if not members:
            return SplitEvenlyResponse(success=False, total_per_user=0.0)

        per_user = math.ceil((total_cost / len(members)) * 100) / 100

        for uid in members:
            acceptance_status = "accepted" if uid == leader_user_id else "pending"
            db.reference(f"/sessions/{session_id}/members/{uid}").update({
                "allocated_amount": per_user,
                "acceptance_status": acceptance_status
            })

        db.reference(f"/sessions/{session_id}").update({
        "split_completed": True
        })
        print(f"Marked session {session_id} as split_completed = True")

        return SplitEvenlyResponse(success=True, total_per_user=per_user)


    @strawberry.mutation
    def accept_share(
        self,
        session_id: str,
        user_id: str,
    ) -> SessionMember:
        ref = db.reference(f"/sessions/{session_id}/members/{user_id}")
        ref.update({"acceptance_status": "accepted"})
        data = ref.get()
        return SessionMember(
            user_id=user_id,
            allocated_amount=data.get("allocated_amount", 0.0),
            acceptance_status=data.get("acceptance_status", "accepted"),
            assigned_items=data.get("assigned_items", []),
        )

    @strawberry.mutation
    def assign_items(
        self,
        session_id: str,
        member_id: str,
        assigned_items: List[str],
    ) -> SessionMember:
        session_ref = db.reference(f"/sessions/{session_id}")
        session = session_ref.get()
        items_data = session.get("items", {})
        members = session.get("members", {})
        tip = session.get("tip", 0.0)

        print(f"Session tip: {tip}")
        print(f"Number of members: {len(members)}")

        # Normalize items_data: convert list to dict if needed
        if isinstance(items_data, list):
            try:
                items_data = {item["id"]: item for item in items_data if "id" in item}
                # Optionally persist the normalized dict back to Firebase
                session_ref.child("items").set(items_data)
                print("Normalized items_data from list to dict.")
            except Exception as e:
                print(f"Failed to normalize items_data: {e}")
                items_data = {}

        total_alloc = sum(
            items_data[item_id]["item_price"]
            for item_id in assigned_items
            if item_id in items_data
        )
        print(f"Total assigned items price for member {member_id}: {total_alloc}")

        num_members = len(members) if members else 1
        tip_per_member = round(tip / num_members, 2)
        print(f"Tip per member: {tip_per_member}")

        total_with_tip = total_alloc + tip_per_member
        print(f"Total with tip for member {member_id}: {total_with_tip}")

        member_ref = db.reference(f"/sessions/{session_id}/members/{member_id}")
        member_ref.update({
            "allocated_amount": total_with_tip,
            "assigned_items": assigned_items,
            "acceptance_status": "pending",
        })

        # Mark split completed flag
        db.reference(f"/sessions/{session_id}").update({
            "split_completed": True
        })
        print(f"Marked session {session_id} as split_completed = True")

        M = member_ref.get()
        return SessionMember(
            user_id=member_id,
            allocated_amount=M.get("allocated_amount", 0.0),
            acceptance_status=M.get("acceptance_status", "pending"),
            assigned_items=M.get("assigned_items", []),
        )





    @strawberry.mutation
    def finalize_payment(
        self,
        session_id: str,
        amount: float,
        card_number: str,
        expiry_date: str,
        cvv: str,
    ) -> FinalizePaymentResponse:
        payment_id = str(uuid.uuid4())
        paid_at = datetime.datetime.utcnow().isoformat() + "Z"

        db.reference(f"/payments/{payment_id}").set({
            "session_id": session_id,
            "amount": amount,
            "card_number": card_number,
            "expiry_date": expiry_date,
            "cvv": cvv,
            "payment_date": paid_at,
            "status": "completed",
        })

        # mark session as paid
        db.reference(f"/sessions/{session_id}").update({"status": "paid"})

        return FinalizePaymentResponse(
            success=True,
            message=f"Payment {payment_id} recorded successfully",
        )
    
    @strawberry.mutation
    def create_item(
        self,
        session_id: str,         # ✅ Declare type normally
        item_name: str,
        item_price: float,
    ) -> Item:
        item_id = str(uuid.uuid4())

        item_data = {
            "session_id": session_id,
            "item_name": item_name,
            "item_price": item_price,
        }

        # Write to global /items collection
        db.reference(f"/items/{item_id}").set(item_data)

        # Also attach to the specific session’s items list
        db.reference(f"/sessions/{session_id}/items/{item_id}").set(item_data)

        return Item(
            item_id=item_id,
            item_name=item_name,
            item_price=item_price,
            session_id=session_id,  # ✅ Make sure Item type includes this
        )

import strawberry
from .types import Session, SessionMember, Payment, Item
from firebase_admin import db
from typing import Optional


@strawberry.type
class Query:
    @strawberry.field
    def get_session(self, session_id: str) -> Session:
        ref = db.reference(f"/sessions/{session_id}")
        data = ref.get()
        members = [
        SessionMember(
            user_id=k,
            allocated_amount=v.get("allocated_amount", 0.0),
            acceptance_status=v.get("acceptance_status", "pending"),
            assigned_items=v.get("assigned_items", []),
            )
            for k, v in data.get("members", {}).items()
        ]
        items = [
            Item(item_id=k, **v)
            for k, v in data.get("items", {}).items()
        ]
        return Session(
            id=session_id,
            session_code=data["session_code"],
            session_name = data["session_name"],
            leader_user_id=data["leader_user_id"],
            total_bill_amount=data["total_bill_amount"],
            status=data["status"],
            members=members,
            split_method=data["split_method"],
            created_at=data["created_at"],
            items=items,
            split_completed=data.get("split_completed", False),
        )

    @strawberry.field
    def get_payment_status(self, payment_id: str) -> Payment:
        ref = db.reference(f"/payments/{payment_id}")
        data = ref.get()
        
        return Payment(
            id=payment_id,
            session_id=data["session_id"],
            amount=data["amount_paid"],
            card_number=data["card_number"],
            expiry_date=data["expiry_date"],
            cvv=data["cvv"],
            payment_date=data["payment_date"],
            status=data["status"]
        )
    
    @strawberry.field
    def get_session_id_by_code(self, session_code: str) -> Optional[str]:
        ref = db.reference("/sessions")
        all_sessions = ref.get()
        for sid, data in all_sessions.items():
            if data.get("session_code") == session_code:
                return sid
        return None
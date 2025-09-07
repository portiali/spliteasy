import strawberry
from typing import Optional

@strawberry.type
class Item:
    item_id: str
    item_name: str
    item_price: float
    session_id: str

@strawberry.type
class SessionMember:
    user_id: str
    allocated_amount: float
    acceptance_status: str
    assigned_items: list[str]

@strawberry.type
class Session:
    id: str
    session_code: str
    session_name: str
    leader_user_id: str
    total_bill_amount: float
    split_method: str
    created_at: str
    status: str
    members: list[SessionMember]
    receipt_id: Optional[str] = None
    tip: float = 0.0  # Add tip field with default value
    items: list[Item] # added this field
    split_completed: bool = False

    @strawberry.field(name="splitCompleted")
    def resolve_split_completed(self) -> bool:
        return self.split_completed

@strawberry.type
class Receipt:
    receipt_id: str
    session_id: str
    image_url: str
    uploaded_at: str
    total_amount: float
    items: list[Item] # added this field

@strawberry.type
class TipResponse:
    success: bool
    message: str

@strawberry.type
class SplitEvenlyResponse:
    success: bool
    total_per_user: float

@strawberry.type
class FinalizePaymentResponse:
    success: bool
    message: str

@strawberry.type
class AddMemberResponse:
    success: bool
    message: str

@strawberry.type
class Payment:
    id: str
    session_id: str
    amount: float
    card_number: str
    expiry_date: str
    cvv: str
    payment_date: str
    status: str
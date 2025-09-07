import asyncio
import strawberry
from typing import AsyncGenerator
from .types import SessionMember, Session, Item
from firebase_admin import db
from app.broadcast import broadcaster

@strawberry.type
class Subscription:
    @strawberry.subscription
    async def on_member_accept(self, session_id: str) -> AsyncGenerator[SessionMember, None]:
        prev_state = {}
        while True:
            await asyncio.sleep(2)
            data = db.reference(f"/sessions/{session_id}/members").get()
            for uid, info in data.items():
                if uid not in prev_state or prev_state[uid] != info["acceptance_status"]:
                    prev_state[uid] = info["acceptance_status"]
                    yield SessionMember(user_id=uid, **info)

    @strawberry.subscription
    async def on_finalize_payment(self, session_id: str) -> AsyncGenerator[Session, None]:
        prev_status = None
        while True:
            await asyncio.sleep(2)
            session_ref = db.reference(f"/sessions/{session_id}")
            data = session_ref.get()
            current_status = data["status"]
            if current_status != prev_status:
                prev_status = current_status
                yield Session(id=session_id, **data)
                
    @strawberry.subscription
    async def on_member_added(self, session_id: str) -> AsyncGenerator[SessionMember, None]:
        async with broadcaster.subscribe(channel=f"session_{session_id}_members") as subscriber:
            async for message in subscriber:
                yield SessionMember(**message.message)
        

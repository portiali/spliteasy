from fastapi import FastAPI
from strawberry.fastapi import GraphQLRouter
from app.schema.queries import Query
from app.schema.mutations import Mutation
from app.schema.subscriptions import Subscription
from app.broadcast import setup_broadcast, shutdown_broadcast
import strawberry
from fastapi.middleware.cors import CORSMiddleware

from app import firebase_config  # initializes Firebase

schema = strawberry.Schema(query=Query, mutation=Mutation, subscription=Subscription)
graphql_app = GraphQLRouter(schema)

app = FastAPI()
app.include_router(graphql_app, prefix="/graphql")

origins = [
    "http://localhost:3000",
    "http://localhost:3001",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    await setup_broadcast()

@app.on_event("shutdown")
async def shutdown():
    await shutdown_broadcast()

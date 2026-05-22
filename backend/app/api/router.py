from fastapi import (
    APIRouter,
)
from .endpoints import (
    transactions,
    clients,
)

api_router = APIRouter()
api_router.include_router(
    transactions.router,
    prefix="/transactions",
    tags=["Transactions"],
)
api_router.include_router(
    clients.router,
    prefix="/clients",
    tags=["Clients"],
)

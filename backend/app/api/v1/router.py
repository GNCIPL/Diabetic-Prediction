from fastapi import APIRouter
from app.api.v1.endpoints import auth, templates, campaigns, tracking, landing, send, users

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(templates.router)
api_router.include_router(campaigns.router)
api_router.include_router(tracking.router)
api_router.include_router(landing.router)
api_router.include_router(send.router)
api_router.include_router(users.router)

from fastapi import FastAPI
from app.db.session import engine
from app.models.base import Base
from app.api.v1.router import api_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="PhishSim API")

app.include_router(api_router, prefix="/api/v1")

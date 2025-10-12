from __future__ import annotations

from fastapi import FastAPI

from .db import Base, engine
from .routers import users, campaigns, tracking, training, reporting, health


def create_app() -> FastAPI:
    Base.metadata.create_all(bind=engine)

    app = FastAPI(title="Security Awareness Training & Phishing")
    app.include_router(users.router)
    app.include_router(campaigns.router)
    app.include_router(tracking.router)
    app.include_router(training.router)
    app.include_router(reporting.router)
    app.include_router(health.router)
    return app


app = create_app()

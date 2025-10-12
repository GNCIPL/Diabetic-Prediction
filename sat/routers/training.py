from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_session
from ..models import TrainingModule, User, Event

router = APIRouter(prefix="/training", tags=["training"])


@router.post("/modules")
def create_module(title: str, description: str, content_url: str, session: Session = Depends(get_session)):
    module = TrainingModule(title=title, description=description, content_url=content_url)
    session.add(module)
    session.commit()
    session.refresh(module)
    return module


@router.get("/modules")
def list_modules(session: Session = Depends(get_session)):
    modules = session.execute(select(TrainingModule)).scalars().all()
    return modules


@router.post("/complete")
def complete_module(user_id: int, module_id: int, session: Session = Depends(get_session)):
    user = session.get(User, user_id)
    module = session.get(TrainingModule, module_id)
    if not user or not module:
        raise HTTPException(status_code=404, detail="User or module not found")
    session.add(Event(user_id=user.id, campaign_id=None, type="training_completed", details=str(module_id)))
    session.commit()
    return {"status": "completed"}

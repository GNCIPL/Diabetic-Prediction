from __future__ import annotations

from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional


class UserCreate(BaseModel):
    email: EmailStr
    full_name: str
    organization_id: Optional[int] = None


class UserOut(BaseModel):
    id: int
    email: EmailStr
    full_name: str

    class Config:
        from_attributes = True


class CampaignCreate(BaseModel):
    name: str
    subject: str
    from_address: str
    template_html: str


class CampaignOut(BaseModel):
    id: int
    name: str
    subject: str
    from_address: str
    created_at: datetime
    sent_at: Optional[datetime]

    class Config:
        from_attributes = True

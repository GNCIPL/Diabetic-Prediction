from pydantic import BaseModel, EmailStr
from typing import Optional


class CampaignBase(BaseModel):
    name: str
    email_template_id: int
    landing_template_id: int


class CampaignCreate(CampaignBase):
    pass


class CampaignOut(CampaignBase):
    id: int

    class Config:
        from_attributes = True


class RecipientBase(BaseModel):
    email: EmailStr
    name: Optional[str] = None


class RecipientCreate(RecipientBase):
    campaign_id: int


class RecipientOut(RecipientBase):
    id: int
    campaign_id: int

    class Config:
        from_attributes = True

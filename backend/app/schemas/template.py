from pydantic import BaseModel
from typing import Optional


class EmailTemplateBase(BaseModel):
    name: str
    subject: str
    html_body: str


class EmailTemplateCreate(EmailTemplateBase):
    pass


class EmailTemplateOut(EmailTemplateBase):
    id: int

    class Config:
        from_attributes = True


class EmailTemplateUpdate(BaseModel):
    name: Optional[str] = None
    subject: Optional[str] = None
    html_body: Optional[str] = None


class LandingTemplateBase(BaseModel):
    name: str
    html_body: str


class LandingTemplateCreate(LandingTemplateBase):
    pass


class LandingTemplateOut(LandingTemplateBase):
    id: int

    class Config:
        from_attributes = True


class LandingTemplateUpdate(BaseModel):
    name: Optional[str] = None
    html_body: Optional[str] = None

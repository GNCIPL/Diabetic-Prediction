from sqlalchemy import Column, Integer, String, Text, DateTime, func
from .base import Base


class EmailTemplate(Base):
    __tablename__ = "email_templates"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    subject = Column(String, nullable=False)
    html_body = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class LandingTemplate(Base):
    __tablename__ = "landing_templates"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    html_body = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

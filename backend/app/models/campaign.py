from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, func
from sqlalchemy.orm import relationship
from .base import Base


class Campaign(Base):
    __tablename__ = "campaigns"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    email_template_id = Column(Integer, ForeignKey("email_templates.id"), nullable=False)
    landing_template_id = Column(Integer, ForeignKey("landing_templates.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    email_template = relationship("EmailTemplate")
    landing_template = relationship("LandingTemplate")


class Recipient(Base):
    __tablename__ = "recipients"

    id = Column(Integer, primary_key=True, index=True)
    campaign_id = Column(Integer, ForeignKey("campaigns.id"), nullable=False, index=True)
    email = Column(String, index=True, nullable=False)
    name = Column(String, nullable=True)
    sent_at = Column(DateTime(timezone=True), nullable=True)
    opened_at = Column(DateTime(timezone=True), nullable=True)
    clicked_at = Column(DateTime(timezone=True), nullable=True)
    submitted_at = Column(DateTime(timezone=True), nullable=True)

    campaign = relationship("Campaign", backref="recipients")

from __future__ import annotations

from datetime import datetime
import secrets

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import HTMLResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_session
from ..models import Campaign, CampaignRecipient, User, Event
from ..schemas import CampaignCreate, CampaignOut
from ..emailer import render_template, send_email
from ..config import settings

router = APIRouter(prefix="/campaigns", tags=["campaigns"])


@router.post("/", response_model=CampaignOut)
def create_campaign(payload: CampaignCreate, session: Session = Depends(get_session)):
    campaign = Campaign(
        name=payload.name,
        subject=payload.subject,
        from_address=payload.from_address,
        template_html=payload.template_html,
    )
    session.add(campaign)
    session.commit()
    session.refresh(campaign)
    return campaign


@router.post("/{campaign_id}/dispatch")
def dispatch_campaign(campaign_id: int, session: Session = Depends(get_session)):
    campaign = session.get(Campaign, campaign_id)
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    users = session.execute(select(User).where(User.is_active == True)).scalars().all()  # noqa: E712
    for user in users:
        token = secrets.token_urlsafe(16)
        recipient = CampaignRecipient(campaign_id=campaign.id, user_id=user.id, token=token)
        session.add(recipient)
        tracking_base = settings.public_base_url.rstrip('/')
        track_open_url = f"{tracking_base}/t/o/{token}"
        click_url = f"{tracking_base}/t/c/{token}"
        landing_url = f"{tracking_base}/campaigns/landing/{token}"
        html = render_template(
            campaign.template_html,
            {
                "full_name": user.full_name,
                "email": user.email,
                "click_url": click_url,
                "landing_url": landing_url,
                "track_open_url": track_open_url,
            },
        )
        send_email(campaign.subject, user.email, html, from_email=campaign.from_address)
        session.add(Event(user_id=user.id, campaign_id=campaign.id, type="delivered"))

    campaign.sent_at = datetime.utcnow()
    session.commit()
    return {"status": "sent"}


@router.get("/{campaign_id}", response_model=CampaignOut)
def get_campaign(campaign_id: int, session: Session = Depends(get_session)):
    campaign = session.get(Campaign, campaign_id)
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    return campaign


@router.get("/landing/{token}", response_class=HTMLResponse)
def landing_page(token: str, request: Request, session: Session = Depends(get_session)):
    rec = session.execute(select(CampaignRecipient).where(CampaignRecipient.token == token)).scalar_one_or_none()
    if not rec:
        raise HTTPException(status_code=404, detail="Token invalid")
    session.add(Event(user_id=rec.user_id, campaign_id=rec.campaign_id, type="visited"))
    session.commit()
    return HTMLResponse(content=f"<html><body><h2>Security Verification</h2><p>This is a simulated phishing landing page. Token: {token}</p></body></html>")

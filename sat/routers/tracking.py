from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response, RedirectResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_session
from ..models import CampaignRecipient, Event

router = APIRouter(prefix="/t", tags=["tracking"])


@router.get("/o/{token}")
def track_open(token: str, session: Session = Depends(get_session)):
    rec = session.execute(select(CampaignRecipient).where(CampaignRecipient.token == token)).scalar_one_or_none()
    if not rec:
        raise HTTPException(status_code=404, detail="Token invalid")
    session.add(Event(user_id=rec.user_id, campaign_id=rec.campaign_id, type="opened"))
    session.commit()
    # return a 1x1 transparent gif
    transparent_gif = (
        b"GIF89a\x01\x00\x01\x00\x80\x00\x00\x00\x00\x00\xff\xff\xff!\xf9\x04\x01\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;"
    )
    return Response(content=transparent_gif, media_type="image/gif")


@router.get("/c/{token}")
def track_click(token: str, session: Session = Depends(get_session)):
    rec = session.execute(select(CampaignRecipient).where(CampaignRecipient.token == token)).scalar_one_or_none()
    if not rec:
        raise HTTPException(status_code=404, detail="Token invalid")
    session.add(Event(user_id=rec.user_id, campaign_id=rec.campaign_id, type="clicked"))
    session.commit()
    return RedirectResponse(url=f"/campaigns/landing/{token}", status_code=307)

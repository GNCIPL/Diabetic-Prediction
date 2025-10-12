from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ....db.session import get_db
from ....models.campaign import Campaign, Recipient
from ....models.template import EmailTemplate
from ....core.config import settings
from ....email.sender import render_template, send_email

router = APIRouter(prefix="/send", tags=["send"])


@router.post("/campaign/{campaign_id}")
def send_campaign(campaign_id: int, db: Session = Depends(get_db)):
    c = db.get(Campaign, campaign_id)
    if not c:
        raise HTTPException(status_code=404, detail="campaign not found")
    et = db.get(EmailTemplate, c.email_template_id)

    sent = 0
    for r in c.recipients:
        context = {
            "name": r.name or r.email,
            "open_url": f"{settings.public_base_url}/api/v1/t/o/{r.id}",
            "click_url": f"{settings.public_base_url}/api/v1/l/{r.id}",
        }
        subject, body = render_template(et.subject, et.html_body, context)
        # embed open pixel
        body += f'<img src="{context["open_url"]}" width="1" height="1" style="display:none" />'
        send_email(r.email, subject, body)
        sent += 1
    return {"sent": sent}

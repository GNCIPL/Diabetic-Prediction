from fastapi import APIRouter, Depends, Request
from fastapi.responses import HTMLResponse
from sqlalchemy.orm import Session
from jinja2 import Template
from ....db.session import get_db
from ....models.campaign import Recipient, Campaign
from ....models.template import LandingTemplate
from ....core.config import settings

router = APIRouter(prefix="/l", tags=["landing"])


@router.get("/{recipient_id}", response_class=HTMLResponse)
def serve_landing(recipient_id: int, db: Session = Depends(get_db)):
    r = db.get(Recipient, recipient_id)
    if not r:
        return HTMLResponse("Not found", status_code=404)
    c = db.get(Campaign, r.campaign_id)
    tmpl = db.get(LandingTemplate, c.landing_template_id)
    html = Template(tmpl.html_body).render(
        recipient_id=r.id,
        submit_url=f"{settings.public_base_url}/api/v1/t/s/{r.id}",
    )
    return HTMLResponse(html)

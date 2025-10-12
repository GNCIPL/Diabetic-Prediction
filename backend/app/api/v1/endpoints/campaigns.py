from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ....db.session import get_db
from ....models.campaign import Campaign, Recipient
from ....models.template import EmailTemplate, LandingTemplate
from ....schemas.campaign import CampaignCreate, CampaignOut, RecipientCreate, RecipientOut

router = APIRouter(prefix="/campaigns", tags=["campaigns"])


@router.post("/", response_model=CampaignOut)
def create_campaign(data: CampaignCreate, db: Session = Depends(get_db)):
    email_t = db.get(EmailTemplate, data.email_template_id)
    landing_t = db.get(LandingTemplate, data.landing_template_id)
    if not email_t or not landing_t:
        raise HTTPException(status_code=400, detail="Invalid template IDs")
    c = Campaign(name=data.name, email_template_id=email_t.id, landing_template_id=landing_t.id)
    db.add(c)
    db.commit()
    db.refresh(c)
    return c


@router.get("/")
def list_campaigns(db: Session = Depends(get_db)):
    return db.query(Campaign).all()


@router.post("/recipients", response_model=RecipientOut)
def add_recipient(data: RecipientCreate, db: Session = Depends(get_db)):
    c = db.get(Campaign, data.campaign_id)
    if not c:
        raise HTTPException(status_code=400, detail="Invalid campaign")
    r = Recipient(campaign_id=c.id, email=data.email, name=data.name)
    db.add(r)
    db.commit()
    db.refresh(r)
    return r


@router.get("/{campaign_id}/recipients")
def list_recipients(campaign_id: int, db: Session = Depends(get_db)):
    return db.query(Recipient).filter(Recipient.campaign_id == campaign_id).all()

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ....db.session import get_db
from ....models.template import EmailTemplate, LandingTemplate
from ....schemas.template import (
    EmailTemplateCreate, EmailTemplateOut,
    LandingTemplateCreate, LandingTemplateOut,
    EmailTemplateUpdate, LandingTemplateUpdate,
)

router = APIRouter(prefix="/templates", tags=["templates"])


@router.post("/email", response_model=EmailTemplateOut)
def create_email_template(data: EmailTemplateCreate, db: Session = Depends(get_db)):
    tmpl = EmailTemplate(name=data.name, subject=data.subject, html_body=data.html_body)
    db.add(tmpl)
    db.commit()
    db.refresh(tmpl)
    return tmpl


@router.get("/email")
def list_email_templates(db: Session = Depends(get_db)):
    return db.query(EmailTemplate).all()


@router.get("/email/{template_id}", response_model=EmailTemplateOut)
def get_email_template(template_id: int, db: Session = Depends(get_db)):
    tmpl = db.get(EmailTemplate, template_id)
    if not tmpl:
        raise HTTPException(status_code=404, detail="template not found")
    return tmpl


@router.put("/email/{template_id}", response_model=EmailTemplateOut)
def update_email_template(template_id: int, data: EmailTemplateUpdate, db: Session = Depends(get_db)):
    tmpl = db.get(EmailTemplate, template_id)
    if not tmpl:
        raise HTTPException(status_code=404, detail="template not found")
    if data.name is not None:
        tmpl.name = data.name
    if data.subject is not None:
        tmpl.subject = data.subject
    if data.html_body is not None:
        tmpl.html_body = data.html_body
    db.add(tmpl)
    db.commit()
    db.refresh(tmpl)
    return tmpl


@router.delete("/email/{template_id}")
def delete_email_template(template_id: int, db: Session = Depends(get_db)):
    tmpl = db.get(EmailTemplate, template_id)
    if not tmpl:
        raise HTTPException(status_code=404, detail="template not found")
    db.delete(tmpl)
    db.commit()
    return {"ok": True}


@router.post("/landing", response_model=LandingTemplateOut)
def create_landing_template(data: LandingTemplateCreate, db: Session = Depends(get_db)):
    tmpl = LandingTemplate(name=data.name, html_body=data.html_body)
    db.add(tmpl)
    db.commit()
    db.refresh(tmpl)
    return tmpl


@router.get("/landing")
def list_landing_templates(db: Session = Depends(get_db)):
    return db.query(LandingTemplate).all()


@router.get("/landing/{template_id}", response_model=LandingTemplateOut)
def get_landing_template(template_id: int, db: Session = Depends(get_db)):
    tmpl = db.get(LandingTemplate, template_id)
    if not tmpl:
        raise HTTPException(status_code=404, detail="template not found")
    return tmpl


@router.put("/landing/{template_id}", response_model=LandingTemplateOut)
def update_landing_template(template_id: int, data: LandingTemplateUpdate, db: Session = Depends(get_db)):
    tmpl = db.get(LandingTemplate, template_id)
    if not tmpl:
        raise HTTPException(status_code=404, detail="template not found")
    if data.name is not None:
        tmpl.name = data.name
    if data.html_body is not None:
        tmpl.html_body = data.html_body
    db.add(tmpl)
    db.commit()
    db.refresh(tmpl)
    return tmpl


@router.delete("/landing/{template_id}")
def delete_landing_template(template_id: int, db: Session = Depends(get_db)):
    tmpl = db.get(LandingTemplate, template_id)
    if not tmpl:
        raise HTTPException(status_code=404, detail="template not found")
    db.delete(tmpl)
    db.commit()
    return {"ok": True}

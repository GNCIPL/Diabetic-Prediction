from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session
from ....db.session import get_db
from ....models.campaign import Recipient

router = APIRouter(prefix="/t", tags=["tracking"])


@router.get("/o/{recipient_id}")
def track_open(recipient_id: int, db: Session = Depends(get_db)):
    r = db.get(Recipient, recipient_id)
    if not r:
        raise HTTPException(status_code=404, detail="recipient not found")
    if not r.opened_at:
        from datetime import datetime, timezone
        r.opened_at = datetime.now(timezone.utc)
        db.add(r)
        db.commit()
    # tiny transparent gif
    gif = (
        b"GIF89a\x01\x00\x01\x00\x80\x00\x00\x00\x00\x00\xff\xff\xff!\xf9\x04\x01\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;"
    )
    return Response(content=gif, media_type="image/gif")


@router.get("/c/{recipient_id}")
def track_click(recipient_id: int, db: Session = Depends(get_db)):
    r = db.get(Recipient, recipient_id)
    if not r:
        raise HTTPException(status_code=404, detail="recipient not found")
    if not r.clicked_at:
        from datetime import datetime, timezone
        r.clicked_at = datetime.now(timezone.utc)
        db.add(r)
        db.commit()
    return {"ok": True}


@router.post("/s/{recipient_id}")
def submit_credentials(recipient_id: int, payload: dict, db: Session = Depends(get_db)):
    r = db.get(Recipient, recipient_id)
    if not r:
        raise HTTPException(status_code=404, detail="recipient not found")
    if not r.submitted_at:
        from datetime import datetime, timezone
        r.submitted_at = datetime.now(timezone.utc)
        db.add(r)
        db.commit()
    # never store creds; just acknowledge
    return {"ok": True}

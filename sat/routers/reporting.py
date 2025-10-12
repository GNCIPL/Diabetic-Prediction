from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from ..db import get_session

router = APIRouter(prefix="/report", tags=["reporting"])


@router.get("/campaign/{campaign_id}")
def campaign_report(campaign_id: int, session: Session = Depends(get_session)):
    # Basic aggregated metrics per campaign
    sql = text(
        """
        SELECT
          SUM(CASE WHEN type='delivered' THEN 1 ELSE 0 END) AS delivered,
          SUM(CASE WHEN type='opened' THEN 1 ELSE 0 END) AS opened,
          SUM(CASE WHEN type='clicked' THEN 1 ELSE 0 END) AS clicked
        FROM events WHERE campaign_id = :cid
        """
    )
    row = session.execute(sql, {"cid": campaign_id}).one()
    return {"delivered": row.delivered or 0, "opened": row.opened or 0, "clicked": row.clicked or 0}


@router.get("/training/completions")
def training_completions(session: Session = Depends(get_session)):
    sql = text(
        """
        SELECT COUNT(*) AS completions
        FROM events WHERE type='training_completed'
        """
    )
    row = session.execute(sql).one()
    return {"completions": row.completions or 0}

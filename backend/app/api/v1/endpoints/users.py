from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ....db.session import get_db
from ....models.user import User
from ....schemas.user import UserOut
from ....core.deps import get_current_user

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", response_model=UserOut)
def read_me(current_user: User = Depends(get_current_user)):
    return current_user

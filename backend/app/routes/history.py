from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.auth.token import verify_token
from app.db.models import Detection
from app.db.database import SessionLocal

router = APIRouter()

auth_scheme = HTTPBearer()

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(auth_scheme)):
    token = credentials.credentials
    payload = verify_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return payload

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/history")
def history(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):

    items = (
        db.query(Detection)
        .filter(Detection.user_id == current_user["user_id"])
        .order_by(Detection.created_at.desc())
        .all()
    )

    return [
        {
            "status": item.status,
            "score": item.score,
            "alerts": item.alerts,
            "timestamp": item.created_at
        }
        for item in items
    ]

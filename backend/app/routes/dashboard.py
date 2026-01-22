from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.auth.token import verify_token
from app.db.models import User, Detection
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


@router.get("/dashboard")
def dashboard(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):

    user = db.query(User).filter(User.id == current_user["user_id"]).first()

    last = (
        db.query(Detection)
        .filter(Detection.user_id == user.id)
        .order_by(Detection.created_at.desc())
        .first()
    )

    if not last:
        return {"message": "no_detections_yet"}

    return {
        "name": user.name,
        "employee_id": user.employee_id,
        "status": last.status,
        "helmet": last.helmet,
        "vest": last.vest,
        "boots": last.boots,
        "score": last.score,
        "alerts": last.alerts,
        "timestamp": last.created_at
    }

from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
from fastapi.security import OAuth2PasswordBearer
from app.auth.token import verify_token
from app.services.ppe_detector import PPEDetector
from app.db.database import SessionLocal
from app.db.models import Detection
from datetime import datetime

router = APIRouter()

# Load model once
model = PPEDetector("app/models/ppe_best.onnx")

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

def get_current_user(token: str = Depends(oauth2_scheme)):
    payload = verify_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return payload  # contains user_id, email, employee_id

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/detect/upload")
async def upload_file(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    img_bytes = await file.read()

    # Run model inference
    status, alerts, detections, flags = model.predict(img_bytes)
    helmet, vest, boots = flags

    # Compliance score
    score = int((helmet + vest + boots) / 3 * 100)

    # Save to DB
    record = Detection(
        user_id=current_user["user_id"],
        status=status,
        helmet=helmet,
        vest=vest,
        boots=boots,
        score=score,
        alerts=alerts,
        created_at=datetime.now()
    )

    db.add(record)
    db.commit()
    db.refresh(record)

    return {
        "message": "upload_success",
        "status": status,
        "score": score,
        "helmet": helmet,
        "vest": vest,
        "boots": boots,
        "alerts": alerts,
        "detections": detections
    }

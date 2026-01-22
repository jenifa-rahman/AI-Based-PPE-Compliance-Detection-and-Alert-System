from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.auth.token import verify_token
from app.services.ppe_detector import PPEDetector
from app.db.database import SessionLocal
from app.db.models import Detection

router = APIRouter()

# Load Model Once
model = PPEDetector("app/models/ppe_best.onnx")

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


@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    img_bytes = await file.read()
    status, alerts, detections, flags = model.predict(img_bytes)
    helmet, vest, boots = flags

    score = int((int(helmet) + int(vest) + int(boots)) / 3 * 100)

    record = Detection(
        user_id=current_user["user_id"],
        filename=file.filename,
        status=status,
        helmet=helmet,
        vest=vest,
        boots=boots,
        alerts=alerts,
        detections=detections,
        score=score
    )

    db.add(record)
    db.commit()
    db.refresh(record)

    return {
        "message": "detection_success",
        "user_id": current_user["user_id"],
        "filename": file.filename,
        "status": status,
        "helmet": helmet,
        "vest": vest,
        "boots": boots,
        "alerts": alerts,
        "score": score,
        "detections": detections
    }

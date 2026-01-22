from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr, constr
from sqlalchemy.orm import Session
from app.db.database import SessionLocal
from app.db.models import User
from app.auth.token import create_access_token
from .hashing import hash_password, verify_password

router = APIRouter()

class SignupModel(BaseModel):
    name: str
    employee_id: str
    email: EmailStr
    password: constr(min_length=6, max_length=6)

class LoginModel(BaseModel):
    email: EmailStr
    password: constr(min_length=1, max_length=72)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/signup")
def signup(data: SignupModel, db: Session = Depends(get_db)):

    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(400, "Email already exists")

    if db.query(User).filter(User.employee_id == data.employee_id).first():
        raise HTTPException(400, "Employee ID already exists")

    user = User(
        name=data.name,
        employee_id=data.employee_id,
        email=data.email,
        password_hash=hash_password(data.password)
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    return {"message": "signup_success", "user_id": user.id}


@router.post("/login")
def login(data: LoginModel, db: Session = Depends(get_db)):

    user = db.query(User).filter(User.email == data.email).first()

    if not user:
        raise HTTPException(404, "User not found")

    if not verify_password(data.password, user.password_hash):
        raise HTTPException(401, "Invalid password")

    token = create_access_token({
        "user_id": user.id,
        "email": user.email,
        "employee_id": user.employee_id
    })

    return {
        "message": "login_success",
        "access_token": token,
        "token_type": "Bearer",
        "user": {
            "id": user.id,
            "employee_id": user.employee_id,
            "name": user.name,
            "email": user.email
        }
    }

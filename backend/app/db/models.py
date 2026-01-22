from sqlalchemy import Column, Integer, String, Boolean, JSON, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.mysql import JSON
from datetime import datetime
from app.db.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    employee_id = Column(String(100), unique=True, nullable=False)
    email = Column(String(150), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)

    detections = relationship("Detection", back_populates="user")


class Detection(Base):
    __tablename__ = "detections"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    filename = Column(String(255), nullable=False)

    status = Column(String(50), nullable=False)
    helmet = Column(Boolean, default=False)
    vest = Column(Boolean, default=False)
    boots = Column(Boolean, default=False)

    alerts = Column(JSON)
    detections = Column(JSON)
    score = Column(Integer)  # compliance score (0-100)

    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="detections")

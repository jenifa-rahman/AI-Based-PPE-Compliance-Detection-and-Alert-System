from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes import auth, upload, history
from app.routes.dashboard import router as dashboard_router

app = FastAPI(title="PPE Detection API")

# CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://10.128.93.76:3000",  
        ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Auth routes (login/signup)
app.include_router(auth.router, prefix="/auth", tags=["auth"])

# PPE detection upload
app.include_router(upload.router, prefix="/detect", tags=["detection"])

# Dashboard (latest detection)
app.include_router(dashboard_router, prefix="/user", tags=["dashboard"])

# History (list of detections)
app.include_router(history.router, prefix="/user", tags=["history"])

@app.get("/")
def root():
    return {"status": "ok", "message": "PPE Detection API Online!"}

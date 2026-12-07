from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy.orm import Session
from sqlalchemy import text

from config.database import get_db, Base, engine

from models.employee import Employee
from models.customer import Customer
from models.prediction import Prediction

from routers.auth import router as auth_router
from routers.customer import router as customer_router
from routers.prediction import router as prediction_router
from routers.dashboard import router as dashboard_router
from routers.customer_import import router as customer_import_router
from routers.bulk_prediction import router as bulk_prediction_router


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="ChurnPredict AI",
    description="Customer Churn Prediction and Management System",
    version="1.0.0"
)


# CORS Configuration

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Register Routers

app.include_router(auth_router)
app.include_router(customer_router)
app.include_router(prediction_router)
app.include_router(dashboard_router)
app.include_router(customer_import_router)
app.include_router(bulk_prediction_router)


# Home API

@app.get("/")
def home():

    return {
        "message": "Welcome to ChurnPredict AI"
    }


# Backend Health Check

@app.get("/api/health")
def health_check():

    return {
        "status": "UP",
        "service": "ChurnPredict AI Backend"
    }


# Database Health Check

@app.get("/api/db-health")
def database_health(
    db: Session = Depends(get_db)
):

    try:

        db.execute(text("SELECT 1"))

        return {
            "status": "UP",
            "database": "MySQL",
            "message": "Database connected successfully"
        }

    except Exception as e:

        print("DATABASE ERROR:", str(e))

        raise HTTPException(
            status_code=503,
            detail="Database connection failed"
        )
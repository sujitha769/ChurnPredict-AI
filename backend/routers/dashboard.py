from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from config.database import get_db
from models.customer import Customer
from models.prediction import Prediction
from services.auth_dependency import get_current_employee


router = APIRouter(
    prefix="/api/dashboard",
    tags=["Dashboard"],
    dependencies=[Depends(get_current_employee)]
)


@router.get("/summary")
def dashboard_summary(
    db: Session = Depends(get_db)
):

    # Total customers
    total_customers = db.query(Customer).count()

    # Total prediction records
    total_predictions = db.query(Prediction).count()

    # Find latest prediction for each customer
    latest_ids = db.query(
        func.max(Prediction.id).label("latest_id")
    ).group_by(
        Prediction.customer_id
    ).subquery()

    latest_predictions = db.query(Prediction).join(
        latest_ids,
        Prediction.id == latest_ids.c.latest_id
    ).all()

    predicted_customers = len(latest_predictions)

    churn_customers = sum(
        1 for p in latest_predictions
        if p.prediction == "Churn"
    )

    no_churn_customers = sum(
        1 for p in latest_predictions
        if p.prediction == "No Churn"
    )

    high_risk = sum(
        1 for p in latest_predictions
        if p.risk_level == "High"
    )

    medium_risk = sum(
        1 for p in latest_predictions
        if p.risk_level == "Medium"
    )

    low_risk = sum(
        1 for p in latest_predictions
        if p.risk_level == "Low"
    )

    churn_rate = round(
        churn_customers / predicted_customers * 100, 2
    ) if predicted_customers else 0

    return {
        "total_customers": total_customers,
        "total_predictions": total_predictions,
        "predicted_customers": predicted_customers,
        "unpredicted_customers": (
            total_customers - predicted_customers
        ),
        "churn_customers": churn_customers,
        "no_churn_customers": no_churn_customers,
        "high_risk_customers": high_risk,
        "medium_risk_customers": medium_risk,
        "low_risk_customers": low_risk,
        "churn_rate": churn_rate
    }


@router.get("/high-risk-customers")
def get_high_risk_customers(
    db: Session = Depends(get_db)
):

    latest_ids = db.query(
        func.max(Prediction.id).label("latest_id")
    ).group_by(
        Prediction.customer_id
    ).subquery()

    results = db.query(
        Customer, Prediction
    ).join(
        Prediction,
        Customer.id == Prediction.customer_id
    ).join(
        latest_ids,
        Prediction.id == latest_ids.c.latest_id
    ).filter(
        Prediction.risk_level == "High"
    ).order_by(
        Prediction.churn_risk_score.desc()
    ).all()

    return [
        {
            "customer_id": customer.id,
            "name": customer.name,
            "email": customer.email,
            "phone": customer.phone,
            "contract": customer.contract,
            "monthly_charges": customer.monthly_charges,
            "churn_risk_score": prediction.churn_risk_score,
            "risk_level": prediction.risk_level,
            "prediction": prediction.prediction
        }
        for customer, prediction in results
    ]


@router.get("/recent-predictions")
def recent_predictions(
    db: Session = Depends(get_db)
):

    results = db.query(
        Prediction, Customer
    ).join(
        Customer,
        Customer.id == Prediction.customer_id
    ).order_by(
        Prediction.id.desc()
    ).limit(10).all()

    return [
        {
            "prediction_id": prediction.id,
            "customer_id": customer.id,
            "customer_name": customer.name,
            "prediction": prediction.prediction,
            "churn_risk_score": prediction.churn_risk_score,
            "risk_level": prediction.risk_level,
            "created_at": prediction.created_at
        }
        for prediction, customer in results
    ]
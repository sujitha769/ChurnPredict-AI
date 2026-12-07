import traceback

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from config.database import get_db
from models.customer import Customer
from models.employee import Employee
from models.prediction import Prediction
from services.auth_dependency import get_current_employee
from services.prediction import predict_churn


router = APIRouter(
    prefix="/api/predictions",
    tags=["Churn Predictions"],
    dependencies=[Depends(get_current_employee)]
)


# 1. Generate and Save Prediction

@router.post("/{customer_id}")
def generate_prediction(
    customer_id: int,
    db: Session = Depends(get_db),
    employee: Employee = Depends(get_current_employee)
):

    customer = db.query(Customer).filter(
        Customer.id == customer_id
    ).first()

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    try:

        result = predict_churn(customer)

        new_prediction = Prediction(
            customer_id=customer.id,
            employee_id=employee.id,
            prediction=result["prediction"],
            churn_risk_score=result["churn_risk_score"],
            risk_level=result["risk_level"]
        )

        db.add(new_prediction)
        db.commit()
        db.refresh(new_prediction)

        return {
            "prediction_id": new_prediction.id,
            "customer_id": customer.id,
            "customer_name": customer.name,
            "prediction": new_prediction.prediction,
            "churn_risk_score": new_prediction.churn_risk_score,
            "risk_level": new_prediction.risk_level,
            "created_at": new_prediction.created_at
        }

    except Exception:

        db.rollback()
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail="Churn prediction failed"
        )


# 2. Get All Predictions

@router.get("")
def get_all_predictions(
    db: Session = Depends(get_db)
):

    predictions = db.query(Prediction).order_by(
        Prediction.id.desc()
    ).all()

    return predictions


# 3. Get Customer Prediction History

@router.get("/customer/{customer_id}")
def get_customer_predictions(
    customer_id: int,
    db: Session = Depends(get_db)
):

    customer = db.query(Customer).filter(
        Customer.id == customer_id
    ).first()

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    predictions = db.query(Prediction).filter(
        Prediction.customer_id == customer_id
    ).order_by(
        Prediction.id.desc()
    ).all()

    return {
        "customer_id": customer.id,
        "customer_name": customer.name,
        "total_predictions": len(predictions),
        "predictions": predictions
    }
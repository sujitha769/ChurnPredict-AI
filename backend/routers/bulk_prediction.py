from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from config.database import get_db
from models.customer import Customer
from models.prediction import Prediction
from services.auth_dependency import get_current_employee
from services.prediction import predict_churn


router = APIRouter(
    prefix="/api/bulk-predictions",
    tags=["Bulk Prediction"]
)


@router.post("/generate")
def generate_bulk_predictions(
    db: Session = Depends(get_db),
    employee=Depends(get_current_employee)
):

    # 1. Find already predicted customers

    predicted_ids = db.query(
        Prediction.customer_id
    ).distinct()

    # 2. Fetch unpredicted customers

    customers = db.query(Customer).filter(
        ~Customer.id.in_(predicted_ids)
    ).all()

    successful = 0
    failed = 0

    high_risk = 0
    medium_risk = 0
    low_risk = 0

    churn_count = 0
    no_churn_count = 0

    errors = []

    # 3. Generate predictions

    for customer in customers:

        try:

            result = predict_churn(customer)

            prediction = Prediction(
                customer_id=customer.id,
                employee_id=employee.id,
                prediction=result["prediction"],
                churn_risk_score=result["churn_risk_score"],
                risk_level=result["risk_level"]
            )

            # 4. Save prediction

            with db.begin_nested():

                db.add(prediction)
                db.flush()

            successful += 1

            # 5. Calculate risk counts

            if result["risk_level"] == "High":
                high_risk += 1

            elif result["risk_level"] == "Medium":
                medium_risk += 1

            else:
                low_risk += 1

            # 6. Calculate churn counts

            if result["prediction"] == "Churn":
                churn_count += 1

            else:
                no_churn_count += 1

        except Exception:

            failed += 1

            if len(errors) < 100:

                errors.append({
                    "customer_id": customer.id,
                    "customer_name": customer.name,
                    "error": "Prediction failed"
                })

    db.commit()

    # 7. Return summary

    return {
        "message": "Bulk prediction completed",
        "total_customers": len(customers),
        "successful": successful,
        "failed": failed,
        "churn_customers": churn_count,
        "no_churn_customers": no_churn_count,
        "high_risk": high_risk,
        "medium_risk": medium_risk,
        "low_risk": low_risk,
        "errors": errors
    }
import joblib
import pandas as pd

from pathlib import Path
from models.customer import Customer


MODEL_PATH = (
    Path(__file__).resolve().parent.parent
    / "ml_models"
    / "churn_model.joblib"
)

model = joblib.load(MODEL_PATH)

print("Churn prediction model loaded successfully")


def predict_churn(customer: Customer):

    customer_data = {
        "gender": str(customer.gender),
        "SeniorCitizen": int(customer.senior_citizen),
        "Partner": str(customer.partner),
        "Dependents": str(customer.dependents),
        "tenure": int(customer.tenure),
        "PhoneService": str(customer.phone_service),
        "MultipleLines": str(customer.multiple_lines),
        "InternetService": str(customer.internet_service),
        "OnlineSecurity": str(customer.online_security),
        "OnlineBackup": str(customer.online_backup),
        "DeviceProtection": str(customer.device_protection),
        "TechSupport": str(customer.tech_support),
        "StreamingTV": str(customer.streaming_tv),
        "StreamingMovies": str(customer.streaming_movies),
        "Contract": str(customer.contract),
        "PaperlessBilling": str(customer.paperless_billing),
        "PaymentMethod": str(customer.payment_method),
        "MonthlyCharges": float(customer.monthly_charges),
        "TotalCharges": float(customer.total_charges)
    }

    input_data = pd.DataFrame([customer_data])

    numerical_columns = [
        "SeniorCitizen",
        "tenure",
        "MonthlyCharges",
        "TotalCharges"
    ]

    categorical_columns = [
        column for column in input_data.columns
        if column not in numerical_columns
    ]

    input_data[numerical_columns] = (
        input_data[numerical_columns].astype("float64")
    )

    input_data[categorical_columns] = (
        input_data[categorical_columns].astype("object")
    )

    input_data = input_data[list(model.feature_names_in_)]

    prediction = int(model.predict(input_data)[0])

    churn_index = list(model.classes_).index(1)

    probability = float(
        model.predict_proba(input_data)[0][churn_index]
    )

    risk_score = round(probability * 100, 2)

    if probability >= 0.70:
        risk_level = "High"

    elif probability >= 0.50:
        risk_level = "Medium"

    else:
        risk_level = "Low"

    return {
        "prediction": "Churn" if prediction == 1 else "No Churn",
        "churn_risk_score": risk_score,
        "risk_level": risk_level
    }
from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field, ConfigDict


class CustomerRequest(BaseModel):

    # Personal Details
    name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=150)
    phone: str = Field(min_length=10, max_length=20)

    # Demographic Details
    gender: Literal["Male", "Female"]
    senior_citizen: Literal[0, 1]
    partner: Literal["Yes", "No"]
    dependents: Literal["Yes", "No"]

    # Subscription Details
    tenure: int = Field(ge=0)
    phone_service: Literal["Yes", "No"]
    multiple_lines: Literal["Yes", "No", "No phone service"]
    internet_service: Literal["DSL", "Fiber optic", "No"]

    # Additional Services
    online_security: Literal["Yes", "No", "No internet service"]
    online_backup: Literal["Yes", "No", "No internet service"]
    device_protection: Literal["Yes", "No", "No internet service"]
    tech_support: Literal["Yes", "No", "No internet service"]
    streaming_tv: Literal["Yes", "No", "No internet service"]
    streaming_movies: Literal["Yes", "No", "No internet service"]

    # Billing Details
    contract: Literal["Month-to-month", "One year", "Two year"]
    paperless_billing: Literal["Yes", "No"]

    payment_method: Literal[
        "Electronic check",
        "Mailed check",
        "Bank transfer (automatic)",
        "Credit card (automatic)"
    ]

    monthly_charges: float = Field(ge=0, allow_inf_nan=False)
    total_charges: float = Field(ge=0, allow_inf_nan=False)


class CustomerResponse(CustomerRequest):

    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.sql import func
from config.database import Base


class Customer(Base):

    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)

    # Personal Details
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, nullable=False)
    phone = Column(String(20), nullable=False)

    # Demographic Details
    gender = Column(String(10), nullable=False)
    senior_citizen = Column(Integer, nullable=False)
    partner = Column(String(10), nullable=False)
    dependents = Column(String(10), nullable=False)

    # Customer Subscription Details
    tenure = Column(Integer, nullable=False)
    phone_service = Column(String(20), nullable=False)
    multiple_lines = Column(String(30), nullable=False)
    internet_service = Column(String(30), nullable=False)

    # Additional Services
    online_security = Column(String(30), nullable=False)
    online_backup = Column(String(30), nullable=False)
    device_protection = Column(String(30), nullable=False)
    tech_support = Column(String(30), nullable=False)
    streaming_tv = Column(String(30), nullable=False)
    streaming_movies = Column(String(30), nullable=False)

    # Billing Details
    contract = Column(String(30), nullable=False)
    paperless_billing = Column(String(10), nullable=False)
    payment_method = Column(String(50), nullable=False)
    monthly_charges = Column(Float, nullable=False)
    total_charges = Column(Float, nullable=False)

    # Record Details
    created_at = Column(
        DateTime,
        server_default=func.now()
    )
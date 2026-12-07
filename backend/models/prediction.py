from sqlalchemy import (
    Column, Integer, String, Float,
    DateTime, ForeignKey
)
from sqlalchemy.sql import func

from config.database import Base


class Prediction(Base):

    __tablename__ = "predictions"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    customer_id = Column(
        Integer,
        ForeignKey("customers.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    employee_id = Column(
        Integer,
        ForeignKey("employees.id"),
        nullable=False
    )

    prediction = Column(String(20), nullable=False)

    churn_risk_score = Column(Float, nullable=False)

    risk_level = Column(String(20), nullable=False)

    created_at = Column(
        DateTime,
        server_default=func.now()
    )
from typing import Optional, Literal

from fastapi import (
    APIRouter, Depends, HTTPException, Query
)

from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from sqlalchemy import or_

from config.database import get_db
from models.customer import Customer
from schemas.customer import CustomerRequest, CustomerResponse
from services.auth_dependency import get_current_employee


router = APIRouter(
    prefix="/api/customers",
    tags=["Customers"],
    dependencies=[Depends(get_current_employee)]
)


# 1. Add Customer

@router.post(
    "",
    response_model=CustomerResponse,
    status_code=201
)
def add_customer(
    request: CustomerRequest,
    db: Session = Depends(get_db)
):

    email = request.email.strip().lower()

    existing = db.query(Customer).filter(
        Customer.email == email
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Customer email already exists"
        )

    data = request.model_dump()
    data["email"] = email

    customer = Customer(**data)

    try:

        db.add(customer)
        db.commit()
        db.refresh(customer)

        return customer

    except IntegrityError:

        db.rollback()

        raise HTTPException(
            status_code=400,
            detail="Customer already exists"
        )


# 2. Get Customers with Search and Filtering

@router.get(
    "",
    response_model=list[CustomerResponse]
)
def get_customers(

    search: Optional[str] = None,

    contract: Optional[Literal[
        "Month-to-month",
        "One year",
        "Two year"
    ]] = None,

    internet_service: Optional[Literal[
        "DSL",
        "Fiber optic",
        "No"
    ]] = None,

    skip: int = Query(default=0, ge=0),

    limit: int = Query(default=20, ge=1, le=100),

    db: Session = Depends(get_db)
):

    query = db.query(Customer)

    if search:

        keyword = f"%{search.strip()}%"

        query = query.filter(
            or_(
                Customer.name.ilike(keyword),
                Customer.email.ilike(keyword),
                Customer.phone.ilike(keyword)
            )
        )

    if contract:

        query = query.filter(
            Customer.contract == contract
        )

    if internet_service:

        query = query.filter(
            Customer.internet_service == internet_service
        )

    return query.order_by(
        Customer.id.desc()
    ).offset(skip).limit(limit).all()


# 3. Get Customer by ID

@router.get(
    "/{customer_id}",
    response_model=CustomerResponse
)
def get_customer(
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

    return customer


# 4. Update Customer

@router.put(
    "/{customer_id}",
    response_model=CustomerResponse
)
def update_customer(
    customer_id: int,
    request: CustomerRequest,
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

    email = request.email.strip().lower()

    existing = db.query(Customer).filter(
        Customer.email == email,
        Customer.id != customer_id
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Customer email already exists"
        )

    data = request.model_dump()
    data["email"] = email

    for key, value in data.items():

        setattr(customer, key, value)

    try:

        db.commit()
        db.refresh(customer)

        return customer

    except IntegrityError:

        db.rollback()

        raise HTTPException(
            status_code=400,
            detail="Customer email already exists"
        )


# 5. Delete Customer

@router.delete("/{customer_id}")
def delete_customer(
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

    db.delete(customer)
    db.commit()

    return {
        "message": "Customer deleted successfully",
        "customer_id": customer_id
    }
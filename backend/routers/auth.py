from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from config.database import get_db
from models.employee import Employee

from schemas.employee import (
    EmployeeRegister,
    EmployeeResponse,
    EmployeeLogin,
    LoginResponse
)

from services.security import (
    hash_password,
    verify_password,
    create_access_token
)

from services.auth_dependency import get_current_employee


router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


# 1. Employee Registration
@router.post(
    "/register",
    response_model=EmployeeResponse,
    status_code=201
)
def register_employee(
    request: EmployeeRegister,
    db: Session = Depends(get_db)
):

    email = request.email.strip().lower()

    existing_employee = db.query(Employee).filter(
        Employee.email == email
    ).first()

    if existing_employee:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    if len(request.password.encode("utf-8")) > 72:
        raise HTTPException(
            status_code=400,
            detail="Password exceeds 72 bytes"
        )

    employee = Employee(
        name=request.name,
        email=email,
        password=hash_password(request.password)
    )

    db.add(employee)

    try:
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    db.refresh(employee)

    return {
        "id": employee.id,
        "name": employee.name,
        "email": employee.email,
        "message": "Employee registered successfully"
    }


# 2. Employee Login
@router.post(
    "/login",
    response_model=LoginResponse
)
def login_employee(
    request: EmployeeLogin,
    db: Session = Depends(get_db)
):

    email = request.email.strip().lower()

    employee = db.query(Employee).filter(
        Employee.email == email
    ).first()

    if not employee or not verify_password(
        request.password,
        employee.password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    token = create_access_token(employee.id)

    return {
        "access_token": token,
        "token_type": "bearer",
        "employee_id": employee.id,
        "name": employee.name,
        "email": employee.email,
        "message": "Login successful"
    }


# 3. Get Current Employee Profile (Protected API)
@router.get("/me")
def get_employee_profile(
    employee: Employee = Depends(get_current_employee)
):

    return {
        "id": employee.id,
        "name": employee.name,
        "email": employee.email,
        "created_at": employee.created_at
    }
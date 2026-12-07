import csv
import io

from fastapi import (
    APIRouter,
    Depends,
    UploadFile,
    File,
    HTTPException
)

from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from pydantic import ValidationError

from config.database import get_db
from models.customer import Customer
from schemas.customer import CustomerRequest
from services.auth_dependency import get_current_employee


router = APIRouter(
    prefix="/api/customer-import",
    tags=["Customer Import"],
    dependencies=[Depends(get_current_employee)]
)

MAX_FILE_SIZE = 10 * 1024 * 1024
MAX_ROWS = 10000


@router.post("/csv")
async def import_customers(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):

    # 1. Validate file type

    if not file.filename or not file.filename.lower().endswith(".csv"):

        raise HTTPException(
            status_code=400,
            detail="Only CSV files are allowed"
        )

    # 2. Read CSV file

    contents = await file.read(MAX_FILE_SIZE + 1)

    if len(contents) > MAX_FILE_SIZE:

        raise HTTPException(
            status_code=413,
            detail="CSV file must not exceed 10 MB"
        )

    try:

        decoded = contents.decode("utf-8-sig")

        reader = csv.DictReader(
            io.StringIO(decoded),
            strict=True
        )

        headers = reader.fieldnames

        if not headers:

            raise HTTPException(
                status_code=400,
                detail="CSV file is empty"
            )

        required_columns = set(
            CustomerRequest.model_fields.keys()
        )

        missing_columns = (
            required_columns - set(headers)
        )

        if missing_columns:

            raise HTTPException(
                status_code=400,
                detail={
                    "message": "Missing required columns",
                    "columns": sorted(missing_columns)
                }
            )

        if len(headers) != len(set(headers)):

            raise HTTPException(
                status_code=400,
                detail="Duplicate CSV column names"
            )

        rows = []

        for row in reader:

            rows.append(row)

            if len(rows) > MAX_ROWS:

                raise HTTPException(
                    status_code=400,
                    detail="Maximum 10000 records per upload"
                )

    except (UnicodeDecodeError, csv.Error):

        raise HTTPException(
            status_code=400,
            detail="Unable to read CSV file"
        )

    if not rows:

        raise HTTPException(
            status_code=400,
            detail="No customer records found"
        )

    # 3. Get existing customer emails

    existing_emails = {
        email.strip().lower()
        for (email,) in db.query(Customer.email).all()
    }

    imported = 0
    duplicates = 0
    failed = 0

    errors = []

    # 4. Process each customer

    for row_number, row in enumerate(rows, start=2):

        try:

            if None in row:

                raise ValueError(
                    "Unexpected extra CSV values"
                )

            customer_data = {
                key: value.strip()
                if isinstance(value, str)
                else value
                for key, value in row.items()
                if key in required_columns
            }

            customer_data["email"] = (
                customer_data.get("email") or ""
            ).lower()

            # Convert numerical fields

            customer_data["senior_citizen"] = int(
                customer_data["senior_citizen"]
            )

            customer_data["tenure"] = int(
                customer_data["tenure"]
            )

            customer_data["monthly_charges"] = float(
                customer_data["monthly_charges"]
            )

            customer_data["total_charges"] = float(
                customer_data["total_charges"]
            )

            # Validate using existing Pydantic schema

            validated = CustomerRequest(
                **customer_data
            )

            email = validated.email

            # Check duplicate customer

            if email in existing_emails:

                duplicates += 1
                continue

            # Create customer record

            customer = Customer(
                **validated.model_dump()
            )

            # Savepoint isolates failures per record

            with db.begin_nested():

                db.add(customer)
                db.flush()

            existing_emails.add(email)

            imported += 1

        except (
            ValidationError,
            ValueError,
            TypeError,
            KeyError,
            IntegrityError
        ) as error:

            failed += 1

            if len(errors) < 100:

                errors.append({
                    "row": row_number,
                    "error": (
                        "Database constraint violation"
                        if isinstance(error, IntegrityError)
                        else str(error)
                    )
                })

    # 5. Commit imported customers

    try:

        db.commit()

    except Exception:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to save imported customers"
        )

    # 6. Return import summary

    return {
        "message": "CSV import completed",
        "total_records": len(rows),
        "imported": imported,
        "duplicates": duplicates,
        "failed": failed,
        "errors": errors
    }
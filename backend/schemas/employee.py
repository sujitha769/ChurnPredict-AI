from pydantic import BaseModel, Field


class EmployeeRegister(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=150)
    password: str = Field(min_length=8, max_length=72)


class EmployeeResponse(BaseModel):
    id: int
    name: str
    email: str
    message: str


class EmployeeLogin(BaseModel):
    email: str
    password: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str
    employee_id: int
    name: str
    email: str
    message: str
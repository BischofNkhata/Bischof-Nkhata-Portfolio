from pydantic import BaseModel, Field, validator
import uuid


class LoginRequest(BaseModel):
    username: str
    password: str


class TokenOut(BaseModel):
    access_token: str
    refresh_token: str | None = None
    token_type: str = "bearer"
    expires_in: int = 600


class PasswordChangeRequest(BaseModel):
    current_password: str = Field(..., min_length=1)
    new_password: str = Field(..., min_length=12)
    
    @validator('new_password')
    def validate_new_password(cls, v):
        from app.core.security import validate_password_strength
        is_valid, error = validate_password_strength(v)
        if not is_valid:
            raise ValueError(error)
        return v


class PasswordResetRequest(BaseModel):
    email: str


class PasswordResetConfirm(BaseModel):
    token: str
    new_password: str = Field(..., min_length=12)
    
    @validator('new_password')
    def validate_new_password(cls, v):
        from app.core.security import validate_password_strength
        is_valid, error = validate_password_strength(v)
        if not is_valid:
            raise ValueError(error)
        return v


class AdminOut(BaseModel):
    id: uuid.UUID
    username: str
    email: str | None = None
    role: str
    is_active: bool
    is_email_verified: bool
    last_login: str | None = None
    created_at: str
    
    class Config:
        from_attributes = True



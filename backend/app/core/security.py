from __future__ import annotations

import re
from datetime import datetime, timedelta, timezone
from typing import Any, cast

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext

from .config import settings

pwd_context = CryptContext(schemes=["bcrypt_sha256", "bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/token")
optional_oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/token", auto_error=False)
ALGORITHM = "HS256"


def validate_password_strength(password: str) -> tuple[bool, str | None]:
    """
    Validate password meets complexity requirements:
    - Minimum 12 characters
    - At least 1 uppercase letter
    - At least 1 lowercase letter
    - At least 1 digit
    - At least 1 special character

    Returns: (is_valid, error_message)
    """
    if len(password) < 12:
        return False, "Password must be at least 12 characters long"

    if not re.search(r'[A-Z]', password):
        return False, "Password must contain at least one uppercase letter"

    if not re.search(r'[a-z]', password):
        return False, "Password must contain at least one lowercase letter"

    if not re.search(r'\d', password):
        return False, "Password must contain at least one digit"

    if not re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
        return False, "Password must contain at least one special character (!@#$%^&*...)"

    return True, None


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def hash_password(plain: str) -> str:
    return pwd_context.hash(plain)


def create_access_token(data: dict[str, Any], expires_minutes: int | None = None) -> str:
    payload = data.copy()
    payload["exp"] = datetime.now(timezone.utc) + timedelta(
        minutes=expires_minutes if expires_minutes is not None else settings.access_token_expire_minutes,
    )
    return jwt.encode(payload, settings.secret_key, algorithm=ALGORITHM)


def create_refresh_token(data: dict[str, Any]) -> str:
    """Create a longer-lived refresh token (7 days)"""
    payload = data.copy()
    payload["exp"] = datetime.now(timezone.utc) + timedelta(days=7)
    payload["type"] = "refresh"
    return jwt.encode(payload, settings.secret_key, algorithm=ALGORITHM)


def _decode_token(token: str) -> str:
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[ALGORITHM])
        username = payload.get("sub")
        if not username:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token",
                headers={"WWW-Authenticate": "Bearer"},
            )
        return cast(str, username)
    except JWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc


async def get_current_admin(token: str = Depends(oauth2_scheme)) -> str:
    return _decode_token(token)


async def get_current_admin_optional(token: str | None = Depends(optional_oauth2_scheme)) -> str | None:
    if token is None:
        return None
    return _decode_token(token)


def require_role(*roles):
    """Dependency for role-based access control"""
    async def check_role(current_admin: str = Depends(get_current_admin)) -> str:
        from app.db.session import AsyncSessionLocal
        from app.models import Admin, AdminRole
        from sqlalchemy import select

        if not AsyncSessionLocal:
            raise HTTPException(status_code=500, detail="Database not configured")

        async with AsyncSessionLocal() as session:
            result = await session.execute(
                select(Admin).where(Admin.username == current_admin)
            )
            admin = result.scalar_one_or_none()

            if not admin:
                raise HTTPException(status_code=401, detail="Admin not found")

            # Check if admin's role is in allowed roles
            allowed_roles = [AdminRole[role.upper()] if isinstance(role, str) else role for role in roles]
            if AdminRole[admin.role.upper()] not in allowed_roles:
                raise HTTPException(
                    status_code=403,
                    detail=f"This action requires one of these roles: {', '.join(r.value for r in allowed_roles)}"
                )

            return current_admin

    return check_role

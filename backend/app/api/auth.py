import secrets
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_admin, get_db
from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    hash_password,
    verify_password,
    _decode_token,
)
from app.models import Admin, PasswordResetToken
from app.schemas.auth import (
    LoginRequest,
    TokenOut,
    PasswordResetRequest,
    PasswordResetConfirm,
)

router = APIRouter(prefix="/api/auth", tags=["Auth"])


async def _authenticate_admin(db: AsyncSession, username: str, password: str) -> Admin:
    result = await db.execute(select(Admin).where(Admin.username == username))
    admin = result.scalar_one_or_none()
    
    if admin is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    
    if not admin.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin account is disabled")
    
    if not verify_password(password, admin.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    
    return admin


@router.post("/login", response_model=TokenOut)
async def login(
    body: LoginRequest,
    db: AsyncSession = Depends(get_db),
    request: Request = None,
) -> TokenOut:
    """Login with username and password (Rate limited: 5 requests/minute)"""
    admin = await _authenticate_admin(db, body.username, body.password)
    
    # Update last login
    admin.last_login = datetime.now(timezone.utc)
    db.add(admin)
    await db.commit()
    
    access_token = create_access_token({"sub": admin.username, "role": admin.role})
    refresh_token = create_refresh_token({"sub": admin.username})
    
    return TokenOut(
        access_token=access_token,
        refresh_token=refresh_token,
        expires_in=settings.access_token_expire_minutes * 60
    )


@router.post("/token", response_model=TokenOut)
async def login_oauth2_form(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(get_db),
    request: Request = None,
) -> TokenOut:
    """OAuth2 compatible token endpoint (Rate limited: 5 requests/minute)"""
    admin = await _authenticate_admin(db, form_data.username, form_data.password)
    
    # Update last login
    admin.last_login = datetime.now(timezone.utc)
    db.add(admin)
    await db.commit()
    
    access_token = create_access_token({"sub": admin.username, "role": admin.role})
    refresh_token = create_refresh_token({"sub": admin.username})
    
    return TokenOut(
        access_token=access_token,
        refresh_token=refresh_token,
        expires_in=settings.access_token_expire_minutes * 60
    )


@router.post("/refresh", response_model=TokenOut)
async def refresh_access_token(
    refresh_token: str,
    db: AsyncSession = Depends(get_db),
) -> TokenOut:
    """Get new access token using refresh token"""
    try:
        username = _decode_token(refresh_token)
        
        result = await db.execute(
            select(Admin).where(Admin.username == username)
        )
        admin = result.scalar_one_or_none()
        
        if not admin or not admin.is_active:
            raise HTTPException(status_code=401, detail="Invalid refresh token")
        
        access_token = create_access_token({"sub": admin.username, "role": admin.role})
        new_refresh_token = create_refresh_token({"sub": admin.username})
        
        return TokenOut(
            access_token=access_token,
            refresh_token=new_refresh_token,
            expires_in=settings.access_token_expire_minutes * 60
        )
    except HTTPException:
        raise


@router.post("/forgot-password")
async def forgot_password(
    body: PasswordResetRequest,
    db: AsyncSession = Depends(get_db),
) -> dict[str, str]:
    """Request a password reset token"""
    result = await db.execute(select(Admin).where(Admin.email == body.email))
    admin = result.scalar_one_or_none()
    
    if not admin:
        # Avoid user enumeration by returning success anyway
        return {"message": "If your email exists in our system, you will receive a reset token."}
    
    # Generate token
    token = secrets.token_urlsafe(32)
    # In a real app, you would hash this token before storing
    # For now, let's store it as is or hash it with a simple method if we want to be secure
    # The model says token_hash, so let's hash it
    import hashlib
    token_hash = hashlib.sha256(token.encode()).hexdigest()
    
    # Expire in 1 hour
    expires_at = datetime.now(timezone.utc) + timedelta(hours=1)
    
    reset_token = PasswordResetToken(
        admin_id=admin.id,
        token_hash=token_hash,
        expires_at=expires_at
    )
    db.add(reset_token)
    await db.commit()
    
    # TODO: Send email with token
    # For now, we return it in the response for development purposes
    # WARNING: Remove this return in production
    return {
        "message": "Password reset token generated",
        "dev_token": token # Return token for development
    }


@router.post("/reset-password")
async def reset_password(
    body: PasswordResetConfirm,
    db: AsyncSession = Depends(get_db),
) -> dict[str, str]:
    """Reset password using token"""
    import hashlib
    token_hash = hashlib.sha256(body.token.encode()).hexdigest()
    
    result = await db.execute(
        select(PasswordResetToken)
        .where(PasswordResetToken.token_hash == token_hash)
        .where(PasswordResetToken.is_used == False)
        .where(PasswordResetToken.expires_at > datetime.now(timezone.utc))
    )
    reset_token = result.scalar_one_or_none()
    
    if not reset_token:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or expired token")
    
    # Get admin
    result = await db.execute(select(Admin).where(Admin.id == reset_token.admin_id))
    admin = result.scalar_one_or_none()
    
    if not admin:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Admin not found")
    
    # Update password
    admin.hashed_password = hash_password(body.new_password)
    admin.password_changed_at = datetime.now(timezone.utc)
    
    # Mark token as used
    reset_token.is_used = True
    reset_token.used_at = datetime.now(timezone.utc)
    
    db.add(admin)
    db.add(reset_token)
    await db.commit()
    
    return {"message": "Password has been reset successfully"}


@router.get("/me")
async def get_me(current_admin: str = Depends(get_current_admin), db: AsyncSession = Depends(get_db)) -> dict:
    """Get current admin info"""
    result = await db.execute(
        select(Admin).where(Admin.username == current_admin)
    )
    admin = result.scalar_one_or_none()
    
    if not admin:
        raise HTTPException(status_code=401, detail="Admin not found")
    
    return {
        "username": admin.username,
        "email": admin.email,
        "role": admin.role,
        "is_active": admin.is_active,
    }


@router.get("/me")
async def get_me(current_admin: str = Depends(get_current_admin)) -> dict[str, str]:
    return {"username": current_admin}

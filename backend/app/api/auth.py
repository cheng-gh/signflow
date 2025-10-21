from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta
import logging

from app.database import get_db
from app.models.user import User
from app.core.security import verify_password, create_access_token
from app.core.dependencies import get_current_user
from app.config import settings

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/login")
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    logger.info(f"Login attempt for user: {form_data.username}")

    user = db.query(User).filter(User.email == form_data.username).first()

    if not user:
        logger.warning(f"Login failed: User not found - {form_data.username}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )

    if not verify_password(form_data.password, user.password_hash):
        logger.warning(f"Login failed: Invalid password for user - {form_data.username}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )

    if not user.is_active:
        logger.warning(f"Login failed: Inactive account - {form_data.username}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive"
        )

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user.id), "email": user.email, "role": user.role.value},
        expires_delta=access_token_expires
    )

    logger.info(f"Login successful for user: {user.email} (ID: {user.id}, Role: {user.role.value})")

    return {
        "success": True,
        "data": {
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": user.id,
                "email": user.email,
                "full_name": user.full_name,
                "role": user.role.value,
                "company_id": user.company_id,
                "language": user.language
            }
        }
    }

@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    return {
        "success": True,
        "data": {
            "id": current_user.id,
            "email": current_user.email,
            "full_name": current_user.full_name,
            "role": current_user.role.value,
            "company_id": current_user.company_id,
            "language": current_user.language,
            "is_active": current_user.is_active
        }
    }

@router.post("/logout")
def logout(current_user: User = Depends(get_current_user)):
    return {"success": True, "message": "Logged out successfully"}

@router.get("/debug-headers")
def debug_headers(request: Request):
    """Debug endpoint to see what headers are being received"""
    logger.info("=== DEBUG HEADERS ===")
    headers_dict = dict(request.headers)
    logger.info(f"All headers: {headers_dict}")
    auth_header = request.headers.get("authorization")
    logger.info(f"Authorization header: {auth_header}")
    return {
        "success": True,
        "data": {
            "all_headers": headers_dict,
            "authorization": auth_header,
            "has_bearer": "Bearer" in str(auth_header) if auth_header else False
        }
    }

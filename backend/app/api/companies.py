from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.company import Company
from app.core.dependencies import require_super_admin

router = APIRouter()

@router.get("")
def list_companies(
    db: Session = Depends(get_db),
    current_user = Depends(require_super_admin)
):
    companies = db.query(Company).all()
    return {
        "success": True,
        "data": {
            "companies": [
                {
                    "id": c.id,
                    "company_name": c.company_name,
                    "contact_email": c.contact_email,
                    "is_active": c.is_active,
                    "created_at": c.created_at.isoformat()
                }
                for c in companies
            ]
        }
    }

@router.post("")
def create_company(
    company_data: dict,
    db: Session = Depends(get_db),
    current_user = Depends(require_super_admin)
):
    company = Company(**company_data)
    db.add(company)
    db.commit()
    db.refresh(company)

    return {
        "success": True,
        "data": {
            "id": company.id,
            "company_name": company.company_name,
            "created_at": company.created_at.isoformat()
        },
        "message": "Company created successfully"
    }

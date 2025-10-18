"""
Database initialization script
Creates tables and superadmin user
"""
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.orm import Session
from app.database import engine, Base, SessionLocal
from app.models.user import User, UserRole
from app.core.security import get_password_hash
from app.config import settings

def init_db():
    """Initialize database with tables and superadmin user"""

    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("✓ Tables created successfully")

    db: Session = SessionLocal()
    try:
        # Check if superadmin already exists
        existing_admin = db.query(User).filter(
            User.email == settings.SUPER_ADMIN_EMAIL
        ).first()

        if existing_admin:
            print(f"✓ Super admin already exists: {settings.SUPER_ADMIN_EMAIL}")
            return

        # Create superadmin user
        superadmin = User(
            email=settings.SUPER_ADMIN_EMAIL,
            password_hash=get_password_hash(settings.SUPER_ADMIN_PASSWORD),
            full_name=settings.SUPER_ADMIN_NAME,
            role=UserRole.SUPER_ADMIN,
            is_active=True,
            email_verified=True,
            company_id=None  # Super admin doesn't belong to a company
        )

        db.add(superadmin)
        db.commit()
        db.refresh(superadmin)

        print(f"✓ Super admin created successfully!")
        print(f"  Email: {superadmin.email}")
        print(f"  Password: {settings.SUPER_ADMIN_PASSWORD}")
        print(f"  Role: {superadmin.role.value}")

    except Exception as e:
        print(f"✗ Error creating superadmin: {e}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    print("=" * 50)
    print("SignFlow Database Initialization")
    print("=" * 50)
    init_db()
    print("=" * 50)
    print("Database initialization complete!")
    print("=" * 50)

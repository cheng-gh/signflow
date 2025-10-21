from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
import os
import logging
import traceback

from app.database import engine, Base, SessionLocal
from app.api import auth, companies, users, documents, signing, reports
from app.models.user import User, UserRole
from app.core.security import get_password_hash
from app.config import settings

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create tables
try:
    logger.info("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    logger.info("✓ Database tables created successfully")
except Exception as e:
    logger.error(f"✗ Failed to create database tables: {e}")
    logger.error(traceback.format_exc())
    raise

def init_super_admin():
    """Initialize super admin user if not exists"""
    db = SessionLocal()
    try:
        # Check if superadmin already exists
        existing_admin = db.query(User).filter(
            User.email == settings.SUPER_ADMIN_EMAIL
        ).first()

        if existing_admin:
            logger.info(f"✓ Super admin already exists: {settings.SUPER_ADMIN_EMAIL}")
            return

        # Create superadmin user
        logger.info("Creating super admin user...")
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

        logger.info(f"✓ Super admin created successfully!")
        logger.info(f"  Email: {superadmin.email}")
        logger.info(f"  Password: {settings.SUPER_ADMIN_PASSWORD}")
        logger.info(f"  Role: {superadmin.role.value}")

    except Exception as e:
        logger.error(f"✗ Error creating superadmin: {e}")
        logger.error(traceback.format_exc())
        db.rollback()
    finally:
        db.close()

app = FastAPI(
    title="SignFlow API",
    description="Digital Signature Platform for Real Estate",
    version="1.1.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

@app.on_event("startup")
async def startup_event():
    """Run startup tasks"""
    logger.info("Running startup tasks...")
    init_super_admin()
    logger.info("✓ Startup tasks completed")

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Global exception: {exc}")
    logger.error(f"Request: {request.method} {request.url}")
    logger.error(traceback.format_exc())
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "success": False,
            "error": "Internal server error",
            "detail": str(exc) if os.getenv("ENVIRONMENT") == "development" else "An error occurred"
        }
    )

# Validation error handler
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    logger.warning(f"Validation error: {exc.errors()}")
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "success": False,
            "error": "Validation error",
            "detail": exc.errors()
        }
    )

# Configure CORS for both development and Docker environments
allowed_origins = [
    "http://localhost:3000",
    "http://localhost",
    "http://localhost:80",
    "http://127.0.0.1:3000",
    "http://127.0.0.1",
    "http://frontend:3000",  # Docker service name
]

# Add any additional origins from environment
if os.getenv("FRONTEND_URL"):
    allowed_origins.append(os.getenv("FRONTEND_URL"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

if not os.path.exists("uploads"):
    os.makedirs("uploads")
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(companies.router, prefix="/api/companies", tags=["Companies"])
app.include_router(users.router, prefix="/api/users", tags=["Users"])
app.include_router(documents.router, prefix="/api/documents", tags=["Documents"])
app.include_router(signing.router, prefix="/api/signing", tags=["Signing"])
app.include_router(reports.router, prefix="/api/reports", tags=["Reports"])

@app.get("/")
async def root():
    return {"message": "SignFlow API", "version": "1.1.0", "docs": "/docs"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

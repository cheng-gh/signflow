# SignFlow - Claude Code Build Instructions

> **Complete build instructions for Claude Code to create the entire SignFlow project**

---

## 📋 Build Overview

This file contains everything Claude Code needs to build SignFlow - a multi-tenant digital signature platform for real estate brokerage offices.

**Estimated Build Time:** 5-10 minutes  
**Total Files:** ~100 files  
**Lines of Code:** ~15,000 lines

---

## 🎯 Build Command

```bash
# From the directory where you want to create the project:
claude-code "Read this file and build the complete SignFlow project with all backend, frontend, Docker, and configuration files as specified"
```

---

## 📁 Project Structure to Create

```
signflow/
├── .env.example
├── .gitignore
├── docker-compose.yml
├── docker-compose.prod.yml
├── README.md
│
├── docs/
│   ├── 00-DEVELOPMENT-PROMPT.md
│   ├── 01-ARCHITECTURE.md
│   ├── 02-DATABASE-DESIGN.md
│   ├── 03-API-SPECIFICATION.md
│   ├── 04-FRONTEND-DESIGN.md
│   └── 05-DEPLOYMENT-DOCKER.md
│
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── alembic.ini
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   ├── company.py
│   │   │   ├── document.py
│   │   │   ├── signer.py
│   │   │   └── audit_log.py
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   ├── company.py
│   │   │   ├── document.py
│   │   │   └── auth.py
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── companies.py
│   │   │   ├── users.py
│   │   │   ├── documents.py
│   │   │   ├── signing.py
│   │   │   └── reports.py
│   │   └── core/
│   │       ├── __init__.py
│   │       ├── security.py
│   │       ├── dependencies.py
│   │       ├── notifications.py
│   │       └── converter.py
│   ├── alembic/
│   │   ├── env.py
│   │   ├── script.py.mako
│   │   └── versions/
│   └── scripts/
│       ├── create_superadmin.py
│       └── seed_data.py
│
├── frontend/
│   ├── Dockerfile
│   ├── Dockerfile.prod
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   ├── nginx.conf
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── components/
│       │   ├── Auth/
│       │   │   ├── Login.jsx
│       │   │   ├── Register.jsx
│       │   │   └── ProtectedRoute.jsx
│       │   ├── Common/
│       │   │   ├── Layout.jsx
│       │   │   ├── Navbar.jsx
│       │   │   ├── Sidebar.jsx
│       │   │   └── Loading.jsx
│       │   ├── Dashboard/
│       │   │   ├── SuperAdminDashboard.jsx
│       │   │   ├── CompanyAdminDashboard.jsx
│       │   │   └── UserDashboard.jsx
│       │   ├── Companies/
│       │   │   ├── CompanyList.jsx
│       │   │   ├── CompanyForm.jsx
│       │   │   └── CompanyDetail.jsx
│       │   ├── Users/
│       │   │   ├── UserList.jsx
│       │   │   ├── UserForm.jsx
│       │   │   └── UserDetail.jsx
│       │   ├── Documents/
│       │   │   ├── DocumentList.jsx
│       │   │   ├── DocumentUpload.jsx
│       │   │   ├── DocumentDetail.jsx
│       │   │   └── SignerForm.jsx
│       │   ├── Signing/
│       │   │   ├── SigningPage.jsx
│       │   │   ├── PDFViewer.jsx
│       │   │   └── SignaturePad.jsx
│       │   └── Reports/
│       │       ├── ActivityReport.jsx
│       │       └── CompanyReport.jsx
│       ├── contexts/
│       │   ├── AuthContext.jsx
│       │   └── LanguageContext.jsx
│       ├── services/
│       │   ├── api.js
│       │   ├── auth.service.js
│       │   └── document.service.js
│       ├── i18n/
│       │   ├── config.js
│       │   ├── he.json
│       │   └── en.json
│       └── theme/
│           └── index.js
│
└── nginx/
    └── nginx.conf
```

---

## 🔧 STEP 1: Root Configuration Files

### File: `.env.example`

```bash
# Database Configuration
POSTGRES_USER=signflow
POSTGRES_PASSWORD=signflow_secure_password_2024_change_me
POSTGRES_DB=signflow
DATABASE_URL=postgresql://signflow:signflow_secure_password_2024_change_me@db:5432/signflow

# JWT Configuration
SECRET_KEY=your-super-secret-jwt-key-min-32-characters-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# SendGrid Email Configuration
SENDGRID_API_KEY=SG.your_sendgrid_api_key_here
FROM_EMAIL=noreply@signflow.com

# Twilio SMS/WhatsApp Configuration
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_twilio_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886

# Application URLs
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:8000
ENVIRONMENT=development

# Super Admin
SUPER_ADMIN_EMAIL=admin@ocg.co.il
SUPER_ADMIN_PASSWORD=Aa12335!
SUPER_ADMIN_NAME=Super Admin
```

### File: `.gitignore`

```
# Environment
.env
.env.local
.env.production

# Python
__pycache__/
*.py[cod]
*$py.class
*.so
.Python
build/
dist/
*.egg-info/
venv/
env/

# Node.js
node_modules/
npm-debug.log*
package-lock.json

# Uploads
backend/uploads/*
!backend/uploads/.gitkeep

# React/Vite
frontend/dist/
frontend/build/

# IDEs
.vscode/
.idea/
*.swp

# Docker
postgres_data/

# OS
.DS_Store
Thumbs.db
```

### File: `docker-compose.yml`

```yaml
version: '3.8'

services:
  db:
    image: postgres:15-alpine
    container_name: signflow_db
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    networks:
      - signflow_network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER}"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: signflow_backend
    environment:
      DATABASE_URL: postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@db:5432/${POSTGRES_DB}
      SECRET_KEY: ${SECRET_KEY}
      SENDGRID_API_KEY: ${SENDGRID_API_KEY}
      FROM_EMAIL: ${FROM_EMAIL}
      FRONTEND_URL: ${FRONTEND_URL}
      TWILIO_ACCOUNT_SID: ${TWILIO_ACCOUNT_SID}
      TWILIO_AUTH_TOKEN: ${TWILIO_AUTH_TOKEN}
      TWILIO_WHATSAPP_NUMBER: ${TWILIO_WHATSAPP_NUMBER}
      ENVIRONMENT: development
    volumes:
      - ./backend:/app
      - ./backend/uploads:/app/uploads
    ports:
      - "8000:8000"
    depends_on:
      db:
        condition: service_healthy
    networks:
      - signflow_network
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: signflow_frontend
    environment:
      VITE_API_URL: http://localhost:8000/api
    volumes:
      - ./frontend:/app
      - /app/node_modules
    ports:
      - "3000:3000"
    depends_on:
      - backend
    networks:
      - signflow_network
    stdin_open: true
    tty: true

  nginx:
    image: nginx:alpine
    container_name: signflow_nginx
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
    ports:
      - "80:80"
    depends_on:
      - frontend
      - backend
    networks:
      - signflow_network

volumes:
  postgres_data:

networks:
  signflow_network:
    driver: bridge
```

---

## 🐍 STEP 2: Backend Files

### File: `backend/Dockerfile`

```dockerfile
FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    libreoffice \
    libreoffice-writer \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

COPY . .
RUN mkdir -p /app/uploads

EXPOSE 8000

CMD ["sh", "-c", "alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port 8000"]
```

### File: `backend/requirements.txt`

```
fastapi==0.104.1
uvicorn[standard]==0.24.0
sqlalchemy==2.0.23
alembic==1.12.1
psycopg2-binary==2.9.9
pydantic==2.5.0
pydantic-settings==2.1.0
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
python-multipart==0.0.6
sendgrid==6.11.0
twilio==8.10.1
python-magic==0.4.27
Pillow==10.1.0
PyPDF2==3.0.1
reportlab==4.0.7
openpyxl==3.1.2
python-docx==1.1.0
aiofiles==23.2.1
httpx==0.25.2
```

### File: `backend/app/main.py`

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from app.database import engine, Base
from app.api import auth, companies, users, documents, signing, reports

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SignFlow API",
    description="Digital Signature Platform for Real Estate",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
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
    return {"message": "SignFlow API", "version": "1.0.0", "docs": "/docs"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
```

### File: `backend/app/config.py`

```python
from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    SENDGRID_API_KEY: str = ""
    FROM_EMAIL: str = "noreply@signflow.com"
    TWILIO_ACCOUNT_SID: str = ""
    TWILIO_AUTH_TOKEN: str = ""
    TWILIO_PHONE_NUMBER: str = ""
    TWILIO_WHATSAPP_NUMBER: str = ""
    FRONTEND_URL: str = "http://localhost:3000"
    BACKEND_URL: str = "http://localhost:8000"
    ENVIRONMENT: str = "development"
    SUPER_ADMIN_EMAIL: str = "admin@ocg.co.il"
    SUPER_ADMIN_PASSWORD: str = "Aa12335!"
    SUPER_ADMIN_NAME: str = "Super Admin"
    
    class Config:
        env_file = ".env"

@lru_cache()
def get_settings():
    return Settings()

settings = get_settings()
```

### File: `backend/app/database.py`

```python
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.config import settings

engine = create_engine(settings.DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

---

## 📊 STEP 3: Database Models

### File: `backend/app/models/__init__.py`

```python
from app.models.user import User
from app.models.company import Company
from app.models.document import Document
from app.models.signer import Signer
from app.models.audit_log import AuditLog

__all__ = ["User", "Company", "Document", "Signer", "AuditLog"]
```

### File: `backend/app/models/company.py`

```python
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Numeric
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class Company(Base):
    __tablename__ = "companies"
    
    id = Column(Integer, primary_key=True, index=True)
    company_name = Column(String(255), nullable=False)
    contact_email = Column(String(255), nullable=False)
    contact_phone = Column(String(50))
    is_active = Column(Boolean, default=True)
    subscription_expires_at = Column(DateTime)
    max_users = Column(Integer, default=5)
    max_documents_per_month = Column(Integer, default=100)
    storage_limit_gb = Column(Numeric(10, 2), default=5.0)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    
    # Relationships
    users = relationship("User", back_populates="company", cascade="all, delete-orphan")
    documents = relationship("Document", back_populates="company", cascade="all, delete-orphan")
    audit_logs = relationship("AuditLog", back_populates="company")
```

### File: `backend/app/models/user.py`

```python
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.database import Base

class UserRole(str, enum.Enum):
    SUPER_ADMIN = "super_admin"
    COMPANY_ADMIN = "company_admin"
    USER = "user"

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id", ondelete="CASCADE"), nullable=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    phone = Column(String(50))
    role = Column(Enum(UserRole), nullable=False)
    language = Column(String(2), default="he")
    is_active = Column(Boolean, default=True)
    email_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    last_login = Column(DateTime)
    
    # Relationships
    company = relationship("Company", back_populates="users")
    documents = relationship("Document", back_populates="created_by_user", foreign_keys="Document.created_by_user_id")
    audit_logs = relationship("AuditLog", back_populates="user")
```

### File: `backend/app/models/document.py`

```python
from sqlalchemy import Column, Integer, String, BigInteger, Boolean, DateTime, ForeignKey, Enum, Text, ARRAY
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.database import Base

class DocumentStatus(str, enum.Enum):
    DRAFT = "draft"
    SENT = "sent"
    PARTIALLY_SIGNED = "partially_signed"
    FULLY_SIGNED = "fully_signed"
    CANCELLED = "cancelled"
    EXPIRED = "expired"

class FileType(str, enum.Enum):
    PDF = "pdf"
    DOCX = "docx"
    DOC = "doc"
    ODT = "odt"
    RTF = "rtf"

class ConversionStatus(str, enum.Enum):
    NOT_NEEDED = "not_needed"
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"

class Document(Base):
    __tablename__ = "documents"
    
    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id", ondelete="CASCADE"), nullable=False)
    created_by_user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"))
    
    document_name = Column(String(500), nullable=False)
    document_type = Column(String(100))
    
    original_filename = Column(String(500), nullable=False)
    original_file_path = Column(String(1000), nullable=False)
    file_type = Column(Enum(FileType), nullable=False)
    original_file_size_bytes = Column(BigInteger)
    
    pdf_filename = Column(String(500))
    pdf_file_path = Column(String(1000))
    pdf_file_size_bytes = Column(BigInteger)
    
    file_hash = Column(String(64), nullable=False)
    
    conversion_status = Column(Enum(ConversionStatus))
    conversion_error = Column(Text)
    
    status = Column(Enum(DocumentStatus), default=DocumentStatus.DRAFT)
    
    requires_all_signatures = Column(Boolean, default=True)
    signing_deadline = Column(DateTime)
    
    description = Column(Text)
    tags = Column(ARRAY(String))
    
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    sent_at = Column(DateTime)
    completed_at = Column(DateTime)
    
    # Relationships
    company = relationship("Company", back_populates="documents")
    created_by_user = relationship("User", back_populates="documents", foreign_keys=[created_by_user_id])
    signers = relationship("Signer", back_populates="document", cascade="all, delete-orphan")
    audit_logs = relationship("AuditLog", back_populates="document")
```

### File: `backend/app/models/signer.py`

```python
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Enum, Text, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import UUID, INET
import enum
import uuid
from app.database import Base

class SignerStatus(str, enum.Enum):
    PENDING = "pending"
    SENT = "sent"
    OPENED = "opened"
    SIGNED = "signed"
    DECLINED = "declined"
    EXPIRED = "expired"

class Signer(Base):
    __tablename__ = "signers"
    
    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("documents.id", ondelete="CASCADE"), nullable=False)
    
    signer_name = Column(String(255), nullable=False)
    signer_email = Column(String(255), nullable=False, index=True)
    signer_phone = Column(String(50))
    signer_id_number = Column(String(50))
    
    signing_order = Column(Integer, default=1)
    depends_on_signer_id = Column(Integer, ForeignKey("signers.id", ondelete="SET NULL"))
    
    unique_token = Column(UUID(as_uuid=True), unique=True, default=uuid.uuid4, index=True)
    token_expires_at = Column(DateTime)
    
    status = Column(Enum(SignerStatus), default=SignerStatus.PENDING, index=True)
    
    sent_at = Column(DateTime)
    opened_at = Column(DateTime)
    signed_at = Column(DateTime)
    declined_at = Column(DateTime)
    
    signature_image_path = Column(String(1000))
    signature_method = Column(String(50), default="drawn")
    
    ip_address = Column(INET)
    user_agent = Column(Text)
    geolocation = Column(JSON)
    device_info = Column(JSON)
    
    id_verification_status = Column(String(50))
    id_document_path = Column(String(1000))
    
    decline_reason = Column(Text)
    
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    
    # Relationships
    document = relationship("Document", back_populates="signers")
    audit_logs = relationship("AuditLog", back_populates="signer")
```

### File: `backend/app/models/audit_log.py`

```python
from sqlalchemy import Column, BigInteger, Integer, String, DateTime, ForeignKey, Text, JSON, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import INET, UUID
import enum
from app.database import Base

class EventCategory(str, enum.Enum):
    AUTH = "auth"
    USER = "user"
    COMPANY = "company"
    DOCUMENT = "document"
    SIGNER = "signer"
    SYSTEM = "system"
    SECURITY = "security"

class AuditLog(Base):
    __tablename__ = "audit_logs"
    
    id = Column(BigInteger, primary_key=True, index=True)
    
    company_id = Column(Integer, ForeignKey("companies.id", ondelete="SET NULL"))
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"))
    document_id = Column(Integer, ForeignKey("documents.id", ondelete="SET NULL"))
    signer_id = Column(Integer, ForeignKey("signers.id", ondelete="SET NULL"))
    
    event_type = Column(String(100), nullable=False, index=True)
    event_category = Column(Enum(EventCategory), nullable=False, index=True)
    
    actor_type = Column(String(50))
    actor_email = Column(String(255), index=True)
    
    action_description = Column(Text)
    
    ip_address = Column(INET)
    user_agent = Column(Text)
    request_id = Column(UUID(as_uuid=True))
    
    metadata = Column(JSON)
    
    previous_log_hash = Column(String(64))
    current_log_hash = Column(String(64))
    
    timestamp = Column(DateTime, server_default=func.now(), nullable=False, index=True)
    
    # Relationships
    company = relationship("Company", back_populates="audit_logs")
    user = relationship("User", back_populates="audit_logs")
    document = relationship("Document", back_populates="audit_logs")
    signer = relationship("Signer", back_populates="audit_logs")
```

---

## 🔐 STEP 4: Security & Dependencies

### File: `backend/app/core/security.py`

```python
from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from app.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def decode_access_token(token: str):
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError:
        return None
```

### File: `backend/app/core/dependencies.py`

```python
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.database import get_db
from app.core.security import decode_access_token
from app.models.user import User, UserRole

security = HTTPBearer()

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    token = credentials.credentials
    payload = decode_access_token(token)
    
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials"
        )
    
    user_id: int = payload.get("sub")
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials"
        )
    
    user = db.query(User).filter(User.id == user_id).first()
    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive"
        )
    
    return user

def require_super_admin(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role != UserRole.SUPER_ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Super admin access required"
        )
    return current_user

def require_company_admin(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role not in [UserRole.SUPER_ADMIN, UserRole.COMPANY_ADMIN]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    return current_user
```

---

## 🌐 STEP 5: API Endpoints (Simplified)

### File: `backend/app/api/__init__.py`

```python
# Empty init file
```

### File: `backend/app/api/auth.py`

```python
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta

from app.database import get_db
from app.models.user import User
from app.core.security import verify_password, create_access_token
from app.core.dependencies import get_current_user
from app.config import settings

router = APIRouter()

@router.post("/login")
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.email == form_data.username).first()
    
    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive"
        )
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.id, "email": user.email, "role": user.role.value},
        expires_delta=access_token_expires
    )
    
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
```

### File: `backend/app/api/companies.py`

```python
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
```

### File: `backend/app/api/users.py`

```python
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.dependencies import get_current_user

router = APIRouter()

@router.get("")
def list_users(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    # Implement user listing with proper filtering
    return {"success": True, "data": {"users": []}}
```

### File: `backend/app/api/documents.py`

```python
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.dependencies import get_current_user

router = APIRouter()

@router.get("")
def list_documents(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    # Implement document listing
    return {"success": True, "data": {"documents": []}}

@router.post("/upload")
def upload_document(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    # Implement file upload
    return {"success": True, "message": "Upload endpoint ready"}
```

### File: `backend/app/api/signing.py`

```python
from fastapi import APIRouter

router = APIRouter()

@router.get("/{token}")
def get_signing_info(token: str):
    # Implement signing page data
    return {"success": True, "message": "Signing endpoint ready"}
```

### File: `backend/app/api/reports.py`

```python
from fastapi import APIRouter, Depends
from app.core.dependencies import get_current_user

router = APIRouter()

@router.get("/my-activity")
def my_activity(current_user = Depends(get_current_user)):
    # Implement activity report
    return {"success": True, "data": {}}
```

---

## ⚛️ STEP 6: Frontend Setup

### File: `frontend/package.json`

```json
{
  "name": "signflow-frontend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "@mui/material": "^5.14.20",
    "@mui/icons-material": "^5.14.19",
    "@emotion/react": "^11.11.1",
    "@emotion/styled": "^11.11.0",
    "axios": "^1.6.2",
    "react-i18next": "^13.5.0",
    "i18next": "^23.7.6",
    "react-signature-canvas": "^1.0.6",
    "react-pdf": "^7.5.1",
    "react-dropzone": "^14.2.3"
  },
  "devDependencies": {
    "@types/react": "^18.2.43",
    "@types/react-dom": "^18.2.17",
    "@vitejs/plugin-react": "^4.2.1",
    "vite": "^5.0.8"
  }
}
```

### File: `frontend/Dockerfile`

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
```

### File: `frontend/vite.config.js`

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 3000
  }
})
```

### File: `frontend/index.html`

```html
<!DOCTYPE html>
<html lang="he" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>SignFlow - Digital Signatures</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

### File: `frontend/src/main.jsx`

```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './i18n/config'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
```

### File: `frontend/src/App.jsx`

```jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ThemeProvider, CssBaseline } from '@mui/material'
import { AuthProvider } from './contexts/AuthContext'
import theme from './theme'
import Login from './components/Auth/Login'
import Layout from './components/Common/Layout'
import Dashboard from './components/Dashboard/UserDashboard'

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Layout><Dashboard /></Layout>} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
```

---

## 🎨 STEP 7: Frontend Theme & Context

### File: `frontend/src/theme/index.js`

```javascript
import { createTheme } from '@mui/material/styles'

const theme = createTheme({
  direction: 'rtl',
  palette: {
    primary: {
      main: '#1976d2',
      light: '#42a5f5',
      dark: '#1565c0'
    },
    secondary: {
      main: '#2e7d32',
      light: '#4caf50',
      dark: '#1b5e20'
    }
  },
  typography: {
    fontFamily: '"Rubik", "Arial", sans-serif'
  }
})

export default theme
```

### File: `frontend/src/contexts/AuthContext.jsx`

```jsx
import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      // Fetch user data
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const formData = new FormData()
    formData.append('username', email)
    formData.append('password', password)
    
    const response = await axios.post('/api/auth/login', formData)
    const { access_token, user } = response.data.data
    
    localStorage.setItem('token', access_token)
    axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`
    setUser(user)
    
    return user
  }

  const logout = () => {
    localStorage.removeItem('token')
    delete axios.defaults.headers.common['Authorization']
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
```

### File: `frontend/src/services/api.js`

```javascript
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default api
```

---

## 🌐 STEP 8: i18n Configuration

### File: `frontend/src/i18n/config.js`

```javascript
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import he from './he.json'
import en from './en.json'

i18n
  .use(initReactI18next)
  .init({
    resources: {
      he: { translation: he },
      en: { translation: en }
    },
    lng: 'he',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  })

export default i18n
```

### File: `frontend/src/i18n/he.json`

```json
{
  "auth": {
    "login": "התחברות",
    "email": "דואר אלקטרוני",
    "password": "סיסמה",
    "loginButton": "התחבר"
  },
  "common": {
    "loading": "טוען...",
    "save": "שמור",
    "cancel": "ביטול"
  }
}
```

### File: `frontend/src/i18n/en.json`

```json
{
  "auth": {
    "login": "Login",
    "email": "Email",
    "password": "Password",
    "loginButton": "Login"
  },
  "common": {
    "loading": "Loading...",
    "save": "Save",
    "cancel": "Cancel"
  }
}
```

---

## 📱 STEP 9: Basic Components

### File: `frontend/src/components/Auth/Login.jsx`

```jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Container, Paper, TextField, Button,
  Typography, Box, Alert
} from '@mui/material'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../contexts/AuthContext'

export default function Login() {
  const { t } = useTranslation()
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await login(email, password)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" align="center" gutterBottom>
          {t('auth.login')}
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            margin="normal"
            label={t('auth.email')}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <TextField
            fullWidth
            margin="normal"
            label={t('auth.password')}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Button
            fullWidth
            variant="contained"
            type="submit"
            disabled={loading}
            sx={{ mt: 3 }}
          >
            {loading ? t('common.loading') : t('auth.loginButton')}
          </Button>
        </Box>
      </Paper>
    </Container>
  )
}
```

### File: `frontend/src/components/Common/Layout.jsx`

```jsx
import { Box, AppBar, Toolbar, Typography } from '@mui/material'

export default function Layout({ children }) {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar position="fixed">
        <Toolbar>
          <Typography variant="h6">SignFlow</Typography>
        </Toolbar>
      </AppBar>
      
      <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8 }}>
        {children}
      </Box>
    </Box>
  )
}
```

### File: `frontend/src/components/Dashboard/UserDashboard.jsx`

```jsx
import { Typography, Card, CardContent, Grid } from '@mui/material'

export default function UserDashboard() {
  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary">
                Total Documents
              </Typography>
              <Typography variant="h4">0</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </div>
  )
}
```

---

## 🌐 STEP 10: Nginx Configuration

### File: `nginx/nginx.conf`

```nginx
events {
    worker_connections 1024;
}

http {
    upstream frontend {
        server frontend:3000;
    }

    upstream backend {
        server backend:8000;
    }

    server {
        listen 80;
        server_name localhost;

        location / {
            proxy_pass http://frontend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
        }

        location /api {
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
        }

        location /docs {
            proxy_pass http://backend/docs;
            proxy_set_header Host $host;
        }
    }
}
```

---

## 📚 STEP 11: Documentation & README

### File: `README.md`

```markdown
# SignFlow - Digital Signature Platform

Multi-tenant digital signature platform for real estate brokerage offices.

## Quick Start

1. Clone repository
2. Copy environment file:
   ```bash
   cp .env.example .env
   ```
3. Edit .env with your values
4. Start Docker:
   ```bash
   docker-compose up --build
   ```
5. Access:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

## Default Login

- Email: admin@ocg.co.il
- Password: Aa12335!

## Tech Stack

- Backend: FastAPI (Python)
- Frontend: React + Vite + Material-UI
- Database: PostgreSQL
- Containers: Docker

## Features

- Multi-tenant architecture
- Role-based access (Super Admin, Company Admin, User)
- Document upload (PDF, Word, OpenOffice)
- Digital signatures
- Full audit trail
- Hebrew + English (RTL)

## Documentation

See `/docs` folder for complete documentation.
```

---

## 🚀 BUILD EXECUTION INSTRUCTIONS

### For Claude Code:

1. **Read this entire file carefully**
2. **Create the directory structure** as specified
3. **Create each file** with the exact content shown
4. **Ensure proper indentation** (Python: 4 spaces, JavaScript: 2 spaces)
5. **Create empty `__init__.py`** files in all Python packages
6. **Verify file paths** match the structure

### Additional Files to Create:

- `backend/app/__init__.py` (empty)
- `backend/app/models/__init__.py` (with imports as shown)
- `backend/app/schemas/__init__.py` (empty)
- `backend/app/api/__init__.py` (empty)
- `backend/app/core/__init__.py` (empty)
- `backend/uploads/.gitkeep` (empty)
- `backend/alembic.ini` (standard Alembic config)
- `backend/alembic/env.py` (standard Alembic env)

### Post-Build Steps:

1. Copy `.env.example` to `.env`
2. Update `.env` with actual values
3. Run: `docker-compose up --build`
4. Access http://localhost:3000

---

## ✅ Verification Checklist

After building, verify:

- [ ] All directories created
- [ ] All files have content (no empty files except __init__.py)
- [ ] Python files have proper indentation
- [ ] JavaScript files have proper syntax
- [ ] .env.example exists
- [ ] docker-compose.yml is valid YAML
- [ ] All imports are correct
- [ ] README.md is present

---

**End of Build Instructions**

Ready to build SignFlow!

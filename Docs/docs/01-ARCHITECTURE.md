# SignFlow - Project Architecture

## 🎯 Project Overview

**SignFlow** is a multi-tenant digital signature platform designed for real estate brokerage offices.

### Key Features
- Digital document signing with full audit trail
- Multi-tenant architecture (company-based isolation)
- Role-based access control (Super Admin, Company Admin, User)
- Multi-format document support (PDF, Word, OpenOffice)
- Comprehensive audit logging and reporting
- Multi-language support (Hebrew, English)
- Email, SMS, and WhatsApp notifications

---

## 🏗️ System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend                             │
│                    React + Vite + MUI                        │
│                   (Port 3000 - Nginx)                        │
└────────────────────┬────────────────────────────────────────┘
                     │ HTTP/REST API
                     │
┌────────────────────▼────────────────────────────────────────┐
│                         Backend                              │
│                   FastAPI + Python                           │
│                      (Port 8000)                             │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │     Auth     │  │   Documents  │  │   Signing    │     │
│  │   (JWT)      │  │   (Upload)   │  │   (Canvas)   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ Notifications│  │   Converter  │  │  Audit Log   │     │
│  │(Email/SMS/WA)│  │ (Word→PDF)   │  │   (Events)   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │
┌────────────────────▼────────────────────────────────────────┐
│                      PostgreSQL                              │
│                      (Port 5432)                             │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  companies  │  users  │  documents  │  signers       │  │
│  │  audit_logs │  (Multi-tenant with company_id FK)     │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘

External Services:
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│   SendGrid   │  │    Twilio    │  │   AWS S3/    │
│   (Email)    │  │  (SMS/WA)    │  │   MinIO      │
└──────────────┘  └──────────────┘  └──────────────┘
```

---

## 🎭 User Roles & Permissions

### Role Hierarchy

```
Super Admin (Global)
    │
    ├─── Manages all companies
    ├─── Creates/suspends companies
    ├─── Views system-wide reports
    └─── Full system access
    
Company Admin (Per Company)
    │
    ├─── Manages company users
    ├─── Views company documents
    ├─── Company settings
    └─── Company reports
    
User (Per Company)
    │
    ├─── Creates documents
    ├─── Sends for signature
    ├─── Views own documents
    └─── Basic operations
```

### Permission Matrix

| Feature | Super Admin | Company Admin | User |
|---------|-------------|---------------|------|
| Manage Companies | ✅ | ❌ | ❌ |
| System Reports | ✅ | ❌ | ❌ |
| Manage Company Users | ✅ | ✅ | ❌ |
| View All Company Docs | ✅ | ✅ | ❌ |
| Create Documents | ✅ | ✅ | ✅ |
| Send for Signature | ✅ | ✅ | ✅ |
| View Own Documents | ✅ | ✅ | ✅ |
| Company Reports | ✅ | ✅ | ❌ |

---

## 🗄️ Database Schema

### Entity Relationship Diagram

```
┌──────────────────┐
│    companies     │
├──────────────────┤
│ id (PK)          │
│ company_name     │
│ contact_email    │
│ contact_phone    │
│ is_active        │
│ subscription_exp │
│ created_at       │
└────────┬─────────┘
         │
         │ 1:N
         │
┌────────▼─────────┐
│      users       │
├──────────────────┤
│ id (PK)          │
│ company_id (FK)  │◄─── NULL for super_admin
│ email (unique)   │
│ password_hash    │
│ full_name        │
│ phone            │
│ role             │◄─── super_admin/company_admin/user
│ language         │◄─── he/en
│ is_active        │
│ created_at       │
│ last_login       │
└────────┬─────────┘
         │
         │ 1:N (created_by)
         │
┌────────▼─────────┐
│    documents     │
├──────────────────┤
│ id (PK)          │
│ company_id (FK)  │
│ created_by (FK)  │
│ document_name    │
│ original_file    │◄─── .docx/.doc/.odt/.pdf
│ original_path    │
│ pdf_filename     │◄─── Converted PDF
│ pdf_path         │
│ file_hash        │◄─── SHA-256
│ file_type        │◄─── pdf/docx/doc/odt
│ conversion_stat  │◄─── pending/completed/failed
│ status           │◄─── draft/sent/signed/cancelled
│ created_at       │
│ updated_at       │
└────────┬─────────┘
         │
         │ 1:N
         │
┌────────▼─────────┐
│     signers      │
├──────────────────┤
│ id (PK)          │
│ document_id (FK) │
│ signer_name      │
│ signer_email     │
│ signer_phone     │
│ signer_id_num    │◄─── Optional ID number
│ signing_order    │◄─── For sequential signing
│ unique_token     │◄─── UUID for signing link
│ status           │◄─── pending/signed/declined/expired
│ sent_at          │
│ opened_at        │
│ signed_at        │
│ signature_image  │◄─── Path to signature PNG
│ ip_address       │
│ user_agent       │
│ geolocation      │◄─── JSON: {country, city, lat, lon}
│ device_info      │◄─── JSON: {type, os, browser}
│ created_at       │
└────────┬─────────┘
         │
         │ 1:N
         │
┌────────▼─────────┐
│   audit_logs     │
├──────────────────┤
│ id (PK)          │
│ company_id (FK)  │
│ user_id (FK)     │◄─── NULL for system events
│ document_id (FK) │◄─── NULL for user events
│ signer_id (FK)   │◄─── NULL for doc events
│ event_type       │◄─── login/document_sent/signed...
│ event_category   │◄─── user/document/system/signer
│ ip_address       │
│ user_agent       │
│ metadata         │◄─── JSON with event details
│ timestamp        │
└──────────────────┘
```

### Indexes for Performance

```sql
-- companies
CREATE INDEX idx_companies_active ON companies(is_active);

-- users
CREATE INDEX idx_users_company ON users(company_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- documents
CREATE INDEX idx_documents_company ON documents(company_id);
CREATE INDEX idx_documents_user ON documents(created_by_user_id);
CREATE INDEX idx_documents_status ON documents(status);
CREATE INDEX idx_documents_created ON documents(created_at DESC);

-- signers
CREATE INDEX idx_signers_document ON signers(document_id);
CREATE INDEX idx_signers_token ON signers(unique_token);
CREATE INDEX idx_signers_status ON signers(status);
CREATE INDEX idx_signers_email ON signers(signer_email);

-- audit_logs
CREATE INDEX idx_audit_company ON audit_logs(company_id);
CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_document ON audit_logs(document_id);
CREATE INDEX idx_audit_timestamp ON audit_logs(timestamp DESC);
CREATE INDEX idx_audit_event_type ON audit_logs(event_type);
```

---

## 🔐 Security Architecture

### Authentication Flow

```
1. User Login (POST /api/auth/login)
   ├─ Validate credentials
   ├─ Generate JWT token (30 min expiry)
   ├─ Log login event
   └─ Return token + user info

2. Protected Request
   ├─ Client sends: Authorization: Bearer <token>
   ├─ Backend validates JWT
   ├─ Extract user_id, company_id, role
   ├─ Check permissions
   └─ Process request

3. Token Refresh (POST /api/auth/refresh)
   ├─ Validate current token
   ├─ Generate new token
   └─ Return new token
```

### Data Isolation (Multi-Tenant)

```python
# Every query automatically filters by company_id
# Example:
@router.get("/documents")
def get_documents(
    current_user: User = Depends(get_current_user)
):
    # Automatic company isolation
    documents = db.query(Document).filter(
        Document.company_id == current_user.company_id
    ).all()
    return documents
```

### File Security

```
1. Upload
   ├─ Validate file type
   ├─ Scan for malware (optional: ClamAV)
   ├─ Generate unique filename (UUID)
   ├─ Calculate SHA-256 hash
   └─ Store with company_id prefix

2. Access
   ├─ Check user belongs to company
   ├─ Verify document ownership
   ├─ Generate signed URL (24h expiry)
   └─ Return temporary link

3. Signing Link
   ├─ Generate unique token (UUID)
   ├─ Set expiration (48h default)
   ├─ No authentication required
   └─ One-time use (marked after signing)
```

### Audit Trail Integrity

```
- All audit logs are immutable (no updates/deletes)
- Includes cryptographic hash of previous log entry (blockchain-like)
- Timestamps are UTC with millisecond precision
- IP addresses logged for all actions
- User agent and device fingerprinting
```

---

## 📱 API Architecture

### API Structure

```
/api
├── /auth
│   ├── POST /login
│   ├── POST /logout
│   ├── POST /refresh
│   └── GET /me
│
├── /companies (Super Admin only)
│   ├── GET /
│   ├── POST /
│   ├── GET /{id}
│   ├── PUT /{id}
│   └── DELETE /{id}
│
├── /users
│   ├── GET / (filtered by company)
│   ├── POST /
│   ├── GET /{id}
│   ├── PUT /{id}
│   └── DELETE /{id}
│
├── /documents
│   ├── GET / (filtered by company/user)
│   ├── POST /upload
│   ├── GET /{id}
│   ├── PUT /{id}
│   ├── DELETE /{id}
│   ├── POST /{id}/send
│   ├── GET /{id}/audit-trail
│   └── GET /{id}/download
│
├── /signers
│   ├── POST / (add to document)
│   ├── PUT /{id}
│   ├── DELETE /{id}
│   └── POST /{id}/resend
│
├── /signing
│   ├── GET /link/{token} (public)
│   ├── POST /sign/{token} (public)
│   └── GET /document/{token} (public, view PDF)
│
├── /reports
│   ├── GET /my-activity
│   ├── GET /company-activity (Admin only)
│   ├── GET /document/{id}/audit
│   ├── GET /user/{id}/activity (Admin only)
│   └── GET /system (Super Admin only)
│
└── /notifications
    ├── POST /test-email
    └── POST /test-sms
```

### API Response Format

```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully",
  "timestamp": "2024-10-17T14:30:00Z"
}

// Error Response
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Invalid credentials",
    "details": {}
  },
  "timestamp": "2024-10-17T14:30:00Z"
}
```

---

## 🎨 Frontend Architecture

### Component Structure

```
src/
├── components/
│   ├── Auth/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   └── ProtectedRoute.jsx
│   │
│   ├── Dashboard/
│   │   ├── SuperAdminDashboard.jsx
│   │   ├── CompanyAdminDashboard.jsx
│   │   └── UserDashboard.jsx
│   │
│   ├── Companies/
│   │   ├── CompanyList.jsx
│   │   ├── CompanyForm.jsx
│   │   └── CompanyDetail.jsx
│   │
│   ├── Users/
│   │   ├── UserList.jsx
│   │   ├── UserForm.jsx
│   │   └── UserDetail.jsx
│   │
│   ├── Documents/
│   │   ├── DocumentList.jsx
│   │   ├── DocumentUpload.jsx
│   │   ├── DocumentDetail.jsx
│   │   ├── SignerForm.jsx
│   │   └── AuditTrail.jsx
│   │
│   ├── Signing/
│   │   ├── SigningPage.jsx (public)
│   │   ├── PDFViewer.jsx
│   │   └── SignaturePad.jsx
│   │
│   ├── Reports/
│   │   ├── ActivityReport.jsx
│   │   ├── CompanyReport.jsx
│   │   ├── DocumentAudit.jsx
│   │   └── SystemReport.jsx
│   │
│   └── Common/
│       ├── Navbar.jsx
│       ├── Sidebar.jsx
│       ├── Layout.jsx
│       ├── Loading.jsx
│       └── ErrorBoundary.jsx
│
├── contexts/
│   ├── AuthContext.jsx
│   ├── ThemeContext.jsx
│   └── LanguageContext.jsx
│
├── services/
│   ├── api.js (axios instance)
│   ├── auth.service.js
│   ├── document.service.js
│   └── report.service.js
│
├── i18n/
│   ├── config.js
│   ├── he.json
│   └── en.json
│
└── theme/
    └── index.js (MUI theme)
```

### State Management

```javascript
// Using React Context API
AuthContext:
  - currentUser
  - isAuthenticated
  - login()
  - logout()
  - updateProfile()

ThemeContext:
  - theme (light/dark)
  - direction (ltr/rtl)
  - toggleTheme()

LanguageContext:
  - language (he/en)
  - changeLanguage()
```

---

## 🔄 Document Processing Flow

### Upload & Conversion Pipeline

```
User uploads file (PDF/DOCX/DOC/ODT)
    │
    ▼
Backend receives file
    │
    ├─ Is PDF? ──YES──► Store directly
    │                     │
    └─ NO                 ▼
       │              Calculate SHA-256 hash
       ▼                  │
    Detect file type      ▼
    (DOCX/DOC/ODT)    Save to storage
       │                  │
       ▼                  ▼
    Queue for          Create document record
    conversion            │
       │                  ▼
       ▼              Return document_id
    LibreOffice           │
    headless              ▼
    (in Docker)       User adds signers
       │                  │
       ▼                  ▼
    Convert to PDF    Configure signature fields
       │                  │
       ▼                  ▼
    Calculate hash    Send notification
       │                  │
       ▼                  ▼
    Save PDF          Signer receives link
       │                  │
       ▼                  ▼
    Update record     Opens signing page
       │                  │
       ▼                  ▼
    Notify user       Views PDF + signs
       │                  │
       ▼                  ▼
    Conversion        Signature saved
    complete              │
                          ▼
                      Document marked signed
                          │
                          ▼
                      All parties notified
```

### Signing Flow

```
1. Signer receives link
   └─ Email: "Please sign document X"
   └─ Link: https://signflow.com/sign/{unique_token}

2. Signer opens link
   ├─ Log: link_opened
   ├─ Verify token validity
   ├─ Check expiration
   └─ Load document

3. Signing page displays
   ├─ PDF viewer
   ├─ Signer info form (if not pre-filled)
   ├─ Signature pad
   └─ Terms acceptance

4. Signer completes
   ├─ Draws signature
   ├─ Confirms identity
   └─ Submits

5. Backend processes
   ├─ Save signature image
   ├─ Capture metadata (IP, UA, location, time)
   ├─ Embed signature in PDF
   ├─ Update document status
   ├─ Create audit log entry
   └─ Send confirmation emails

6. Post-signing
   ├─ Signer receives signed copy
   ├─ Document creator notified
   └─ Document marked as signed
```

---

## 📊 Reporting System

### Report Types

#### 1. User Activity Report
```json
{
  "user": {
    "id": 123,
    "name": "John Doe",
    "email": "john@company.com"
  },
  "period": {
    "start": "2024-10-01T00:00:00Z",
    "end": "2024-10-17T23:59:59Z"
  },
  "summary": {
    "documents_created": 15,
    "documents_sent": 12,
    "documents_signed": 10,
    "documents_pending": 2,
    "login_count": 47,
    "last_login": "2024-10-17T14:30:00Z"
  },
  "timeline": [
    {
      "timestamp": "2024-10-17T14:30:00Z",
      "action": "document_created",
      "details": "Created contract.pdf"
    }
  ]
}
```

#### 2. Document Audit Trail
```json
{
  "document": {
    "id": 789,
    "name": "contract.pdf",
    "created_by": "john@company.com",
    "created_at": "2024-10-17T14:30:00Z"
  },
  "events": [
    {
      "timestamp": "2024-10-17T14:30:00Z",
      "event": "document_created",
      "actor": "john@company.com",
      "ip": "1.2.3.4",
      "details": {}
    },
    {
      "timestamp": "2024-10-17T14:33:00Z",
      "event": "document_sent",
      "actor": "john@company.com",
      "recipients": ["client@email.com"]
    },
    {
      "timestamp": "2024-10-17T14:45:00Z",
      "event": "link_opened",
      "actor": "client@email.com",
      "ip": "5.6.7.8",
      "location": "Tel Aviv, Israel"
    },
    {
      "timestamp": "2024-10-17T14:47:50Z",
      "event": "signature_completed",
      "actor": "client@email.com",
      "ip": "5.6.7.8",
      "device": "iPhone 13 Pro, iOS 17",
      "signature_hash": "abc123..."
    }
  ],
  "signatures": [
    {
      "signer": "Jane Client",
      "email": "client@email.com",
      "signed_at": "2024-10-17T14:47:50Z",
      "ip": "5.6.7.8",
      "location": "Tel Aviv, Israel",
      "device": "Mobile",
      "verification": "verified"
    }
  ]
}
```

#### 3. Company Report
```json
{
  "company": {
    "id": 5,
    "name": "ABC Real Estate Ltd.",
    "active_users": 4,
    "total_users": 5
  },
  "period": {
    "start": "2024-10-01",
    "end": "2024-10-31"
  },
  "statistics": {
    "documents": {
      "total": 156,
      "signed": 142,
      "pending": 14,
      "cancelled": 0,
      "success_rate": 91.0
    },
    "signers": {
      "total_invites": 312,
      "completed": 284,
      "declined": 8,
      "expired": 20
    },
    "performance": {
      "avg_time_to_sign": "2.5 hours",
      "fastest_sign": "5 minutes",
      "slowest_sign": "3 days"
    }
  },
  "top_users": [
    {
      "name": "John Doe",
      "email": "john@abc.com",
      "documents_created": 45
    }
  ]
}
```

#### 4. System Report (Super Admin)
```json
{
  "period": {
    "start": "2024-10-01",
    "end": "2024-10-31"
  },
  "companies": {
    "total": 23,
    "active": 20,
    "suspended": 3,
    "new_this_month": 2
  },
  "documents": {
    "total_created": 2345,
    "total_signed": 2100,
    "success_rate": 89.5
  },
  "system_health": {
    "uptime": "99.8%",
    "emails_sent": 4690,
    "emails_failed": 23,
    "sms_sent": 0,
    "storage_used_gb": 2.3,
    "api_calls": 45678
  },
  "revenue": {
    "mrr": "$4600",
    "arr": "$55200"
  }
}
```

### Export Formats

```
PDF Export:
- Professional layout
- Company branding
- Charts and graphs
- Print-ready

Excel Export:
- Multiple sheets (summary + details)
- Pivot tables ready
- Formatted cells
- Filterable columns

CSV Export:
- Raw data
- Easy import to other systems
- No formatting
```

---

## 🌐 Internationalization (i18n)

### Supported Languages
- Hebrew (עברית) - Primary
- English - Secondary

### Implementation

```javascript
// i18n/he.json
{
  "auth": {
    "login": "התחברות",
    "logout": "התנתקות",
    "email": "דוא״ל",
    "password": "סיסמה"
  },
  "documents": {
    "upload": "העלאת מסמך",
    "send": "שליחה לחתימה",
    "status": "סטטוס"
  }
}

// i18n/en.json
{
  "auth": {
    "login": "Login",
    "logout": "Logout",
    "email": "Email",
    "password": "Password"
  },
  "documents": {
    "upload": "Upload Document",
    "send": "Send for Signing",
    "status": "Status"
  }
}
```

### RTL Support

```javascript
// Material-UI theme
const theme = createTheme({
  direction: language === 'he' ? 'rtl' : 'ltr',
  typography: {
    fontFamily: language === 'he' 
      ? 'Rubik, Arial, sans-serif'  // Hebrew font
      : 'Roboto, Arial, sans-serif'  // English font
  }
});
```

---

## 🔔 Notification System

### Channels

#### Email (SendGrid)
```python
# Template: Document Ready for Signing
To: signer@email.com
Subject: [he] נא לחתום על מסמך | [en] Please sign document

Body:
שלום {signer_name},

{sender_name} שלח/ה אליך מסמך לחתימה: {document_name}

לחץ על הקישור כדי לצפות ולחתום:
{signing_link}

הקישור תקף ל-48 שעות.

---

Hello {signer_name},

{sender_name} sent you a document to sign: {document_name}

Click the link to view and sign:
{signing_link}

Link expires in 48 hours.
```

#### SMS (Twilio) - Future
```
[SignFlow] Document ready for signing.
Click: https://short.link/abc123
Expires in 48h
```

#### WhatsApp (Twilio) - MVP Ready
```
*SignFlow - חתימת מסמך*

שלום {name},
{sender} שלח/ה אליך מסמך לחתימה.

📄 {document_name}

👉 לחתימה: {link}

⏰ תוקף: 48 שעות
```

### Notification Events

```
Document Lifecycle:
├─ document_sent → Email to signer(s)
├─ link_opened → Email to sender (optional)
├─ signature_completed → Email to all parties
├─ reminder (24h) → Email to pending signers
└─ expiration_warning → Email 6h before expiry

User Events:
├─ user_created → Welcome email
├─ password_reset → Reset link email
└─ account_activated → Activation email

System Events:
├─ subscription_expiring → Email to company admin
├─ storage_limit_reached → Email to company admin
└─ unusual_activity → Email to user + admin
```

---

## 🐳 Docker Architecture

### Services

```yaml
services:
  # Frontend (React + Nginx)
  frontend:
    - Port: 3000
    - Serves: Static React app
    - Reverse proxy to backend
    
  # Backend (FastAPI)
  backend:
    - Port: 8000
    - Dependencies: PostgreSQL, LibreOffice
    - Volumes: /uploads
    
  # Database (PostgreSQL)
  db:
    - Port: 5432
    - Persistent volume
    - Auto-migrations on startup
    
  # Nginx (Reverse Proxy)
  nginx:
    - Port: 80, 443
    - Routes: /api → backend, / → frontend
    - SSL termination
```

### Volume Mappings

```
./backend/uploads:/app/uploads          # Document storage
./postgres-data:/var/lib/postgresql/data # Database persistence
```

---

## 📈 Scalability Considerations

### Horizontal Scaling
- Stateless backend (JWT tokens)
- Shared PostgreSQL (can be replicated)
- Shared file storage (S3 recommended)
- Load balancer (Nginx/HAProxy)

### Performance Optimizations
- Database indexes on all foreign keys
- Redis cache for frequent queries (future)
- CDN for static assets (future)
- Background jobs for PDF conversion (Celery - future)
- Connection pooling (SQLAlchemy)

### Monitoring (Future)
- Application logs (structured JSON)
- Error tracking (Sentry)
- Performance monitoring (New Relic / DataDog)
- Uptime monitoring (UptimeRobot)

---

## 🔒 Compliance & Legal

### Data Retention
- Documents: 7 years (Israel real estate law)
- Audit logs: 7 years (immutable)
- User data: Until account deletion + 30 days

### Privacy (GDPR/Israeli Privacy Law)
- User consent for data processing
- Right to access personal data
- Right to deletion (after retention period)
- Data export capability
- Encrypted data at rest and in transit

### Digital Signature Validity
- Timestamp with UTC
- IP address and geolocation
- Device fingerprinting
- Hash of original document
- Audit trail integrity (blockchain-like)

---

## 🚀 Deployment Phases

### Phase 1: MVP (Week 1)
- ✅ Core signing functionality
- ✅ Multi-tenant architecture
- ✅ Basic reporting
- ✅ Email notifications
- ✅ Hebrew + English

### Phase 2: Enhancement (Weeks 2-4)
- SMS notifications
- WhatsApp API integration
- Advanced reports with charts
- Document templates
- Sequential signing (workflow)

### Phase 3: Scale (Months 2-3)
- Property management module
- Client CRM
- Property catalog
- Mobile app (React Native)
- API for third-party integrations

---

**Document Version:** 1.0  
**Last Updated:** 2024-10-17  
**Author:** SignFlow Development Team

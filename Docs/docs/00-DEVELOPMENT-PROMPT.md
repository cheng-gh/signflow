# SignFlow - Development Prompt (For Future Sessions)

## 🎯 Project Summary

**SignFlow** is a multi-tenant digital signature platform for real estate brokerage offices in Israel.

### Key Features
- Digital document signing with full audit trail
- Multi-tenant architecture (company-based isolation)
- Role-based access: Super Admin, Company Admin, User
- Multi-format support: PDF, Word (.docx, .doc), OpenOffice (.odt)
- Automatic Word/ODT → PDF conversion
- Email, SMS, WhatsApp notifications
- Comprehensive audit logging and reporting
- Hebrew + English interface (RTL support)

---

## 🏗️ Technical Stack

### Backend
- **Framework:** FastAPI (Python)
- **Database:** PostgreSQL
- **ORM:** SQLAlchemy
- **Authentication:** JWT
- **File Conversion:** LibreOffice headless
- **Notifications:** SendGrid (email), Twilio (SMS/WhatsApp)

### Frontend
- **Framework:** React 18 + Vite
- **UI Library:** Material-UI v5
- **State:** Context API + Hooks
- **i18n:** react-i18next (Hebrew RTL + English)
- **Signature:** react-signature-canvas
- **PDF:** react-pdf

### Infrastructure
- **Containers:** Docker + Docker Compose
- **Reverse Proxy:** Nginx
- **File Storage:** Local (MVP) → S3 (future)

---

## 📁 Project Structure

```
signflow/
├── docker-compose.yml
├── .env
├── README.md
│
├── backend/          # FastAPI
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models/
│   │   │   ├── user.py
│   │   │   ├── company.py
│   │   │   ├── document.py
│   │   │   ├── signer.py
│   │   │   └── audit_log.py
│   │   ├── schemas/
│   │   ├── api/
│   │   │   ├── auth.py
│   │   │   ├── companies.py
│   │   │   ├── users.py
│   │   │   ├── documents.py
│   │   │   ├── signing.py
│   │   │   └── reports.py
│   │   └── core/
│   │       ├── security.py
│   │       ├── notifications.py
│   │       └── converter.py
│   └── alembic/
│
├── frontend/         # React
│   └── src/
│       ├── components/
│       │   ├── Auth/
│       │   ├── Dashboard/
│       │   ├── Companies/
│       │   ├── Users/
│       │   ├── Documents/
│       │   ├── Signing/
│       │   └── Reports/
│       ├── contexts/
│       ├── services/
│       ├── i18n/
│       └── theme/
│
└── nginx/            # Reverse Proxy
```

---

## 🗄️ Database Schema

### Main Tables

1. **companies**
   - id, company_name, contact_email, is_active
   - subscription_expires_at, max_users, storage_limit_gb

2. **users**
   - id, company_id (FK), email, password_hash
   - full_name, phone, role (super_admin/company_admin/user)
   - language (he/en), is_active

3. **documents**
   - id, company_id (FK), created_by_user_id (FK)
   - document_name, original_filename, pdf_filename
   - file_type (pdf/docx/doc/odt), file_hash (SHA-256)
   - status (draft/sent/partially_signed/fully_signed/cancelled)

4. **signers**
   - id, document_id (FK), signer_name, signer_email
   - unique_token (UUID), signing_order
   - status (pending/signed/declined/expired)
   - signature_image_path, ip_address, signed_at

5. **audit_logs**
   - id, company_id (FK), user_id (FK), document_id (FK)
   - event_type, event_category, timestamp
   - ip_address, metadata (JSON)

---

## 🔐 Authentication & Authorization

### JWT Authentication
- Access token: 30 min expiry
- Bearer token in Authorization header
- Role-based access control

### Roles
- **Super Admin:** Manages all companies, system-wide access
- **Company Admin:** Manages users within company, views all company documents
- **User:** Creates/manages own documents

### Multi-Tenant Isolation
- Every query filters by `company_id`
- Super admins have company_id = NULL
- Foreign key constraints enforce data isolation

---

## 📄 Document Flow

### Upload & Conversion
```
User uploads file (PDF/DOCX/DOC/ODT)
    ↓
Detect file type
    ↓
If not PDF → Convert using LibreOffice headless
    ↓
Calculate SHA-256 hash
    ↓
Save original + PDF
    ↓
Create document record
    ↓
User adds signers
    ↓
Send notification (Email/SMS/WhatsApp)
    ↓
Signer receives unique link
    ↓
Signer opens link → views PDF → signs
    ↓
Capture metadata (IP, timestamp, device, location)
    ↓
Embed signature in PDF
    ↓
All parties notified
```

---

## 📊 Reporting System

### Report Types

1. **User Activity Report**
   - Documents created/sent/signed
   - Login history
   - Timeline of actions
   - Export: PDF, Excel, CSV

2. **Document Audit Trail**
   - Complete event timeline
   - All signers' details
   - IP addresses, timestamps, devices
   - Export: PDF (for legal use)

3. **Company Report**
   - Statistics: documents, success rate
   - Top users
   - Performance metrics (avg time to sign)
   - Export: PDF, Excel

4. **System Report** (Super Admin)
   - All companies statistics
   - System health metrics
   - Storage usage, API calls
   - Export: PDF, Excel

---

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `POST /api/auth/refresh`

### Companies (Super Admin)
- `GET /api/companies`
- `POST /api/companies`
- `GET /api/companies/{id}`
- `PUT /api/companies/{id}`
- `DELETE /api/companies/{id}`

### Users
- `GET /api/users`
- `POST /api/users`
- `GET /api/users/{id}`
- `PUT /api/users/{id}`
- `DELETE /api/users/{id}`

### Documents
- `GET /api/documents`
- `POST /api/documents/upload`
- `GET /api/documents/{id}`
- `POST /api/documents/{id}/signers`
- `POST /api/documents/{id}/send`
- `GET /api/documents/{id}/download`
- `GET /api/documents/{id}/audit-trail`

### Signing (Public - No Auth)
- `GET /api/signing/{token}`
- `GET /api/signing/{token}/document`
- `POST /api/signing/{token}/sign`
- `POST /api/signing/{token}/decline`

### Reports
- `GET /api/reports/my-activity`
- `GET /api/reports/company-activity`
- `GET /api/reports/system`

---

## 🎨 Frontend Components

### Key Components

1. **Layout**
   - AppLayout, Navbar, Sidebar
   - Responsive with RTL support

2. **Auth**
   - Login, Register, ProtectedRoute

3. **Dashboards**
   - SuperAdminDashboard
   - CompanyAdminDashboard
   - UserDashboard

4. **Companies** (Super Admin)
   - CompanyList, CompanyForm, CompanyDetail

5. **Users** (Company Admin)
   - UserList, UserForm, UserDetail

6. **Documents**
   - DocumentList, DocumentUpload
   - DocumentDetail, SignerForm
   - AuditTrail

7. **Signing** (Public)
   - SigningPage, PDFViewer, SignaturePad

8. **Reports**
   - ActivityReport, CompanyReport
   - DocumentAudit, SystemReport

---

## 🌍 Internationalization

### Languages
- Hebrew (עברית) - Primary, RTL
- English - Secondary

### Implementation
```javascript
// i18n/he.json
{
  "auth": { "login": "התחברות", ... },
  "documents": { "upload": "העלאת מסמך", ... }
}

// Usage
const { t } = useTranslation();
<Button>{t('auth.login')}</Button>
```

---

## 🐳 Docker Setup

### Services
1. **nginx** - Port 80 (reverse proxy)
2. **frontend** - Port 3000 (React)
3. **backend** - Port 8000 (FastAPI)
4. **db** - Port 5432 (PostgreSQL)

### Quick Start
```bash
# Copy environment
cp .env.example .env
nano .env

# Start containers
docker-compose up --build

# Access
# Frontend: http://localhost:3000
# Backend: http://localhost:8000
# API Docs: http://localhost:8000/docs

# Login
# Email: admin@ocg.co.il
# Password: Aa12335!
```

---

## 🔧 Environment Variables

```bash
# Database
POSTGRES_USER=signflow
POSTGRES_PASSWORD=secure_password
POSTGRES_DB=signflow

# JWT
SECRET_KEY=your_32_char_secret_key
ACCESS_TOKEN_EXPIRE_MINUTES=30

# SendGrid
SENDGRID_API_KEY=SG.xxxxx
FROM_EMAIL=noreply@signflow.com

# Twilio (optional)
TWILIO_ACCOUNT_SID=ACxxxxx
TWILIO_AUTH_TOKEN=xxxxx
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886

# URLs
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:8000

# Super Admin
SUPER_ADMIN_EMAIL=admin@ocg.co.il
SUPER_ADMIN_PASSWORD=Aa12335!
```

---

## 📝 MVP Requirements (Week 1)

### Must Have
✅ Authentication (JWT)
✅ Multi-tenant (company-based)
✅ Role-based access (3 roles)
✅ Document upload (PDF, Word, ODT)
✅ Word/ODT → PDF conversion
✅ Add signers to document
✅ Send email notification
✅ Public signing page (no auth)
✅ Signature pad
✅ Full audit trail (IP, timestamp, device)
✅ Basic dashboards (3 types)
✅ Document list/detail views
✅ Hebrew + English (RTL)
✅ Responsive design
✅ Docker deployment

### Nice to Have (Phase 2)
- SMS notifications (Twilio)
- WhatsApp notifications (Twilio)
- Sequential signing (signer 1 → signer 2)
- Document templates
- Advanced reports with charts
- Email reminders
- Dark mode

### Future (Phase 3)
- Property management
- Client CRM
- Property catalog
- Mobile app (React Native)
- S3 storage
- API for third-party integrations

---

## 🎯 Design Principles

### Security
- All passwords hashed (bcrypt)
- JWT with 30min expiry
- Multi-tenant data isolation
- File integrity (SHA-256 hash)
- Audit logs are immutable
- Rate limiting on API

### Performance
- Database indexes on FKs
- Efficient queries (no N+1)
- File storage optimized
- Lazy loading components

### UX
- Mobile-first responsive
- Fast load times (<3s)
- Clear visual hierarchy
- Helpful error messages
- Progress indicators

### Code Quality
- Type hints (Python)
- PropTypes (React)
- Consistent naming
- Comments for complex logic
- DRY principle

---

## 🚀 Next Steps (When Starting Development)

1. **Initial Setup**
   ```bash
   mkdir signflow && cd signflow
   # Create directory structure
   # Initialize git
   ```

2. **Backend First**
   - Setup FastAPI project
   - Define models (SQLAlchemy)
   - Create database migrations (Alembic)
   - Implement authentication
   - Build APIs (companies, users, documents)

3. **Frontend**
   - Setup React + Vite
   - Configure Material-UI theme
   - Implement i18n (Hebrew RTL)
   - Create layouts and routing
   - Build core components

4. **Integration**
   - Connect frontend to backend
   - Test authentication flow
   - Test document upload/signing
   - Test multi-tenant isolation

5. **Docker**
   - Write Dockerfiles
   - Create docker-compose.yml
   - Test full stack in containers

6. **Testing**
   - Manual testing of all flows
   - Fix bugs
   - Polish UI/UX

---

## 💡 Important Notes

### File Conversion
- LibreOffice must be in Docker image
- Headless mode: `libreoffice --headless --convert-to pdf file.docx`
- Save both original and PDF

### Audit Trail
- Log EVERYTHING (immutable)
- Include: IP, user agent, timestamp, geolocation
- SHA-256 hash for document integrity
- Blockchain-like (previous log hash)

### Multi-Tenant
- ALWAYS filter by company_id
- Super admin has company_id = NULL
- Enforce in database and application layer

### RTL Support
- Material-UI has built-in RTL
- Set `direction: 'rtl'` in theme
- Use logical properties (start/end vs left/right)
- Test thoroughly in Hebrew

### Notifications
- SendGrid for email (100/day free)
- Twilio for SMS/WhatsApp (sandbox free for dev)
- Template-based emails
- Include signing link with UUID token

---

## 📚 Reference Documents

All detailed specifications are in:
- `01-ARCHITECTURE.md` - System architecture
- `02-DATABASE-DESIGN.md` - Database schema
- `03-API-SPECIFICATION.md` - API endpoints
- `04-FRONTEND-DESIGN.md` - UI components
- `05-DEPLOYMENT-DOCKER.md` - Deployment guide

---

## 🎯 Key Success Criteria

### Functionality
- ✅ User can upload and send documents
- ✅ Signer can sign without account
- ✅ Full audit trail captured
- ✅ Multi-company isolation works
- ✅ Hebrew + English work perfectly

### Performance
- ✅ Page load < 3 seconds
- ✅ File upload < 10 seconds
- ✅ Email sent < 5 seconds

### Security
- ✅ No SQL injection possible
- ✅ No XSS possible
- ✅ Data isolation between companies
- ✅ Audit trail is immutable

### UX
- ✅ Intuitive navigation
- ✅ Clear error messages
- ✅ Works on mobile
- ✅ RTL layout correct

---

**Ready to Code!** 🚀

This document contains everything needed to start development.
When resuming work, simply provide this prompt along with specific tasks.

**Example:**
"Using the SignFlow project specifications, please create the FastAPI backend models for users and companies."

---

**Document Version:** 1.0  
**Last Updated:** 2024-10-17  
**Project:** SignFlow MVP

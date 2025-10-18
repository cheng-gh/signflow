# SignFlow - Complete Documentation

> **Multi-Tenant Digital Signature Platform for Real Estate**

---

## 📚 Documentation Index

This folder contains complete technical documentation for the SignFlow project.

### Core Documents

1. **[00-DEVELOPMENT-PROMPT.md](00-DEVELOPMENT-PROMPT.md)** ⭐ **START HERE**
   - Quick project summary
   - All key information in one place
   - Perfect for resuming development in new sessions
   - Copy-paste this for future Claude sessions

2. **[01-ARCHITECTURE.md](01-ARCHITECTURE.md)**
   - System architecture overview
   - High-level design
   - User roles & permissions
   - Technology stack decisions
   - Deployment phases

3. **[02-DATABASE-DESIGN.md](02-DATABASE-DESIGN.md)**
   - Complete database schema
   - All tables with fields
   - Indexes and constraints
   - Sample data
   - Views and triggers
   - Migration strategy

4. **[03-API-SPECIFICATION.md](03-API-SPECIFICATION.md)**
   - All REST API endpoints
   - Request/response formats
   - Authentication flow
   - Error handling
   - Rate limiting
   - Webhooks (future)

5. **[04-FRONTEND-DESIGN.md](04-FRONTEND-DESIGN.md)**
   - React component architecture
   - Material-UI design system
   - Component specifications
   - Internationalization (i18n)
   - Responsive design
   - Code examples

6. **[05-DEPLOYMENT-DOCKER.md](05-DEPLOYMENT-DOCKER.md)**
   - Docker architecture
   - docker-compose.yml configuration
   - All Dockerfiles
   - Nginx configuration
   - Environment variables
   - Deployment instructions
   - Maintenance commands

---

## 🎯 Project Overview

**SignFlow** is a professional digital signature platform designed specifically for real estate brokerage offices in Israel.

### Key Features
✅ Multi-tenant architecture (company-based isolation)  
✅ Three user roles: Super Admin, Company Admin, User  
✅ Document upload: PDF, Word (.docx, .doc), OpenOffice (.odt)  
✅ Automatic Word/ODT → PDF conversion  
✅ Digital signature with full audit trail  
✅ Email, SMS, WhatsApp notifications  
✅ Comprehensive reporting system  
✅ Hebrew + English interface (RTL support)  
✅ Mobile responsive  
✅ Docker deployment  

---

## 🏗️ Technology Stack

### Backend
- FastAPI (Python)
- PostgreSQL
- SQLAlchemy ORM
- JWT Authentication
- LibreOffice (document conversion)
- SendGrid (email)
- Twilio (SMS/WhatsApp)

### Frontend
- React 18 + Vite
- Material-UI v5
- React Context API
- react-i18next (i18n)
- react-signature-canvas
- react-pdf

### Infrastructure
- Docker + Docker Compose
- Nginx (reverse proxy)
- PostgreSQL 15

---

## 🚀 Quick Start

### For Development

```bash
# 1. Clone/download project
cd signflow

# 2. Copy environment file
cp .env.example .env

# 3. Edit .env with your values
nano .env

# 4. Start Docker containers
docker-compose up --build

# 5. Access application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs

# 6. Default login
# Email: admin@ocg.co.il
# Password: Aa12335!
```

### For Future Claude Sessions

When starting a new chat with Claude:

1. Upload `00-DEVELOPMENT-PROMPT.md`
2. Say: "Using the SignFlow specifications, please [your task here]"

Example:
> "Using the SignFlow specifications, please create the User model with all fields and relationships."

---

## 📊 Database Schema Summary

```
companies (1) ──────< (N) users
    │                      │
    │                      │ created_by
    │                      │
    └──────< (N) documents <──────┘
                 │
                 │
                 └──────< (N) signers
                              │
                              │
                         audit_logs
```

### Main Tables
- `companies` - Real estate offices
- `users` - System users (3 roles)
- `documents` - Uploaded files + metadata
- `signers` - People who need to sign
- `audit_logs` - Immutable event log

---

## 🔐 Security Features

- JWT authentication (30min expiry)
- Password hashing (bcrypt)
- Multi-tenant data isolation
- File integrity (SHA-256 hashing)
- Immutable audit trail
- Rate limiting
- HTTPS/SSL (production)
- Security headers

---

## 📱 User Roles

### Super Admin
- Manages all companies
- System-wide reports
- Full access to everything

### Company Admin
- Manages company users
- Views all company documents
- Company-level reports

### User (Agent/Broker)
- Creates and sends documents
- Manages own documents
- Basic reports

---

## 📄 Document Flow

```
Upload → Convert (if needed) → Add Signers → Send
           ↓
      Calculate Hash
           ↓
    Save Original + PDF
           ↓
      Create Record
           ↓
   Send Notification
           ↓
    Signer Receives Link
           ↓
     Opens & Views PDF
           ↓
       Signs Document
           ↓
    Capture Audit Data
           ↓
   All Parties Notified
```

---

## 🌐 Internationalization

- **Hebrew (עברית)** - Primary language, RTL layout
- **English** - Secondary language

Fully bilingual interface with automatic direction switching.

---

## 📊 Reporting System

### Available Reports

1. **User Activity**
   - Documents created/sent/signed
   - Timeline of actions
   - Export: PDF, Excel, CSV

2. **Document Audit Trail**
   - Complete event history
   - Signer details (IP, device, timestamp)
   - Export: PDF (legal proof)

3. **Company Performance**
   - Statistics and metrics
   - Top users
   - Success rates
   - Export: PDF, Excel

4. **System Report** (Super Admin)
   - All companies overview
   - System health
   - Storage usage

---

## 🎨 Design System

### Colors
- **Primary:** Blue (#1976d2) - Professional
- **Secondary:** Green (#2e7d32) - Success/Signed
- **Error:** Red (#d32f2f)
- **Warning:** Orange (#f57c00)

### Typography
- **Hebrew:** Rubik font
- **English:** Roboto font

### Layout
- Mobile-first responsive
- RTL support for Hebrew
- Material-UI components

---

## 🔄 Development Phases

### Phase 1 - MVP (Week 1) ✅
Core signing functionality with basic features

### Phase 2 - Enhancement (Weeks 2-4)
SMS/WhatsApp, templates, advanced reports

### Phase 3 - Scale (Months 2-3)
Property management, CRM, mobile app

---

## 📞 Support & Contact

For questions about implementation, refer to:
- Technical details → Individual documentation files
- Quick reference → `00-DEVELOPMENT-PROMPT.md`
- API reference → `03-API-SPECIFICATION.md`

---

## 📝 Notes

### Super Admin Credentials
- Email: `admin@ocg.co.il`
- Password: `Aa12335!`
- These are set in `.env` file

### Important Paths
- Backend: `./backend/app/`
- Frontend: `./frontend/src/`
- Uploads: `./backend/uploads/`
- Database: `postgres_data` volume

### Key Ports
- 80: Nginx
- 3000: Frontend (dev)
- 8000: Backend API
- 5432: PostgreSQL

---

## ✅ MVP Checklist

- [ ] Database setup
- [ ] Authentication (JWT)
- [ ] Multi-tenant isolation
- [ ] Document upload
- [ ] Word/ODT conversion
- [ ] Signing flow
- [ ] Email notifications
- [ ] Audit logging
- [ ] Basic dashboards
- [ ] Hebrew + English
- [ ] Docker deployment

---

**Project Status:** Design Complete ✅ | Ready for Development 🚀

**Next Step:** Start coding! Use `00-DEVELOPMENT-PROMPT.md` to begin.

---

*Last Updated: 2024-10-17*  
*Version: 1.0*  
*Project: SignFlow MVP*

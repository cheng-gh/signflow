# SignFlow - Digital Signature Platform

> **Multi-Tenant Digital Signature Platform for Real Estate Brokerage Offices**

[![FastAPI](https://img.shields.io/badge/FastAPI-0.104+-00A67E?style=flat&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18.2+-61DAFB?style=flat&logo=react)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-4169E1?style=flat&logo=postgresql)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat&logo=docker)](https://www.docker.com/)

---

## 🎯 Overview

SignFlow is a professional digital signature platform designed specifically for real estate brokerage offices in Israel. It provides a complete solution for managing documents, collecting digital signatures, and maintaining comprehensive audit trails.

### Key Features

✅ **Multi-Tenant Architecture** - Company-based isolation with secure data separation  
✅ **Role-Based Access Control** - Super Admin, Company Admin, and User roles  
✅ **Document Management** - Upload PDF, Word (.docx, .doc), and OpenOffice (.odt) files  
✅ **Automatic Conversion** - Word and OpenOffice files automatically converted to PDF  
✅ **Digital Signatures** - Secure signature collection with full device fingerprinting  
✅ **Audit Trail** - Immutable log of all actions with IP, timestamp, and device info  
✅ **Notifications** - Email, SMS, and WhatsApp support  
✅ **Multilingual** - Full Hebrew (RTL) and English support  
✅ **Reporting** - Comprehensive activity and compliance reports  
✅ **Docker Ready** - Complete containerized deployment  

---

## 🚀 Quick Start

### Prerequisites

- Docker Desktop installed ([Download](https://www.docker.com/products/docker-desktop/))
- Git installed ([Download](https://git-scm.com/))
- 8GB RAM minimum
- 10GB free disk space

### Installation

```bash
# 1. Clone the repository (or extract ZIP)
git clone <your-repo-url>
cd signflow

# 2. Copy environment file
cp .env.example .env

# 3. Edit .env with your settings
# Windows: notepad .env
# Mac/Linux: nano .env

# 4. Start Docker containers
docker-compose up --build

# 5. Wait for services to start (~2-3 minutes)

# 6. Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

### Default Login Credentials

```
Email: admin@ocg.co.il
Password: Aa12335!
```

**⚠️ Change these credentials immediately after first login!**

---

## 📁 Project Structure

```
signflow/
├── backend/              # FastAPI backend
│   ├── app/
│   │   ├── api/         # API endpoints
│   │   ├── core/        # Security, dependencies
│   │   ├── models/      # Database models
│   │   └── schemas/     # Pydantic schemas
│   ├── alembic/         # Database migrations
│   └── scripts/         # Utility scripts
│
├── frontend/            # React frontend
│   └── src/
│       ├── components/  # React components
│       ├── contexts/    # React contexts
│       ├── services/    # API services
│       ├── i18n/        # Translations
│       └── theme/       # Material-UI theme
│
├── nginx/              # Reverse proxy config
├── docs/               # Complete documentation
└── docker-compose.yml  # Docker services
```

---

## 🏗️ Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **PostgreSQL** - Relational database
- **SQLAlchemy** - ORM
- **Alembic** - Database migrations
- **JWT** - Authentication
- **SendGrid** - Email notifications
- **Twilio** - SMS/WhatsApp notifications
- **LibreOffice** - Document conversion

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool
- **Material-UI v5** - Component library
- **React Router v6** - Routing
- **Axios** - HTTP client
- **react-i18next** - Internationalization
- **react-signature-canvas** - Signature capture
- **react-pdf** - PDF viewing

### Infrastructure
- **Docker** - Containerization
- **Nginx** - Reverse proxy
- **PostgreSQL 15** - Database

---

## 📚 Documentation

### 📖 Getting Started
- **[START-HERE.md](START-HERE.md)** - Quick start guide (Hebrew)
- **[guides/QUICK_START.md](guides/QUICK_START.md)** - Quick start guide (English)
- **[guides/STARTUP_INSTRUCTIONS.md](guides/STARTUP_INSTRUCTIONS.md)** - Detailed startup instructions

### 🔧 Technical Documentation
- **[docs/00-DEVELOPMENT-PROMPT.md](docs/00-DEVELOPMENT-PROMPT.md)** - Quick reference for developers
- **[docs/01-ARCHITECTURE.md](docs/01-ARCHITECTURE.md)** - System architecture overview
- **[docs/02-DATABASE-DESIGN.md](docs/02-DATABASE-DESIGN.md)** - Database schema and design
- **[docs/03-API-SPECIFICATION.md](docs/03-API-SPECIFICATION.md)** - Complete API reference
- **[docs/04-FRONTEND-DESIGN.md](docs/04-FRONTEND-DESIGN.md)** - Frontend components and design
- **[docs/05-DEPLOYMENT-DOCKER.md](docs/05-DEPLOYMENT-DOCKER.md)** - Deployment guide

### 🤖 Claude Code Resources
- **[claude/CLAUDE_CODE_BUILD.md](claude/CLAUDE_CODE_BUILD.md)** - Complete build instructions for Claude Code
- **[claude/CLAUDE_CODE_COMMANDS.md](claude/CLAUDE_CODE_COMMANDS.md)** - Ready-to-use Claude Code commands

### 📋 Reference
- **[reference/COMPONENT_ROUTE_REFERENCE.md](reference/COMPONENT_ROUTE_REFERENCE.md)** - Component and route reference

### 📦 Release Notes
- **[releases/v1.1.0/](releases/v1.1.0/)** - Current version (v1.1.0)
- **[releases/v1.0.0/](releases/v1.0.0/)** - Initial release (v1.0.0)

### 📝 Implementation Reports
- **[implementation/](implementation/)** - Implementation completion reports
- **[implementation/phases/](implementation/phases/)** - Phase-by-phase completion
- **[implementation/ui/](implementation/ui/)** - UI implementation status
- **[implementation/features/](implementation/features/)** - Feature implementation details

---

## 🔧 Development

### Using Claude Code (Recommended)

If you have Claude Code installed:

```bash
# Build complete project
claude-code "Read CLAUDE_CODE_BUILD.md and build the entire SignFlow project"

# Add a feature
claude-code "Implement document upload with Word to PDF conversion in SignFlow backend"

# See CLAUDE_CODE_COMMANDS.md for more examples
```

### Manual Development

```bash
# Backend development
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload

# Frontend development
cd frontend
npm install
npm run dev

# Database migrations
cd backend
alembic revision --autogenerate -m "description"
alembic upgrade head
```

---

## 🗄️ Database

### Access Database

```bash
docker-compose exec db psql -U signflow signflow
```

### Backup Database

```bash
docker-compose exec db pg_dump -U signflow signflow > backup.sql
```

### Restore Database

```bash
docker-compose exec -T db psql -U signflow signflow < backup.sql
```

---

## 🔐 Security Features

- **JWT Authentication** - Secure token-based auth with 30-minute expiry
- **Password Hashing** - bcrypt with salt
- **Multi-Tenant Isolation** - Complete data separation between companies
- **File Integrity** - SHA-256 hashing of all documents
- **Audit Logging** - Immutable logs with blockchain-like integrity
- **Rate Limiting** - Protection against brute force attacks
- **HTTPS/SSL** - Encrypted connections (production)

---

## 🌍 Internationalization

Full support for:
- **Hebrew (עברית)** - Primary language with RTL layout
- **English** - Secondary language

Language switch available in user interface.

---

## 📊 Database Schema

### Main Tables

- **companies** - Real estate brokerage offices
- **users** - System users (3 role types)
- **documents** - Uploaded documents with metadata
- **signers** - People who need to sign documents
- **audit_logs** - Immutable audit trail

See [02-DATABASE-DESIGN.md](docs/02-DATABASE-DESIGN.md) for complete schema.

---

## 🎯 User Roles

### Super Admin
- Manages all companies
- Full system access
- System-wide reports

### Company Admin  
- Manages company users
- Views all company documents
- Company reports

### User (Agent/Broker)
- Creates documents
- Sends for signature
- Manages own documents

---

## 🔄 Document Flow

```
Upload → Convert (if needed) → Add Signers → Send Email
    ↓
Calculate Hash → Save Files → Create Record
    ↓
Signer Receives Link → Opens & Signs → Capture Audit Data
    ↓
All Parties Notified → Document Complete
```

---

## 📧 Environment Variables

Key configuration in `.env`:

```bash
# Database
DATABASE_URL=postgresql://signflow:password@db:5432/signflow

# Security
SECRET_KEY=your-secret-key-min-32-chars

# Email (SendGrid)
SENDGRID_API_KEY=SG.xxxxx
FROM_EMAIL=noreply@yourdomain.com

# SMS/WhatsApp (Twilio - Optional)
TWILIO_ACCOUNT_SID=ACxxxxx
TWILIO_AUTH_TOKEN=xxxxx

# Super Admin
SUPER_ADMIN_EMAIL=admin@ocg.co.il
SUPER_ADMIN_PASSWORD=Aa12335!
```

See `.env.example` for all options.

---

## 🧪 Testing

```bash
# Backend tests
docker-compose exec backend pytest

# Frontend tests (when implemented)
cd frontend
npm test
```

---

## 🚀 Deployment

### Development
```bash
docker-compose up --build
```

### Production
```bash
docker-compose -f docker-compose.prod.yml up -d --build
```

See [05-DEPLOYMENT-DOCKER.md](docs/05-DEPLOYMENT-DOCKER.md) for complete deployment guide.

---

## 📝 License

[Choose your license - MIT recommended]

---

## 🤝 Contributing

Contributions welcome! Please read our contributing guidelines.

---

## 📞 Support

For issues and questions:
- Check documentation in `/docs`
- Review API docs at http://localhost:8000/docs
- See examples in CLAUDE_CODE_COMMANDS.md

---

## 🗺️ Roadmap

### Phase 1 - MVP ✅
- Core signing functionality
- Multi-tenant architecture
- Basic reporting

### Phase 2 - Enhancement (Planned)
- SMS/WhatsApp notifications
- Advanced reports with charts
- Document templates
- Sequential signing workflow

### Phase 3 - Scale (Future)
- Property management module
- Client CRM
- Property catalog
- Mobile app (React Native)
- Third-party integrations

---

## 🙏 Acknowledgments

Built with:
- FastAPI by Sebastián Ramírez
- React by Meta
- Material-UI by MUI
- And many other amazing open-source projects

---

**Made with ❤️ for the Real Estate Industry**

*Version 1.1.0*

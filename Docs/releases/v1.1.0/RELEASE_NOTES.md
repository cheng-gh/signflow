# SignFlow v1.1.0 Release Notes

**Release Date:** October 21, 2025
**Version:** 1.1.0
**Previous Version:** 1.0.0

---

## Overview

This is a maintenance release of SignFlow that updates the project version and ensures all documentation is current and consistent.

---

## What's Changed

### Version Updates
- Updated all package.json files to version 1.1.0
- Updated backend API version to 1.1.0
- Updated documentation to reflect current version
- Synchronized version numbers across all project files

### Documentation
- Updated VERSION.md with v1.1.0 release information
- Updated CHANGELOG.md with new version entry
- Updated START-HERE.md with current version and date
- Maintained consistency across all documentation files

### Technical Files Updated
- `/package.json` - Root package version
- `/frontend/package.json` - Frontend package version
- `/backend/app/main.py` - FastAPI version and root endpoint
- `/Docs/backend/app/main.py` - Documentation reference version
- `/VERSION.md` - Version history
- `/CHANGELOG.md` - Change log
- `/Docs/START-HERE.md` - Quick start guide

---

## System Requirements

### Minimum Requirements
- **Docker Desktop** - Latest version
- **RAM:** 8GB minimum
- **Disk Space:** 10GB free
- **OS:** Windows 10/11, macOS 10.15+, or Linux

### Recommended
- **RAM:** 16GB
- **Disk Space:** 20GB free
- **CPU:** 4+ cores

---

## Installation

### New Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd signflow

# Copy environment file
cp .env.example .env

# Edit .env with your settings
nano .env

# Start with Docker
docker-compose up --build

# Access the application
# Frontend: http://localhost:3000
# Backend: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

### Upgrading from v1.0.0

```bash
# Pull latest changes
git pull origin main

# Rebuild containers
docker-compose down
docker-compose up --build
```

---

## Default Credentials

- **Email:** admin@ocg.co.il
- **Password:** Aa12335!
- **Role:** Super Admin

**⚠️ Important:** Change the default password immediately after first login!

---

## Technical Stack

- **Backend:** FastAPI (Python 3.11)
- **Frontend:** React 18 + Vite
- **UI Library:** Material-UI v5
- **Database:** PostgreSQL 15
- **Authentication:** JWT tokens
- **Containerization:** Docker + Docker Compose
- **Web Server:** Nginx

---

## Features

All features from v1.0.0 are maintained:

✅ Multi-tenant architecture with company-based isolation
✅ Role-based access control (Super Admin, Company Admin, User)
✅ Document management (PDF, Word, OpenOffice)
✅ Automatic Word/ODT to PDF conversion
✅ Digital signature workflow
✅ Full audit trail with device fingerprinting
✅ Email, SMS, and WhatsApp notifications
✅ Multilingual support (Hebrew RTL + English)
✅ Comprehensive reporting system
✅ Docker containerization

---

## API Endpoints

All API endpoints remain unchanged from v1.0.0. Full API documentation available at:
- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc

---

## Known Issues

None at this time.

---

## Security Notes

- Ensure all default passwords are changed in production
- Configure environment variables properly (see `.env.example`)
- Use HTTPS in production environments
- Regularly update dependencies for security patches
- Review audit logs periodically

---

## Documentation

Complete documentation available in `/Docs` folder:

- **START-HERE.md** - Quick start guide
- **00-DEVELOPMENT-PROMPT.md** - Developer guide
- **01-ARCHITECTURE.md** - System architecture
- **02-DATABASE-DESIGN.md** - Database schema
- **03-API-SPECIFICATION.md** - API documentation
- **04-FRONTEND-DESIGN.md** - Frontend components
- **05-DEPLOYMENT-DOCKER.md** - Deployment guide

---

## Support

For issues, questions, or contributions:
1. Check the documentation in `/Docs`
2. Review existing issues
3. Contact the development team

---

## License

Copyright © 2025 SignFlow. All rights reserved.

---

## Acknowledgments

Thank you to all contributors and users of SignFlow v1.0.0. This maintenance release ensures the project remains current and well-documented.

---

**Next Steps:**
1. Review the updated documentation
2. Test the application in your environment
3. Report any issues found
4. Plan for future feature enhancements

---

For detailed changes, see [CHANGELOG.md](CHANGELOG.md)

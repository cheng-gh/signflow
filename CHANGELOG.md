# Changelog

All notable changes to SignFlow will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2025-10-21

### Changed
- Updated project version to 1.1.0
- Updated documentation
- Project dependencies maintenance

## [1.0.0] - 2025-10-18

### Added
- Initial release of SignFlow Digital Signature Platform
- User authentication with JWT tokens
- Role-based access control (Super Admin, Company Admin, User)
- Multi-tenant company management
- Document upload and management
- Digital signature workflow
- Signer management system
- Reporting and analytics
- Audit logging
- React frontend with Material-UI
- Multi-language support (Hebrew/English)
- Docker containerization
- Database migrations with Alembic
- Automatic super admin creation on startup

### Fixed
- bcrypt compatibility issue with passlib
- Super admin user creation during application startup
- Login authentication flow

### Security
- Implemented password hashing with bcrypt
- JWT token-based authentication
- Role-based authorization
- Email verification support
- Account activation controls

### Technical
- Backend: FastAPI with Python 3.11
- Frontend: React 18 with Vite
- Database: PostgreSQL with SQLAlchemy
- Web Server: Nginx reverse proxy
- Containerization: Docker Compose

[1.1.0]: https://github.com/yourusername/signflow/releases/tag/v1.1.0
[1.0.0]: https://github.com/yourusername/signflow/releases/tag/v1.0.0

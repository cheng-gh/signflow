# SignFlow Version History

## Version 1.1.0 - October 21, 2025

### Updates
- Version bump to 1.1.0
- Updated project dependencies
- Documentation updates

## Version 1.0.0 - October 18, 2025

### Initial Release

#### Features
- ✅ **User Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control (Super Admin, Company Admin, User)
  - Automatic super admin creation on startup
  - Password hashing with bcrypt

- ✅ **Multi-tenant Architecture**
  - Company management
  - User management per company
  - Role-based permissions

- ✅ **Document Management**
  - Document upload and storage
  - Document signing workflow
  - Signer management
  - Multiple signature types support

- ✅ **Reporting System**
  - Company reports
  - Document status tracking
  - Audit logging

- ✅ **Frontend Application**
  - React-based SPA
  - Material-UI components
  - Responsive design
  - Multi-language support (Hebrew/English)

- ✅ **Infrastructure**
  - Docker containerization
  - PostgreSQL database
  - Nginx reverse proxy
  - Database migrations with Alembic

#### Technical Stack
- **Backend**: FastAPI (Python 3.11)
- **Frontend**: React + Vite
- **Database**: PostgreSQL
- **Authentication**: JWT tokens
- **Containerization**: Docker + Docker Compose
- **Web Server**: Nginx

#### Default Credentials
- Email: `admin@ocg.co.il`
- Password: `Aa12335!`
- Role: Super Admin

#### Known Issues
- None at release

#### Security Notes
- Change default admin password after first login
- Ensure environment variables are properly configured in production
- Use HTTPS in production environments

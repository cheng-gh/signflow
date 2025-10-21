# SignFlow - Claude Code Quick Commands

> Ready-to-use commands for building and managing SignFlow with Claude Code

---

## 🚀 Initial Build

### Build Complete Project

```bash
claude-code "Read CLAUDE_CODE_BUILD.md and create the complete SignFlow project structure with all backend, frontend, Docker and configuration files exactly as specified. Ensure proper Python package structure with __init__.py files."
```

### Verify Build

```bash
claude-code "Verify that all files in the SignFlow project were created correctly. Check for: 1) All required directories exist, 2) All files have content, 3) Python packages have __init__.py, 4) No syntax errors"
```

---

## 🔧 Setup & Configuration

### Initialize Environment

```bash
# Copy .env file
cp .env.example .env

# Then use Claude Code to configure
claude-code "Edit the .env file with the following values: POSTGRES_PASSWORD=mySecurePassword123, SECRET_KEY=generate-a-random-32-character-secret-key"
```

### Initialize Database

```bash
claude-code "Create an Alembic initial migration for the SignFlow database schema including companies, users, documents, signers, and audit_logs tables"
```

---

## 🐳 Docker Commands

### Start Services

```bash
# Build and start
docker-compose up --build

# Start in detached mode
docker-compose up -d
```

### Stop Services

```bash
docker-compose down

# Stop and remove volumes (WARNING: deletes data)
docker-compose down -v
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

---

## 📦 Add Missing Features

### Add Document Upload Feature

```bash
claude-code "In the SignFlow backend, implement the complete document upload endpoint in app/api/documents.py. Include: 1) File upload with validation, 2) SHA-256 hash calculation, 3) Word/ODT to PDF conversion using LibreOffice, 4) Save to uploads directory, 5) Create database record"
```

### Add Signing Flow

```bash
claude-code "Implement the complete signing flow in SignFlow: 1) Create signing token and email notification in app/api/documents.py, 2) Create public signing page endpoint in app/api/signing.py, 3) Create signature submission with audit logging"
```

### Add Email Notifications

```bash
claude-code "Implement email notifications in app/core/notifications.py using SendGrid. Include: 1) Send signing invitation, 2) Send signature confirmation, 3) Send reminder email. Add templates for Hebrew and English."
```

### Add User Management

```bash
claude-code "Complete the user management API in app/api/users.py with: 1) List users (filtered by company), 2) Create user, 3) Update user, 4) Delete user, 5) Activate/deactivate user. Include proper permission checks."
```

### Add Company Management

```bash
claude-code "Complete the company management API in app/api/companies.py with: 1) List all companies, 2) Get company details with stats, 3) Update company, 4) Suspend/activate company"
```

---

## ⚛️ Frontend Development

### Complete Login Component

```bash
claude-code "Enhance the Login component in frontend/src/components/Auth/Login.jsx with: 1) Form validation, 2) Loading states, 3) Error handling with user-friendly messages, 4) Remember me checkbox, 5) Password visibility toggle"
```

### Create Document Upload Page

```bash
claude-code "Create a complete document upload component at frontend/src/components/Documents/DocumentUpload.jsx with: 1) Drag and drop file upload, 2) File type validation (PDF, DOCX, ODT), 3) Progress indicator, 4) Metadata form (name, type, description), 5) Signer management"
```

### Create Dashboard Components

```bash
claude-code "Create comprehensive dashboard components: 1) SuperAdminDashboard.jsx with system stats, 2) CompanyAdminDashboard.jsx with company metrics, 3) UserDashboard.jsx with user's documents. Include Material-UI cards and charts."
```

### Add Routing

```bash
claude-code "Set up complete React Router configuration in App.jsx with: 1) Protected routes, 2) Role-based access, 3) All main pages (Dashboard, Documents, Users, Companies), 4) 404 page, 5) Redirect logic"
```

### Create Signing Page

```bash
claude-code "Create the public signing page at frontend/src/components/Signing/SigningPage.jsx with: 1) PDF viewer using react-pdf, 2) Signature canvas using react-signature-canvas, 3) Form for signer information, 4) Terms acceptance checkbox, 5) Submit signature with device info"
```

---

## 🗄️ Database Management

### Create Migration

```bash
claude-code "Create an Alembic migration to add a new field 'document_category' to the documents table with enum type (contract, agreement, form, other)"
```

### Seed Test Data

```bash
claude-code "Create a seed data script at backend/scripts/seed_data.py that: 1) Creates super admin user, 2) Creates 2 test companies, 3) Creates 3 users per company, 4) Creates 5 test documents"
```

### Run Migration

```bash
docker-compose exec backend alembic upgrade head
```

### Rollback Migration

```bash
docker-compose exec backend alembic downgrade -1
```

---

## 🔍 Debugging & Testing

### Check Backend Health

```bash
curl http://localhost:8000/health
```

### Test API Endpoint

```bash
# Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=admin@ocg.co.il&password=Aa12335!"

# Get current user (replace TOKEN)
curl http://localhost:8000/api/auth/me \
  -H "Authorization: Bearer TOKEN"
```

### View Database

```bash
docker-compose exec db psql -U signflow signflow

# Inside psql:
\dt                    # List tables
SELECT * FROM users;   # Query users
\q                     # Exit
```

### Check Logs for Errors

```bash
docker-compose logs backend | grep ERROR
docker-compose logs frontend | grep ERROR
```

---

## 📊 Add Reports

### Add Activity Report

```bash
claude-code "Implement the user activity report endpoint in app/api/reports.py with: 1) Query audit logs for user actions, 2) Calculate statistics (documents created/sent/signed), 3) Generate timeline, 4) Export to PDF using reportlab, 5) Export to Excel using openpyxl"
```

### Add Audit Trail

```bash
claude-code "Implement document audit trail in app/api/documents.py: 1) Get all audit logs for a document, 2) Include signer actions with timestamps and IPs, 3) Generate PDF report with complete audit trail, 4) Include signature images"
```

---

## 🌐 Internationalization

### Add More Translations

```bash
claude-code "Expand the translation files: 1) Add all document-related translations to he.json and en.json, 2) Add error messages, 3) Add form labels, 4) Add status labels, 5) Add notification messages"
```

### Switch Language Direction

```bash
claude-code "Update the theme configuration in frontend/src/theme/index.js to dynamically change direction (RTL/LTR) based on selected language. Update the HTML lang and dir attributes accordingly."
```

---

## 🔐 Security Enhancements

### Add Rate Limiting

```bash
claude-code "Add rate limiting to the FastAPI backend using slowapi: 1) Install slowapi, 2) Configure rate limits for auth endpoints (5/minute), 3) Configure rate limits for API endpoints (100/minute), 4) Add rate limit exceeded error handling"
```

### Add CORS Configuration

```bash
claude-code "Update CORS configuration in app/main.py to: 1) Only allow specific origins in production, 2) Add proper credentials handling, 3) Add security headers middleware"
```

### Add Input Validation

```bash
claude-code "Create Pydantic schemas in app/schemas/ for: 1) User creation/update, 2) Company creation/update, 3) Document metadata, 4) Signer information. Include proper validation rules and error messages."
```

---

## 📝 Documentation

### Generate API Documentation

```bash
# FastAPI generates automatic docs
# Access at: http://localhost:8000/docs
```

### Add Code Comments

```bash
claude-code "Add comprehensive docstrings to all Python files in the backend following Google style guide. Include: 1) Module docstrings, 2) Function docstrings with Args/Returns/Raises, 3) Class docstrings"
```

### Create User Guide

```bash
claude-code "Create a user guide document at docs/USER_GUIDE.md explaining: 1) How to upload documents, 2) How to add signers, 3) How to send for signing, 4) How signers sign documents, 5) How to view audit trails"
```

---

## 🚀 Deployment

### Build for Production

```bash
docker-compose -f docker-compose.prod.yml up --build -d
```

### Backup Database

```bash
docker-compose exec db pg_dump -U signflow signflow > backup_$(date +%Y%m%d).sql
```

### Restore Database

```bash
docker-compose exec -T db psql -U signflow signflow < backup_20241017.sql
```

---

## 🧪 Testing

### Add Unit Tests

```bash
claude-code "Create pytest unit tests for: 1) User authentication in tests/test_auth.py, 2) Document upload in tests/test_documents.py, 3) Signing flow in tests/test_signing.py. Include fixtures for test data."
```

### Run Tests

```bash
docker-compose exec backend pytest
docker-compose exec backend pytest -v  # Verbose
docker-compose exec backend pytest tests/test_auth.py  # Specific file
```

---

## 💡 Quick Fixes

### Fix Import Errors

```bash
claude-code "Check all Python import statements in the SignFlow backend and fix any circular import issues or missing imports"
```

### Fix React Errors

```bash
claude-code "Check the React frontend for: 1) Missing dependencies in useEffect, 2) Unused variables, 3) PropTypes warnings. Fix all issues."
```

### Regenerate Requirements

```bash
claude-code "Update backend/requirements.txt with all currently used packages and their proper versions. Include any new dependencies added during development."
```

---

## 📖 Reference

### Project Structure

```bash
tree -L 3 -I 'node_modules|__pycache__|*.pyc'
```

### Check File Sizes

```bash
find . -name "*.py" -o -name "*.jsx" | xargs wc -l | sort -n
```

### Search for TODOs

```bash
grep -r "TODO" --include="*.py" --include="*.jsx"
```

---

**Pro Tip:** Save these commands in a file for quick reference!

```bash
# Save to file
cat > claude-commands.sh << 'EOF'
# Your frequently used commands here
EOF

chmod +x claude-commands.sh
```

---

**Happy Coding with Claude Code! 🚀**

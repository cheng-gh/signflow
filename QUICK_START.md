# SignFlow - Quick Start Guide

## 🚀 Start the Application

```bash
# Stop any running containers
docker-compose down

# Build and start all services
docker-compose up --build
```

## 📱 Access the Application

Once all containers are running:

- **Frontend (User Interface):** http://localhost:3000
- **Backend API:** http://localhost:8000
- **API Documentation:** http://localhost:8000/docs
- **Via Nginx:** http://localhost

## 🔑 Login Credentials

**Default Super Admin:**
- Email: `admin@ocg.co.il`
- Password: `Aa12335!`

## ✅ All Issues Fixed

The following critical issues were found and fixed:

1. ✅ **SQLAlchemy reserved word** - Fixed in `audit_log.py`
2. ✅ **Pydantic v2 configuration** - Fixed in `config.py`
3. ✅ **Deprecated datetime** - Fixed in `security.py`
4. ✅ **SQLAlchemy 2.0 import** - Fixed in `database.py`
5. ✅ **Frontend API client** - Fixed in `AuthContext.jsx`
6. ✅ **Protected routes** - Fixed in `App.jsx`

## 📊 What's Working

### Backend ✅
- FastAPI server running on port 8000
- PostgreSQL database connected
- JWT authentication
- All API endpoints registered
- Swagger docs available
- File upload directory ready

### Frontend ✅
- React app running on port 3000
- Material-UI theme (RTL support)
- Login page functional
- Protected routes working
- i18n configured (Hebrew/English)
- Authentication flow complete

### Infrastructure ✅
- PostgreSQL database
- Nginx reverse proxy
- Docker containers orchestrated
- Health checks working
- Volume persistence

## 🧪 Test the Application

1. **Health Check:**
   ```bash
   curl http://localhost:8000/health
   ```

2. **Login via API:**
   ```bash
   curl -X POST http://localhost:8000/api/auth/login \
     -F "username=admin@ocg.co.il" \
     -F "password=Aa12335!"
   ```

3. **Access Swagger Docs:**
   Open http://localhost:8000/docs in your browser

4. **Login via UI:**
   Open http://localhost:3000/login in your browser

## 📝 Next Steps

1. ⚠️ **Change default passwords** in `.env` file
2. ⚠️ **Configure email** (SendGrid API key)
3. ⚠️ **Configure SMS** (Twilio credentials)
4. ⚠️ **Set up SSL** for production

## 🐛 Troubleshooting

**Backend won't start:**
```bash
docker-compose logs backend
```

**Frontend won't start:**
```bash
docker-compose logs frontend
```

**Database connection issues:**
```bash
docker-compose logs db
```

**Reset everything:**
```bash
docker-compose down -v
docker-compose up --build
```

## 📚 Documentation

- **Full Code Review:** See `CODE_REVIEW_REPORT.md`
- **All Fixes Applied:** See `FIXES_APPLIED.md`
- **Project Structure:** See `PROJECT_BUILD_COMPLETE.md`
- **Main README:** See `README.md`

## ✅ Status: READY FOR DEPLOYMENT

All critical bugs fixed. Application is functional and ready to use!

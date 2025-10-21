# SignFlow - Startup Instructions

## ✅ All Issues Fixed + Logging Added

### Changes Made:
1. ✅ Fixed `audit_log.py` - Changed `metadata` to `event_metadata`
2. ✅ Fixed `config.py` - Updated to Pydantic v2
3. ✅ Fixed `security.py` - Updated deprecated datetime
4. ✅ Fixed `database.py` - Updated SQLAlchemy import
5. ✅ Fixed `AuthContext.jsx` - Updated API client usage
6. ✅ Fixed `App.jsx` - Added protected routes
7. ✅ **NEW:** Added comprehensive backend logging
8. ✅ **NEW:** Added frontend console logging
9. ✅ **NEW:** Created database init script to create superadmin
10. ✅ **NEW:** Added global error handlers

---

## 🚀 How to Start

### Step 1: Stop All Containers
```bash
docker-compose down
```

### Step 2: Rebuild and Start
```bash
docker-compose up --build
```

### Step 3: Watch the Logs

You should see:
```
signflow_backend  | ==========================================
signflow_backend  | SignFlow Database Initialization
signflow_backend  | ==========================================
signflow_backend  | Creating database tables...
signflow_backend  | ✓ Tables created successfully
signflow_backend  | ✓ Super admin created successfully!
signflow_backend  |   Email: admin@ocg.co.il
signflow_backend  |   Password: Aa12335!
signflow_backend  |   Role: super_admin
signflow_backend  | ==========================================
signflow_backend  | INFO:     Uvicorn running on http://0.0.0.0:8000
```

---

## 🔍 How to Debug Login Issues

### Backend Logs (Terminal 1):
```bash
docker-compose logs -f backend
```

You'll see detailed logs:
- ✅ Database table creation
- ✅ Superadmin user creation
- ✅ Login attempts with username
- ✅ Success/failure reasons
- ✅ All errors with stack traces

### Frontend Logs (Browser Console):
Open Developer Tools (F12) → Console tab

You'll see:
- ✅ Login attempt with email
- ✅ API request details
- ✅ Response data
- ✅ Error details

---

## 🧪 Test Login

### Option 1: Via UI
1. Go to http://localhost:3000/login
2. Email: `admin@ocg.co.il`
3. Password: `Aa12335!`
4. Click Login
5. Check browser console for logs

### Option 2: Via API
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -F "username=admin@ocg.co.il" \
  -F "password=Aa12335!"
```

### Option 3: Via Swagger
1. Go to http://localhost:8000/docs
2. Expand `/api/auth/login`
3. Click "Try it out"
4. Enter:
   - username: `admin@ocg.co.il`
   - password: `Aa12335!`
5. Click "Execute"

---

## 📊 What the Logs Will Show

### If Login Succeeds:
**Backend:**
```
INFO: Login attempt for user: admin@ocg.co.il
INFO: Login successful for user: admin@ocg.co.il (ID: 1, Role: super_admin)
```

**Frontend Console:**
```
Login attempt: { email: 'admin@ocg.co.il' }
Login successful: { id: 1, email: 'admin@ocg.co.il', ... }
```

### If User Not Found:
**Backend:**
```
INFO: Login attempt for user: wrong@email.com
WARNING: Login failed: User not found - wrong@email.com
```

**Frontend Console:**
```
Login attempt: { email: 'wrong@email.com' }
Login error: AxiosError { ... }
Error message shown to user: Incorrect email or password
```

### If Wrong Password:
**Backend:**
```
INFO: Login attempt for user: admin@ocg.co.il
WARNING: Login failed: Invalid password for user - admin@ocg.co.il
```

---

## 🐛 Common Issues

### Issue 1: "User not found"
**Cause:** Superadmin wasn't created
**Solution:**
```bash
docker-compose exec backend python scripts/init_db.py
```

### Issue 2: Backend won't start
**Cause:** Old code still cached
**Solution:**
```bash
docker-compose down
docker system prune -f
docker-compose up --build
```

### Issue 3: Database connection error
**Cause:** PostgreSQL not ready
**Solution:** Wait 10-15 seconds for DB health check to pass

### Issue 4: 401 Unauthorized
**Cause:** Either user doesn't exist OR wrong password
**Check:** Backend logs will tell you which one

---

## 📝 Created Files

1. **`backend/scripts/init_db.py`** - Creates superadmin user
2. **`backend/app/main.py`** - Added global error handlers + logging
3. **`backend/app/api/auth.py`** - Added detailed login logging
4. **`frontend/src/components/Auth/Login.jsx`** - Added console logging

---

## ✅ Verification Checklist

After starting:
- [ ] Backend logs show "✓ Super admin created successfully"
- [ ] Can access http://localhost:8000/docs
- [ ] Can access http://localhost:3000/login
- [ ] Login attempt shows in backend logs
- [ ] Login attempt shows in browser console
- [ ] If successful, redirects to dashboard
- [ ] If failed, shows clear error message

---

## 🆘 Still Can't Login?

**Copy and send me:**
1. Backend logs: `docker-compose logs backend | tail -50`
2. Browser console output (screenshot)
3. The exact email/password you're using

I'll diagnose the issue immediately!

---

**Ready to start!** Run: `docker-compose up --build`

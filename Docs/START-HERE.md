# SignFlow - הוראות התקנה מהירות 🚀

## 📦 מה קיבלת?

קובץ ZIP שכולל:
- ✅ Backend מלא (FastAPI + Python)
- ✅ Frontend בסיסי (React + Vite + Material-UI)
- ✅ Docker configuration מלא
- ✅ תיעוד מקיף (7 מסמכים)
- ✅ הוראות Claude Code
- ✅ כל הקבצים להתחלה

---

## 🎯 3 דרכים להתחיל

### אופציה 1: Claude Code (הכי מהיר! ⚡)

**אם יש לך Claude Code:**

```bash
# 1. פתח terminal
# 2. נווט לתיקייה שחילצת
cd signflow

# 3. הרץ את הפקודה:
claude-code "Read CLAUDE_CODE_BUILD.md and build the complete SignFlow project with all missing files"

# זהו! Claude Code ייצור את כל הקבצים החסרים
```

---

### אופציה 2: Docker (ללא Claude Code)

**אם רק רוצה לראות שהכל עובד:**

```bash
# Windows PowerShell / CMD:
cd signflow
copy .env.example .env
docker-compose up --build

# Mac / Linux:
cd signflow
cp .env.example .env
docker-compose up --build

# המתן 2-3 דקות...
# פתח דפדפן: http://localhost:3000
# התחבר עם: admin@ocg.co.il / Aa12335!
```

**⚠️ הערה:** חלק מהפיצ'רים לא יעבדו כי חסרים קבצים רבים!

---

### אופציה 3: פיתוח ידני (הכי מפורט)

**אם רוצה לבנות הכל בעצמך:**

1. קרא את `docs/00-DEVELOPMENT-PROMPT.md`
2. השתמש ב-`CLAUDE_CODE_BUILD.md` כמדריך
3. צור את הקבצים החסרים אחד אחד
4. או שאל את Claude לעזרה לכל קובץ

---

## 📋 מה חסר בגרסה הזו?

הקבצים הבאים **לא כלולים** (כדי להקטין את הגודל):

### Backend:
- [ ] `backend/app/schemas/*.py` - Pydantic schemas
- [ ] `backend/app/api/*.py` - רוב endpoints
- [ ] `backend/app/core/notifications.py` - Email/SMS
- [ ] `backend/app/core/converter.py` - Word→PDF
- [ ] `backend/alembic/env.py` - Alembic config
- [ ] `backend/scripts/seed_data.py` - Test data

### Frontend:
- [ ] רוב component files
- [ ] כל ה-pages
- [ ] Services layer
- [ ] i18n translations

**💡 פתרון:** השתמש ב-Claude Code ליצירת הכל!

---

## 🔧 דרישות מערכת

### חובה:
- ✅ **Docker Desktop** - [הורד כאן](https://www.docker.com/products/docker-desktop/)
- ✅ **8GB RAM** מינימום
- ✅ **10GB** מקום פנוי בדיסק

### מומלץ:
- ✅ **Claude Code** - להשלמת הפרויקט
- ✅ **VS Code** - עריכת קוד
- ✅ **Git** - ניהול גרסאות

---

## 📂 מבנה הקבצים שקיבלת

```
signflow/
├── 📄 README.md                    ← התחל כאן!
├── 📄 CLAUDE_CODE_BUILD.md         ← הוראות ל-Claude Code
├── 📄 CLAUDE_CODE_COMMANDS.md      ← פקודות מוכנות
├── 📄 .env.example                 ← הגדרות סביבה
├── 📄 .gitignore
├── 📄 docker-compose.yml           ← Docker setup
│
├── 📁 docs/                        ← תיעוד מלא!
│   ├── 00-DEVELOPMENT-PROMPT.md    ← הכי חשוב!
│   ├── 01-ARCHITECTURE.md
│   ├── 02-DATABASE-DESIGN.md
│   ├── 03-API-SPECIFICATION.md
│   ├── 04-FRONTEND-DESIGN.md
│   └── 05-DEPLOYMENT-DOCKER.md
│
├── 📁 backend/                     ← Python/FastAPI
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app/
│       ├── main.py                 ← Entry point
│       ├── config.py
│       ├── database.py
│       └── ...
│
├── 📁 frontend/                    ← React
│   └── src/
│       └── ...
│
└── 📁 nginx/                       ← Reverse proxy
```

---

## ⚡ התחלה מהירה - צעד אחר צעד

### שלב 1: חלץ את הקבצים

```bash
# Windows: לחץ ימני → Extract All
# Mac: לחיצה כפולה על ZIP
# Linux: unzip signflow-project.zip
```

### שלב 2: פתח Terminal

```bash
# Windows: Win+R → cmd → Enter
# Mac: Cmd+Space → Terminal
# Linux: Ctrl+Alt+T
```

### שלב 3: נווט לתיקייה

```bash
cd signflow
# או הנתיב המלא שבו חילצת
```

### שלב 4: בחר דרך (ראה למעלה)

- עם Claude Code? → אופציה 1
- רק Docker? → אופציה 2  
- רוצה לבנות? → אופציה 3

---

## 🔑 התחברות ראשונה

לאחר שהכל רץ:

1. פתח דפדפן: **http://localhost:3000**
2. התחבר עם:
   - **Email:** `admin@ocg.co.il`
   - **Password:** `Aa12335!`

**⚠️ שנה את הסיסמה מיד!**

---

## 🆘 פתרון בעיות

### Docker לא מתחיל?

```bash
# Windows:
# 1. פתח Docker Desktop
# 2. המתן שיהיה "Running"
# 3. נסה שוב

# בדוק אם Docker רץ:
docker --version
docker-compose --version
```

### Port כבר תפוס?

```bash
# שנה את ה-ports בקובץ docker-compose.yml:
# 8000 → 8001 (Backend)
# 3000 → 3001 (Frontend)
```

### הקונטיינרים קורסים?

```bash
# ראה את הלוגים:
docker-compose logs backend
docker-compose logs frontend

# נקה והתחל מחדש:
docker-compose down -v
docker-compose up --build
```

### Claude Code לא עובד?

```bash
# התקן Claude Code:
# https://docs.claude.com/en/docs/claude-code

# אם אין לך - בנה ידנית או שאל Claude רגיל
```

---

## 📚 איפה ללמוד עוד?

### תיעוד:
1. **README.md** - סקירה כללית
2. **docs/00-DEVELOPMENT-PROMPT.md** - למפתחים
3. **docs/** - כל התיעוד המפורט

### Claude Code:
- **CLAUDE_CODE_BUILD.md** - מדריך בנייה
- **CLAUDE_CODE_COMMANDS.md** - פקודות מוכנות

### API:
- פתח: **http://localhost:8000/docs**
- תיעוד אוטומטי מלא!

---

## 💡 טיפים חשובים

### 1. עדכן .env
```bash
# ערוך .env עם:
# - סיסמת DB חזקה
# - SendGrid API key (לאימיילים)
# - Twilio keys (ל-SMS, אופציונלי)
```

### 2. גיבוי מסד נתונים
```bash
docker-compose exec db pg_dump -U signflow signflow > backup.sql
```

### 3. הוסף features
```bash
# השתמש בפקודות מ-CLAUDE_CODE_COMMANDS.md
```

### 4. קרא תיעוד
```bash
# הכל ב-docs/
# התחל מ-00-DEVELOPMENT-PROMPT.md
```

---

## 🎯 הצעדים הבאים

לאחר שהכל רץ:

1. ✅ שנה סיסמת admin
2. ✅ הוסף חברה ראשונה
3. ✅ צור משתמש ראשון
4. ✅ העלה מסמך לבדיקה
5. ✅ בדוק signing flow
6. ✅ התחל להוסיף features!

---

## 🚀 בהצלחה!

יש שאלות? 
- קרא את התיעוד
- שאל את Claude
- השתמש ב-Claude Code

**המון הצלחה עם SignFlow!** 🎉

---

**Version:** 1.0.0 MVP  
**Date:** 2024-10-18  
**Status:** Ready for Development 🚀

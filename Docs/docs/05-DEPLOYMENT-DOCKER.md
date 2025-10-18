# SignFlow - Deployment & Docker Guide

## 🐳 Docker Architecture

### Services Overview

```yaml
services:
  1. nginx       - Reverse proxy (Port 80, 443)
  2. frontend    - React app (Port 3000)
  3. backend     - FastAPI (Port 8000)
  4. db          - PostgreSQL (Port 5432)
```

### Network Diagram

```
Internet
    │
    ▼
┌─────────────┐
│   Nginx     │ :80, :443
│ (SSL Term.) │
└──────┬──────┘
       │
       ├──────► Frontend (React) :3000
       │        Static files
       │
       └──────► Backend (FastAPI) :8000
                    │
                    ▼
                PostgreSQL :5432
```

---

## 📁 Project Structure

```
signflow/
├── docker-compose.yml
├── docker-compose.prod.yml
├── .env.example
├── .env
├── .dockerignore
├── README.md
│
├── nginx/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── ssl/  (production only)
│
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── alembic.ini
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── api/
│   │   ├── core/
│   │   └── uploads/
│   └── alembic/
│       └── versions/
│
└── frontend/
    ├── Dockerfile
    ├── Dockerfile.prod
    ├── package.json
    ├── vite.config.js
    ├── nginx.conf (for production)
    └── src/
        ├── components/
        ├── contexts/
        ├── services/
        ├── i18n/
        └── theme/
```

---

## 🔧 Docker Compose Configuration

### Development (docker-compose.yml)

```yaml
version: '3.8'

services:
  # PostgreSQL Database
  db:
    image: postgres:15-alpine
    container_name: signflow_db
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    networks:
      - signflow_network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER}"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Backend (FastAPI)
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: signflow_backend
    environment:
      DATABASE_URL: postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@db:5432/${POSTGRES_DB}
      SECRET_KEY: ${SECRET_KEY}
      SENDGRID_API_KEY: ${SENDGRID_API_KEY}
      FROM_EMAIL: ${FROM_EMAIL}
      FRONTEND_URL: ${FRONTEND_URL}
      ENVIRONMENT: development
    volumes:
      - ./backend:/app
      - ./backend/uploads:/app/uploads
    ports:
      - "8000:8000"
    depends_on:
      db:
        condition: service_healthy
    networks:
      - signflow_network
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

  # Frontend (React + Vite)
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: signflow_frontend
    environment:
      VITE_API_URL: http://localhost:8000/api
    volumes:
      - ./frontend:/app
      - /app/node_modules
    ports:
      - "3000:3000"
    depends_on:
      - backend
    networks:
      - signflow_network
    command: npm run dev -- --host 0.0.0.0

  # Nginx (Reverse Proxy)
  nginx:
    build:
      context: ./nginx
      dockerfile: Dockerfile
    container_name: signflow_nginx
    ports:
      - "80:80"
    depends_on:
      - frontend
      - backend
    networks:
      - signflow_network

volumes:
  postgres_data:

networks:
  signflow_network:
    driver: bridge
```

### Production (docker-compose.prod.yml)

```yaml
version: '3.8'

services:
  db:
    image: postgres:15-alpine
    container_name: signflow_db
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - signflow_network
    restart: unless-stopped

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: signflow_backend
    environment:
      DATABASE_URL: postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@db:5432/${POSTGRES_DB}
      SECRET_KEY: ${SECRET_KEY}
      SENDGRID_API_KEY: ${SENDGRID_API_KEY}
      FROM_EMAIL: ${FROM_EMAIL}
      FRONTEND_URL: ${FRONTEND_URL}
      ENVIRONMENT: production
    volumes:
      - ./backend/uploads:/app/uploads
    depends_on:
      - db
    networks:
      - signflow_network
    restart: unless-stopped
    command: gunicorn app.main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.prod
      args:
        VITE_API_URL: ${FRONTEND_URL}/api
    container_name: signflow_frontend
    depends_on:
      - backend
    networks:
      - signflow_network
    restart: unless-stopped

  nginx:
    build:
      context: ./nginx
      dockerfile: Dockerfile
    container_name: signflow_nginx
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/ssl:/etc/nginx/ssl:ro
      - ./nginx/nginx.prod.conf:/etc/nginx/nginx.conf:ro
    depends_on:
      - frontend
      - backend
    networks:
      - signflow_network
    restart: unless-stopped

volumes:
  postgres_data:

networks:
  signflow_network:
    driver: bridge
```

---

## 📦 Dockerfiles

### Backend Dockerfile

```dockerfile
# backend/Dockerfile
FROM python:3.11-slim

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    libreoffice \
    libreoffice-writer \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Copy requirements
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Create uploads directory
RUN mkdir -p /app/uploads

# Expose port
EXPOSE 8000

# Run migrations and start server
CMD ["sh", "-c", "alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port 8000"]
```

### Frontend Dockerfile (Development)

```dockerfile
# frontend/Dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
```

### Frontend Dockerfile (Production)

```dockerfile
# frontend/Dockerfile.prod
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build argument for API URL
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

# Build the app
RUN npm run build

# Production stage
FROM nginx:alpine

# Copy built files
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### Nginx Dockerfile

```dockerfile
# nginx/Dockerfile
FROM nginx:alpine

# Remove default config
RUN rm /etc/nginx/conf.d/default.conf

# Copy custom config
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80 443

CMD ["nginx", "-g", "daemon off;"]
```

---

## ⚙️ Configuration Files

### Backend requirements.txt

```txt
fastapi==0.104.1
uvicorn[standard]==0.24.0
gunicorn==21.2.0
sqlalchemy==2.0.23
alembic==1.12.1
psycopg2-binary==2.9.9
pydantic==2.5.0
pydantic-settings==2.1.0
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
python-multipart==0.0.6
sendgrid==6.11.0
twilio==8.10.1
python-magic==0.4.27
Pillow==10.1.0
PyPDF2==3.0.1
reportlab==4.0.7
openpyxl==3.1.2
python-docx==1.1.0
```

### Nginx Configuration (Development)

```nginx
# nginx/nginx.conf
events {
    worker_connections 1024;
}

http {
    upstream frontend {
        server frontend:3000;
    }

    upstream backend {
        server backend:8000;
    }

    server {
        listen 80;
        server_name localhost;

        # Frontend
        location / {
            proxy_pass http://frontend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            
            # WebSocket support for HMR
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
        }

        # Backend API
        location /api {
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            
            # Increase timeouts for file uploads
            proxy_read_timeout 300;
            proxy_connect_timeout 300;
            proxy_send_timeout 300;
        }

        # API Documentation
        location /docs {
            proxy_pass http://backend/docs;
            proxy_set_header Host $host;
        }
    }
}
```

### Nginx Configuration (Production)

```nginx
# nginx/nginx.prod.conf
events {
    worker_connections 1024;
}

http {
    upstream frontend {
        server frontend:80;
    }

    upstream backend {
        server backend:8000;
    }

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=auth_limit:10m rate=5r/m;

    # HTTP to HTTPS redirect
    server {
        listen 80;
        server_name yourdomain.com www.yourdomain.com;
        return 301 https://$server_name$request_uri;
    }

    # HTTPS server
    server {
        listen 443 ssl http2;
        server_name yourdomain.com www.yourdomain.com;

        # SSL Configuration
        ssl_certificate /etc/nginx/ssl/certificate.crt;
        ssl_certificate_key /etc/nginx/ssl/private.key;
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers HIGH:!aNULL:!MD5;
        ssl_prefer_server_ciphers on;

        # Security Headers
        add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-XSS-Protection "1; mode=block" always;

        # Max upload size
        client_max_body_size 50M;

        # Frontend
        location / {
            proxy_pass http://frontend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Backend API (with rate limiting)
        location /api {
            limit_req zone=api_limit burst=20 nodelay;
            
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            
            proxy_read_timeout 300;
            proxy_connect_timeout 300;
            proxy_send_timeout 300;
        }

        # Auth endpoints (stricter rate limiting)
        location /api/auth {
            limit_req zone=auth_limit burst=5 nodelay;
            
            proxy_pass http://backend/api/auth;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # API Documentation (disable in production if needed)
        location /docs {
            # auth_basic "Restricted";
            # auth_basic_user_file /etc/nginx/.htpasswd;
            
            proxy_pass http://backend/docs;
            proxy_set_header Host $host;
        }
    }
}
```

---

## 🌍 Environment Variables

### .env.example

```bash
# Database
POSTGRES_USER=signflow
POSTGRES_PASSWORD=your_secure_password_here
POSTGRES_DB=signflow
DATABASE_URL=postgresql://signflow:your_secure_password_here@db:5432/signflow

# JWT
SECRET_KEY=your_super_secret_jwt_key_change_in_production_min_32_chars
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# SendGrid
SENDGRID_API_KEY=SG.your_sendgrid_api_key_here
FROM_EMAIL=noreply@yourdomain.com

# Twilio (optional)
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_twilio_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886

# Application URLs
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:8000
ENVIRONMENT=development

# Super Admin (seed data)
SUPER_ADMIN_EMAIL=admin@ocg.co.il
SUPER_ADMIN_PASSWORD=Aa12335!
SUPER_ADMIN_NAME=Super Admin

# File Storage (future: S3)
# AWS_ACCESS_KEY_ID=
# AWS_SECRET_ACCESS_KEY=
# AWS_BUCKET_NAME=
# AWS_REGION=

# Sentry (error tracking - optional)
# SENTRY_DSN=
```

---

## 🚀 Deployment Instructions

### Development Setup

```bash
# 1. Clone repository
git clone https://github.com/yourorg/signflow.git
cd signflow

# 2. Copy environment file
cp .env.example .env

# 3. Edit .env with your values
nano .env

# 4. Build and start containers
docker-compose up --build

# 5. Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

### Production Setup

```bash
# 1. Prepare server
# - Ubuntu 22.04 or similar
# - Docker & Docker Compose installed
# - Domain pointed to server IP

# 2. Clone repository
git clone https://github.com/yourorg/signflow.git
cd signflow

# 3. Configure environment
cp .env.example .env
nano .env
# Update with production values:
# - Strong passwords
# - Production domain URLs
# - Real API keys

# 4. SSL Certificates
# Option A: Let's Encrypt (certbot)
sudo certbot certonly --standalone -d yourdomain.com -d www.yourdomain.com
cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem nginx/ssl/certificate.crt
cp /etc/letsencrypt/live/yourdomain.com/privkey.pem nginx/ssl/private.key

# Option B: Upload your own certificates to nginx/ssl/

# 5. Build and start production
docker-compose -f docker-compose.prod.yml up -d --build

# 6. Check logs
docker-compose -f docker-compose.prod.yml logs -f

# 7. Run database migrations (if needed)
docker-compose -f docker-compose.prod.yml exec backend alembic upgrade head

# 8. Create super admin (if seed didn't run)
docker-compose -f docker-compose.prod.yml exec backend python scripts/create_superadmin.py
```

---

## 🔄 Maintenance Commands

### Logs

```bash
# View all logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f nginx

# View last 100 lines
docker-compose logs --tail=100 backend
```

### Database

```bash
# Backup database
docker-compose exec db pg_dump -U signflow signflow > backup_$(date +%Y%m%d).sql

# Restore database
docker-compose exec -T db psql -U signflow signflow < backup_20241017.sql

# Access psql
docker-compose exec db psql -U signflow signflow

# Run migrations
docker-compose exec backend alembic upgrade head

# Rollback migration
docker-compose exec backend alembic downgrade -1
```

### Updates

```bash
# Pull latest code
git pull origin main

# Rebuild and restart
docker-compose down
docker-compose up -d --build

# Or for zero-downtime (production)
docker-compose -f docker-compose.prod.yml up -d --build --no-deps backend
docker-compose -f docker-compose.prod.yml up -d --build --no-deps frontend
```

### Cleanup

```bash
# Remove stopped containers
docker-compose down

# Remove volumes (WARNING: deletes data)
docker-compose down -v

# Clean up Docker system
docker system prune -a
```

---

## 📊 Monitoring

### Health Checks

```bash
# Check all services status
docker-compose ps

# Check backend health
curl http://localhost:8000/health

# Check database connection
docker-compose exec backend python -c "from app.database import engine; print('DB OK' if engine.connect() else 'DB FAIL')"
```

### Performance Monitoring

```bash
# Resource usage
docker stats

# Specific service
docker stats signflow_backend

# Logs with timestamps
docker-compose logs -f --timestamps backend
```

---

## 🔒 Security Checklist

### Before Production

- [ ] Change all default passwords
- [ ] Generate strong SECRET_KEY (min 32 characters)
- [ ] Set up SSL certificates
- [ ] Configure firewall (UFW)
- [ ] Enable rate limiting
- [ ] Set up backup automation
- [ ] Configure monitoring/alerting
- [ ] Review nginx security headers
- [ ] Disable DEBUG mode
- [ ] Set ENVIRONMENT=production
- [ ] Limit database access (internal only)
- [ ] Review CORS settings
- [ ] Enable audit logging
- [ ] Set up fail2ban (optional)

---

## 📈 Scaling

### Horizontal Scaling

```yaml
# docker-compose.prod.yml - multiple backend instances
backend:
  deploy:
    replicas: 3
  # ... rest of config
```

### Load Balancer

```nginx
# nginx.conf - load balancing
upstream backend {
    least_conn;  # or ip_hash for sticky sessions
    server backend1:8000;
    server backend2:8000;
    server backend3:8000;
}
```

### Database Replication (Future)

- Primary-Replica setup
- Read replicas for reporting
- PgBouncer for connection pooling

---

**Document Version:** 1.0  
**Last Updated:** 2024-10-17

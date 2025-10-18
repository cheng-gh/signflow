# SignFlow - Digital Signature Platform

Multi-tenant digital signature platform for real estate brokerage offices.

## Quick Start

1. Clone repository
2. Copy environment file:
   ```bash
   cp .env.example .env
   ```
3. Edit .env with your values
4. Start Docker:
   ```bash
   docker-compose up --build
   ```
5. Access:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

## Default Login

- Email: admin@ocg.co.il
- Password: Aa12335!

## Tech Stack

- Backend: FastAPI (Python)
- Frontend: React + Vite + Material-UI
- Database: PostgreSQL
- Containers: Docker

## Features

- Multi-tenant architecture
- Role-based access (Super Admin, Company Admin, User)
- Document upload (PDF, Word, OpenOffice)
- Digital signatures
- Full audit trail
- Hebrew + English (RTL)

## Documentation

See `/docs` folder for complete documentation.

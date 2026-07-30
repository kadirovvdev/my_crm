# CRM SaaS — Backend

FastAPI + SQLAlchemy + JWT authentication  
Production-ready REST API for the CRM SaaS platform.

---

## Quick Start

### 1. Prerequisites
- Python 3.10+
- PostgreSQL (or SQLite for dev)

### 2. Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env — set DATABASE_URL, SECRET_KEY, etc.

# Run (SQLite works by default for dev)
uvicorn app.main:app --reload --port 8000
```

### 3. Access
- API Docs: http://localhost:8000/api/v1/docs
- Health:   http://localhost:8000/health

### 4. Default Admin
- Email:    admin@crm.com
- Password: Admin@123456

### 5. PostgreSQL setup (production)
```sql
CREATE DATABASE crm_db;
CREATE USER crm_user WITH PASSWORD 'crm_password';
GRANT ALL PRIVILEGES ON DATABASE crm_db TO crm_user;
```
Then set in .env:
```
DATABASE_URL=postgresql://crm_user:crm_password@localhost:5432/crm_db
```

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/v1/auth/login | Login |
| POST | /api/v1/auth/register | Register |
| POST | /api/v1/auth/refresh | Refresh token |
| GET  | /api/v1/auth/me | Current user |
| GET  | /api/v1/contacts/ | List contacts |
| POST | /api/v1/contacts/ | Create contact |
| GET  | /api/v1/companies/ | List companies |
| POST | /api/v1/companies/ | Create company |
| GET  | /api/v1/deals/ | List deals |
| GET  | /api/v1/deals/stages | Pipeline stages |
| GET  | /api/v1/tasks/ | List tasks |
| GET  | /api/v1/dashboard/ | Dashboard data |
| GET  | /api/v1/users/ | List users (admin) |

Full Swagger docs at: http://localhost:8000/api/v1/docs

# CRM SaaS — Frontend

React 18 + TypeScript + Vite + Redux Toolkit  
Modern, responsive CRM dashboard UI.

---

## Quick Start

### 1. Prerequisites
- Node.js 18+

### 2. Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env — set VITE_API_URL

# Start dev server
npm run dev
```

### 3. Access
- App: http://localhost:5173

### 4. Build for production

```bash
npm run build
# Output in ./dist — serve with nginx or any static host
```

---

## Features
- JWT auth with automatic token refresh
- Dashboard with live charts (Recharts)
- Full CRUD: Contacts, Companies, Deals, Tasks
- Role-based UI (admin, manager, sales, viewer)
- Search, filter, pagination on all lists
- Responsive sidebar layout
- Form validation (React Hook Form + Zod)
- Toast notifications

## Folder Structure

```
src/
├── assets/styles/     # Global CSS + component CSS
├── components/
│   ├── auth/          # ProtectedRoute
│   ├── common/        # Button, Modal, Input, Badge...
│   └── layout/        # Sidebar, TopBar, AppLayout
├── pages/             # One file per route
├── services/          # Axios API client + service functions
├── store/             # Redux store + auth slice
├── types/             # TypeScript interfaces
└── utils/             # Helpers (format, debounce...)
```

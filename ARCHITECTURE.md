# Project Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT SIDE                              │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  React Frontend (Port 3006)                              │   │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────┐            │   │
│  │  │  Home      │ │ Dashboard  │ │ Auth Forms │            │   │
│  │  ├────────────┤ ├────────────┤ ├────────────┤            │   │
│  │  │ Pickups    │ │ Complaints │ │ Profiles   │            │   │
│  │  └────────────┘ └────────────┘ └────────────┘            │   │
│  └──────────────────────────────────────────────────────────┘   │
│                            │                                     │
│                    HTTP Requests (fetch)                         │
│                            │                                     │
└────────────────────────────┼─────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                       SERVER SIDE                               │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Express.js Backend (Port 5000)                          │   │
│  │  ┌────────────────────────────────────────────────────┐   │   │
│  │  │ API Routes                                         │   │   │
│  │  │ ├─ /api/signup                                    │   │   │
│  │  │ ├─ /api/signin                                    │   │   │
│  │  │ ├─ /api/forgot-password                           │   │   │
│  │  │ ├─ /api/pickups (GET, POST)                       │   │   │
│  │  │ ├─ /api/complaints (GET, POST)                    │   │   │
│  │  │ └─ /api/health                                    │   │   │
│  │  └────────────────────────────────────────────────────┘   │   │
│  │                       │                                     │   │
│  │            Database Queries (SQL)                          │   │
│  │                       │                                     │   │
│  │  ┌────────────────────────────────────────────────────┐   │   │
│  │  │ Database Connection (pg driver)                   │   │   │
│  │  │ - Connection Pool                                 │   │   │
│  │  │ - Query Execution                                 │   │   │
│  │  └────────────────────────────────────────────────────┘   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                            │                                     │
└────────────────────────────┼─────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      DATABASE SIDE                              │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  PostgreSQL Database (Port 5432)                         │   │
│  │  ┌───────────┐ ┌───────────┐ ┌──────────────┐            │   │
│  │  │  Users    │ │  Pickups  │ │  Complaints  │            │   │
│  │  ├───────────┤ ├───────────┤ ├──────────────┤            │   │
│  │  │ id        │ │ id        │ │ id           │            │   │
│  │  │ name      │ │ user_id   │ │ user_id      │            │   │
│  │  │ email     │ │ type      │ │ type         │            │   │
│  │  │ password  │ │ date      │ │ details      │            │   │
│  │  │ created_at│ │ notes     │ │ status       │            │   │
│  │  │           │ │ location  │ │ created_at   │            │   │
│  │  │           │ │ created_at│ │              │            │   │
│  │  └───────────┘ └───────────┘ └──────────────┘            │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  waste_management (Database)                                    │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Flow

### User Registration Flow
```
User fills form
    ↓
clicks "Sign Up"
    ↓
React SignUp Component
    ↓
fetch POST /api/signup
    ↓
Express Route Handler
    ↓
Check duplicate email
    ↓
INSERT into users table
    ↓
Return user object
    ↓
Save to localStorage
    ↓
Redirect to Dashboard
```

### Pickup Request Flow
```
User on Waste Pickup page
    ↓
fills form (type, date, notes)
    ↓
clicks "Submit Request"
    ↓
React WastePickup Component
    ↓
fetch POST /api/pickups
    ↓
Express Route Handler
    ↓
Validate input
    ↓
Generate random location
    ↓
INSERT into pickups table
    ↓
Return pickup object
    ↓
Show success message
    ↓
Clear form
```

---

## File Organization

```
waste-management-project/
│
├── Frontend (React)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.js
│   │   │   ├── Footer.js
│   │   │   ├── Home.js
│   │   │   ├── SignIn.js
│   │   │   ├── SignUp.js
│   │   │   ├── ForgotPassword.js
│   │   │   ├── Dashboard.js
│   │   │   ├── WastePickup.js
│   │   │   └── Complaints.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── stylesheet.css
│   │
│   ├── public/
│   │   └── index.html
│   │
│   └── Webpack Config
│       └── webpack.config.cjs
│
├── Backend (Express/Node)
│   ├── server.js (Main API server)
│   │
│   └── config/
│       ├── database.js (PostgreSQL connection)
│       └── initDb.js (Table initialization)
│
├── Configuration
│   ├── .env (Environment variables)
│   ├── .gitignore
│   ├── babel.config.cjs
│   └── package.json
│
└── Documentation
    ├── QUICKSTART.md
    ├── API_DOCS.md
    ├── POSTGRES_SETUP.md
    ├── SETUP_COMPLETE.md
    └── api-test.sh
```

---

## Technology Stack

### Frontend
- **React 19** - UI library
- **React Router v7** - Client-side routing
- **Webpack 5** - Module bundler
- **Babel** - JavaScript transpiler
- **CSS** - Styling

### Backend
- **Express.js** - Web framework
- **Node.js** - Runtime
- **PostgreSQL** - Database
- **pg** - PostgreSQL driver
- **dotenv** - Environment management

### Development
- **npm** - Package manager
- **concurrently** - Run multiple processes

---

## API Request/Response Examples

### Request
```
POST /api/pickups
Content-Type: application/json

{
  "userId": 1,
  "type": "organic",
  "date": "2026-04-15",
  "notes": "Please ring doorbell"
}
```

### Response
```
HTTP 201 Created
Content-Type: application/json

{
  "id": 1,
  "userId": 1,
  "type": "organic",
  "date": "2026-04-15",
  "notes": "Please ring doorbell",
  "lat": 1.285,
  "lng": 36.835,
  "createdAt": "2026-03-27T12:00:00Z"
}
```

---

## Security Architecture

```
┌─────────────────┐
│  HTTPS/TLS      │
│  (Production)   │
└────────┬────────┘
         │
┌────────▼──────────┐
│   CORS Policy     │
│  (Configured)     │
└────────┬──────────┘
         │
┌────────▼────────────────┐
│  Request Validation     │
│  (Input checking)       │
└────────┬─────────────────┘
         │
┌────────▼──────────────────┐
│ SQL Parameterized Queries │
│ (Prevents SQL injection)  │
└────────┬─────────────────┘
         │
┌────────▼──────────────────┐
│  PostgreSQL Database      │
│  (Secure connection)      │
└──────────────────────────┘
```

---

## Database Relationships

```
┌─────────────┐
│   Users     │
├─────────────┤
│ id (PK)     │
│ name        │
│ email       │
│ password    │
│ created_at  │
└──────┬──────┘
       │ (1:N)
       │
┌──────┴──────────┐
│                 │
▼                 ▼
┌──────────────┐  ┌──────────────┐
│   Pickups    │  │  Complaints  │
├──────────────┤  ├──────────────┤
│ id (PK)      │  │ id (PK)      │
│ user_id (FK) │  │ user_id (FK) │
│ type         │  │ type         │
│ date         │  │ details      │
│ notes        │  │ status       │
│ location_*   │  │ created_at   │
│ created_at   │  └──────────────┘
└──────────────┘
```

---

## Environment Configuration

```
Development (localhost)
├─ Frontend: 3006
├─ Backend: 5000
├─ Database: 5432
└─ NODE_ENV: development

Production (Deployed)
├─ Frontend: (Domain URL)
├─ Backend: (API URL)
├─ Database: (RDS/Cloud DB)
└─ NODE_ENV: production
```

---

## Performance Considerations

1. **Database Indexing**: Add indexes on frequently queried columns (email, user_id)
2. **Connection Pooling**: Already implemented via `pg.Pool`
3. **Caching**: Can add Redis for session caching
4. **Compression**: Webpack bundles are minified
5. **Lazy Loading**: React components can be code-split

---

## Scalability Path

```
Current (Single Server)
└─ React App (Port 3006)
└─ Express API (Port 5000)
└─ PostgreSQL (Port 5432)

         │
         ▼

Phase 1 (Containerized)
└─ Docker containers
└─ Docker Compose
└─ PostgreSQL in Docker

         │
         ▼

Phase 2 (Microservices)
└─ Separate Auth Service
└─ Pickup Service
└─ Complaint Service
└─ Shared Database

         │
         ▼

Phase 3 (Cloud)
└─ AWS/Azure/GCP
└─ Load Balancer
└─ RDS Database
└─ CDN for Frontend
```

---

**This architecture supports the current requirements and provides a foundation for future scaling.**
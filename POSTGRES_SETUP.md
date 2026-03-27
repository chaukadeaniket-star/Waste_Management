# Waste Management Project - PostgreSQL Setup Guide

## Prerequisites

- Node.js (v18 or later)
- PostgreSQL (v12 or later)
- npm

## Installation Steps

### 1. Install PostgreSQL

#### Windows
- Download from: https://www.postgresql.org/download/windows/
- During installation, remember the password you set for the `postgres` user
- Keep the default port (5432)

#### macOS
```bash
brew install postgresql
brew services start postgresql
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### 2. Create Database

Open PostgreSQL terminal and run:

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE waste_management;

# Exit
\q
```

### 3. Environment Configuration

The `.env` file is already configured with default values:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=waste_management
DB_USER=postgres
DB_PASSWORD=postgres
PORT=5000
NODE_ENV=development
```

**If your PostgreSQL password is different**, update it in `.env`

### 4. Install Dependencies

```bash
npm install
```

### 5. Run the Application

**Backend only:**
```bash
npm run server
```

**Frontend only:**
```bash
npm start
```

**Both together:**
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/signup` - Register new user
- `POST /api/signin` - Login user
- `POST /api/forgot-password` - Send password reset

### Pickups
- `GET /api/pickups/:userId` - Get user's pickups
- `POST /api/pickups` - Create new pickup request

### Complaints
- `GET /api/complaints/:userId` - Get user's complaints
- `POST /api/complaints` - Submit complaint

### Health
- `GET /api/health` - Check server status

## Database Schema

### Users Table
```sql
- id (Primary Key)
- name (VARCHAR)
- email (VARCHAR, Unique)
- password (VARCHAR)
- created_at (Timestamp)
```

### Pickups Table
```sql
- id (Primary Key)
- user_id (Foreign Key → users)
- type (VARCHAR)
- date (DATE)
- notes (TEXT)
- location_lat (DECIMAL)
- location_lng (DECIMAL)
- created_at (Timestamp)
```

### Complaints Table
```sql
- id (Primary Key)
- user_id (Foreign Key → users)
- type (VARCHAR)
- details (TEXT)
- status (VARCHAR)
- created_at (Timestamp)
```

## Troubleshooting

### PostgreSQL connection error
1. Check PostgreSQL is running
2. Verify credentials in `.env` match your PostgreSQL setup
3. Check database `waste_management` exists

### Port already in use
- Change `PORT` in `.env` file
- Or kill existing process: `lsof -i :5000` (macOS/Linux) or `netstat -ano | findstr :5000` (Windows)

### Module not found errors
```bash
npm install
npm install pg dotenv --save
npm install --save-dev concurrently
```

## Production Recommendations

1. **Hash Passwords**: Use bcryptjs for password hashing
2. **Use JWT**: Implement JWT tokens for authentication
3. **Environment Variables**: Never commit `.env` to version control
4. **Database Backups**: Set up regular PostgreSQL backups
5. **Rate Limiting**: Implement rate limiting on API endpoints
6. **HTTPS**: Use HTTPS in production
7. **Input Validation**: Add validation middleware for all inputs

## Support

For issues or questions, check the project documentation or create an issue in the repository.
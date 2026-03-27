# Smart Municipal Waste Management - Quick Start Guide

## 🚀 Getting Started

### System Requirements
- Node.js v18+
- PostgreSQL v12+
- npm

---

## 📦 Quick Setup (3 Steps)

### Step 1: Install PostgreSQL

**Windows:**
- Download: https://www.postgresql.org/download/windows/
- Run installer with default settings
- Note: Default password is usually `postgres`

**macOS:**
```bash
brew install postgresql
brew services start postgresql
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### Step 2: Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Run these commands:
CREATE DATABASE waste_management;
\q
```

### Step 3: Start the Application

```bash
# Install dependencies
npm install

# Start backend and frontend
npm run dev

# Or run separately:
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm start
```

---

## 🌐 Access the Application

- **Frontend:** http://localhost:3006
- **Backend:** http://localhost:5000
- **API Health:** http://localhost:5000/api/health

---

## 📝 First Steps

1. Open http://localhost:3006 in your browser
2. Click "Create Account" to register
3. Enter your details and sign up
4. Once logged in, try:
   - **Dashboard** - View your profile and requests
   - **Waste Pickup** - Schedule a waste pickup
   - **Complaints** - File a complaint

---

## 🔧 Configuration

Edit `.env` file if needed:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=waste_management
DB_USER=postgres
DB_PASSWORD=postgres    # Change if different

# Server
PORT=5000
NODE_ENV=development
```

---

## 🧪 Test the API

### Using Postman or cURL

**Sign Up:**
```bash
curl -X POST http://localhost:5000/api/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

**Sign In:**
```bash
curl -X POST http://localhost:5000/api/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

Or run the test script:
```bash
bash api-test.sh
```

---

## 📚 Project Structure

```
waste-management-project/
├── src/
│   ├── components/          # React components
│   ├── App.js              # Main app component
│   └── index.js            # React entry point
├── config/
│   ├── database.js         # PostgreSQL connection
│   └── initDb.js           # Database initialization
├── public/
│   └── index.html          # HTML template
├── server.js               # Express backend
├── webpack.config.cjs      # Webpack configuration
├── .env                    # Environment variables
├── API_DOCS.md            # API documentation
├── POSTGRES_SETUP.md      # PostgreSQL guide
└── package.json           # Dependencies
```

---

## 🛑 Troubleshooting

### PostgreSQL Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution:**
1. Check PostgreSQL is running
2. Verify credentials in `.env`
3. Ensure `waste_management` database exists

### Port Already in Use
```
Error: listen EADDRINUSE
```

**Solution:**
- Change `PORT` in `.env` or webpack config
- Or kill existing process: `lsof -i :5000` (macOS/Linux)

### Cannot Find Module
```
Module not found: 'pg' or 'dotenv'
```

**Solution:**
```bash
npm install
npm install pg dotenv --save
npm install --save-dev concurrently
```

---

## 📖 Documentation

- **API Endpoints:** See `API_DOCS.md`
- **Database Schema:** See `POSTGRES_SETUP.md`
- **React Components:** See individual component files in `src/components/`

---

## 🎯 Common Tasks

### View Database Contents

```bash
psql -U postgres -d waste_management

# View all users
SELECT * FROM users;

# View all pickups
SELECT * FROM pickups;

# View all complaints
SELECT * FROM complaints;

# Exit
\q
```

### Reset Database

```bash
psql -U postgres

DROP DATABASE waste_management;
CREATE DATABASE waste_management;
\q

# Then restart the app to reinitialize tables
npm run server
```

### Stop the Application

```bash
# Kill all Node processes
# Windows: Ctrl+C in terminal
# macOS/Linux: Ctrl+C or use 'killall node'
```

---

## 🚀 Next Steps

- Implement JWT authentication
- Add email verification
- Hash passwords with bcryptjs
- Add payment integration
- Deploy to production

---

## 📞 Support

For issues:
1. Check the troubleshooting section
2. Review API_DOCS.md and POSTGRES_SETUP.md
3. Check browser console for frontend errors
4. Check terminal output for backend errors

---

## 📜 License

ISC

---

**Happy Coding! 🎉**
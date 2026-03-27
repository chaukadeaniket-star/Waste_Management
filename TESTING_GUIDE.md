# Complete Testing Guide

## Pre-Testing Setup

### Start All Services
```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend (from project root)
npm start

# Open Browser
# Frontend: http://localhost:3006
# Backend: http://localhost:5000/api/health
```

## ✅ Test 1: User Registration (Signup)

### Valid Signup
```bash
curl -X POST http://localhost:5000/api/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

**Expected Response:**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "signedIn": true,
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Test Invalid Inputs

**Test: Password too short (< 8 chars)**
```bash
curl -X POST http://localhost:5000/api/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane",
    "email": "jane@example.com",
    "password": "123"
  }'
```
**Expected:** 400 error with validation message

**Test: Invalid email**
```bash
curl -X POST http://localhost:5000/api/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Bob",
    "email": "not-an-email",
    "password": "ValidPass123"
  }'
```
**Expected:** 400 error - invalid email format

**Test: Name too short (< 2 chars)**
```bash
curl -X POST http://localhost:5000/api/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "A",
    "email": "test@example.com",
    "password": "ValidPass123"
  }'
```
**Expected:** 400 error - name too short

## ✅ Test 2: User Login (Signin)

### Valid Login
```bash
curl -X POST http://localhost:5000/api/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

**Expected Response:**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "signedIn": true,
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Test Invalid Credentials

**Test: Wrong password**
```bash
curl -X POST http://localhost:5000/api/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "WrongPassword123"
  }'
```
**Expected:** 401 error - invalid credentials

**Test: Nonexistent email**
```bash
curl -X POST http://localhost:5000/api/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "doesntexist@example.com",
    "password": "AnyPassword123"
  }'
```
**Expected:** 401 error - invalid credentials

## ✅ Test 3: Rate Limiting (DDoS Prevention)

### Test Auth Rate Limiting (5 requests per 15 min)

```bash
# Run this script - should fail on 6th request
for i in {1..6}; do
  echo "=== Request $i ==="
  curl -X POST http://localhost:5000/api/signin \
    -H "Content-Type: application/json" \
    -d '{"email":"john@example.com","password":"WrongPassword"}'
  echo "\n"
  sleep 1
done
```

**Expected:** 
- Requests 1-5: 401 Unauthorized (invalid credentials)
- Request 6: **429 Too Many Requests** (rate limited)

### Test General Rate Limiting (100 requests per 15 min)

```bash
# Test with a valid endpoint
for i in {1..105}; do
  curl -X GET http://localhost:5000/api/pickups/1 > /dev/null 2>&1
  if [ $((i % 10)) -eq 0 ]; then
    echo "Completed $i requests"
  fi
done
```

**Expected:** After ~100 requests, get 429 Too Many Requests

## ✅ Test 4: Input Validation

### Test SQL Injection Prevention

**Test: Email with SQL**
```bash
curl -X POST http://localhost:5000/api/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com'; DROP TABLE users; --",
    "password": "test"
  }'
```
**Expected:** 400 error - invalid email format (SQL safely rejected)

**Test: Password with special characters (safe)**
```bash
curl -X POST http://localhost:5000/api/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "P@$$w0rd!#2024"
  }'
```
**Expected:** 201 Created - special characters allowed in password

### Test Pickup Validation

**Test: Invalid pickup type**
```bash
curl -X POST http://localhost:5000/api/pickups \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "type": "invalid_type",
    "date": "2024-12-20"
  }'
```
**Expected:** 400 error - type must be one of: organic, paper, plastic, metal

**Test: Valid pickup**
```bash
curl -X POST http://localhost:5000/api/pickups \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "type": "organic",
    "date": "2024-12-20",
    "notes": "Please pick up in the afternoon"
  }'
```
**Expected:** 201 Created with pickup details

### Test Complaint Validation

**Test: Details too short (< 10 chars)**
```bash
curl -X POST http://localhost:5000/api/complaints \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "type": "collection",
    "details": "Bad"
  }'
```
**Expected:** 400 error - details must be at least 10 characters

**Test: Valid complaint**
```bash
curl -X POST http://localhost:5000/api/complaints \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "type": "service",
    "details": "The garbage truck came too early this morning causing inconvenience"
  }'
```
**Expected:** 201 Created with complaint details

## ✅ Test 5: Password Security (Hashing)

### Verify Passwords Are Hashed

1. Sign up a new user:
```bash
curl -X POST http://localhost:5000/api/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Hash Test",
    "email": "hashtest@example.com",
    "password": "TestPassword123"
  }'
```

2. Check database directly:
```bash
# Connect to PostgreSQL
psql -U postgres -d waste_management

# Query the users table
SELECT email, password FROM users WHERE email = 'hashtest@example.com';
```

**Expected:** 
- Password should be long hashed string like: `$2a$10$...` (bcryptjs hash)
- NOT the original password "TestPassword123"

### Verify Hash is Unique (Salt)

Create second user with same password:
```bash
curl -X POST http://localhost:5000/api/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Hash Test 2",
    "email": "hashtest2@example.com",
    "password": "TestPassword123"
  }'
```

Check database:
```sql
SELECT email, password FROM users 
WHERE email IN ('hashtest@example.com', 'hashtest2@example.com');
```

**Expected:** Same password but different hashes (due to salt)
```
hashtest@example.com    | $2a$10$aaa...
hashtest2@example.com   | $2a$10$bbb...
```

## ✅ Test 6: UI Testing (Browser)

### Test 1: Signup Flow
1. Visit http://localhost:3006
2. Click "Sign Up"
3. Enter valid details:
   - Name: "Test User"
   - Email: "testuser@example.com"
   - Password: "ValidationTest123"
4. Click Submit
5. **Expected:** Redirected to Dashboard, shows user name

### Test 2: Signin Flow
1. Go to http://localhost:3006
2. Click "Sign In"
3. Enter credentials from Test 1
4. Click Submit
5. **Expected:** Redirected to Dashboard, shows pickups/complaints

### Test 3: Dashboard Display
1. After signin, Dashboard should show:
   - Welcome message with user name
   - "Your Pickups" section (empty or with data)
   - "Your Complaints" section (empty or with data)
   - Error message if backend not running

### Test 4: Create Pickup
1. Click "Waste Pickup"
2. Fill form:
   - Type: "Organic"
   - Date: Pick any future date
   - Notes: "Test pickup request"
3. Click Submit
4. **Expected:** Success message, pickup appears in Dashboard

### Test 5: File Complaint
1. Click "Complaints"
2. Fill form:
   - Type: "Service"
   - Details: "Test complaint with sufficient detail"
3. Click Submit
4. **Expected:** Success message, complaint appears in Dashboard

### Test 6: Logout
1. Click "Logout" button
2. **Expected:** Redirected to home page, session cleared

## 🧪 Browser DevTools Testing

### Check Network Requests
1. Open DevTools: `F12`
2. Go to Network tab
3. Signup/Signin

**Expected:**
- Request to `POST /api/signup` or `/api/signin`
- Response includes `token` in JSON
- Status: 200 or 201

### Check LocalStorage
1. Open DevTools: `F12`
2. Go to Application → LocalStorage
3. After signin, should see:
   - `user` object with: id, name, email, signedIn (true), token
   - Shows token is stored for authentication

### Check Console (Network Errors)
1. Close backend server
2. Try Dashboard
3. **Expected:** Error message "Failed to load pickups: Backend server not running"
4. Check console for network error

## 📊 Success Criteria Checklist

- [ ] ✅ Signup validates all fields (email, password, name)
- [ ] ✅ Passwords are hashed (not plain text in DB)
- [ ] ✅ Signin with wrong password fails (401)
- [ ] ✅ Signin with correct password succeeds (token returned)
- [ ] ✅ Rate limiting kicks in on 6th auth request (429)
- [ ] ✅ Invalid inputs rejected before database (400)
- [ ] ✅ SQL injection attempts fail safely (400)
- [ ] ✅ Pickup type validation works (only 4 valid types)
- [ ] ✅ Complaint detail length validated (min 10 chars)
- [ ] ✅ Dashboard shows user data after login
- [ ] ✅ Dashboard shows error when backend down
- [ ] ✅ Different passwords have different hashes (salt)
- [ ] ✅ Token stored in localStorage after signin
- [ ] ✅ Logout clears session

## 🔍 Troubleshooting

### "Backend server not running" in Dashboard
- Ensure `npm run server` is running in Terminal 1
- Check port 5000: `netstat -an | findstr 5000` (Windows)

### Signup/Signin returns 400
- Check validation error in response
- Common issues:
  - Password < 8 chars
  - Email invalid format
  - Name < 2 chars

### Rate limit not working
- Ensure requests are within 15-min window
- Check same IP address (localhost)
- Reset by waiting 15 minutes or restart server

### Password validation fails
- Must be exactly 8+ characters
- No special character restrictions
- Case-sensitive

---

**All tests passing?** → Ready for deployment! 🚀

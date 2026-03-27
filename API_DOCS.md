# Smart Municipal Waste Management - API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication

Currently using basic authentication (email/password). In production, implement JWT tokens.

All requests should include `Content-Type: application/json` header.

---

## Endpoints

### 1. Health Check
**GET** `/api/health`

Check if the server is running.

**Response:**
```json
{
  "status": "Server is running"
}
```

---

### 2. User Authentication

#### Sign Up
**POST** `/api/signup`

Register a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response (201):**
```json
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "created_at": "2026-03-27T12:00:00Z"
  }
}
```

**Error Response (400):**
```json
{
  "error": "User already exists"
}
```

---

#### Sign In
**POST** `/api/signin`

Authenticate user with email and password.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response (200):**
```json
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "created_at": "2026-03-27T12:00:00Z"
  }
}
```

**Error Response (401):**
```json
{
  "error": "Invalid credentials"
}
```

---

#### Forgot Password
**POST** `/api/forgot-password`

Request password reset email.

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

**Success Response (200):**
```json
{
  "message": "Password reset email sent"
}
```

**Error Response (404):**
```json
{
  "error": "User not found"
}
```

---

### 3. Waste Pickups

#### Get User Pickups
**GET** `/api/pickups/:userId`

Retrieve all pickup requests for a user.

**Query Parameters:** None

**Success Response (200):**
```json
[
  {
    "id": 1,
    "userId": 1,
    "type": "organic",
    "date": "2026-04-15",
    "notes": "Please ring the doorbell",
    "lat": 1.285,
    "lng": 36.835,
    "createdAt": "2026-03-27T12:00:00Z"
  }
]
```

---

#### Create Pickup Request
**POST** `/api/pickups`

Submit a new waste pickup request.

**Request Body:**
```json
{
  "userId": 1,
  "type": "organic",
  "date": "2026-04-15",
  "notes": "Please ring the doorbell"
}
```

**Success Response (201):**
```json
{
  "id": 1,
  "userId": 1,
  "type": "organic",
  "date": "2026-04-15",
  "notes": "Please ring the doorbell",
  "lat": 1.285,
  "lng": 36.835,
  "createdAt": "2026-03-27T12:00:00Z"
}
```

**Pickup Types:**
- `organic` - Organic waste
- `recyclable` - Recyclable materials
- `hazardous` - Hazardous waste
- `e-waste` - Electronic waste

---

### 4. Complaints

#### Get User Complaints
**GET** `/api/complaints/:userId`

Retrieve all complaints submitted by a user.

**Success Response (200):**
```json
[
  {
    "id": 1,
    "userId": 1,
    "type": "missed-pickup",
    "details": "Garbage not picked up on scheduled date",
    "status": "pending",
    "createdAt": "2026-03-27T12:00:00Z"
  }
]
```

---

#### Create Complaint
**POST** `/api/complaints`

Submit a new complaint about waste management issues.

**Request Body:**
```json
{
  "userId": 1,
  "type": "missed-pickup",
  "details": "Garbage not picked up on scheduled date"
}
```

**Success Response (201):**
```json
{
  "id": 1,
  "userId": 1,
  "type": "missed-pickup",
  "details": "Garbage not picked up on scheduled date",
  "status": "pending",
  "createdAt": "2026-03-27T12:00:00Z"
}
```

**Complaint Types:**
- `missed-pickup` - Pickup was not collected as scheduled
- `overflowing-bin` - Waste bin is overflowing
- `illegal-dumping` - Illegal dumping reported
- `other` - Other issues

**Complaint Status:**
- `pending` - New complaint, not yet reviewed
- `in-progress` - Being addressed
- `resolved` - Issue resolved

---

## Error Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid input or missing required fields |
| 401 | Unauthorized - Invalid credentials |
| 404 | Not Found - Resource not found |
| 500 | Internal Server Error - Server error |

---

## Common Error Responses

**Missing Required Fields:**
```json
{
  "error": "Name, email, and password are required"
}
```

**Database Error:**
```json
{
  "error": "Failed to create user"
}
```

**Not Found:**
```json
{
  "error": "Endpoint not found"
}
```

---

## Usage Examples

### Using fetch (JavaScript)

**Sign Up:**
```javascript
fetch('http://localhost:5000/api/signup', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123'
  })
})
.then(response => response.json())
.then(data => console.log(data));
```

**Create Pickup:**
```javascript
fetch('http://localhost:5000/api/pickups', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    userId: 1,
    type: 'organic',
    date: '2026-04-15',
    notes: 'Please ring the doorbell'
  })
})
.then(response => response.json())
.then(data => console.log(data));
```

---

## Database Schema

See `POSTGRES_SETUP.md` for detailed database schema information.

---

## Security Notes

⚠️ **Important for Production:**

1. **Password Hashing** - Currently passwords are stored as plain text. Use `bcryptjs` for hashing
2. **JWT Tokens** - Replace basic auth with JWT for better security
3. **HTTPS** - Always use HTTPS in production
4. **Rate Limiting** - Implement rate limiting to prevent abuse
5. **Input Validation** - Add comprehensive validation and sanitization
6. **CORS** - Configure CORS properly for specific domains
7. **SQL Injection** - Using parameterized queries (already implemented with pg library)

---

## Rate Limits

Currently no rate limiting. Recommended: 100 requests per minute per IP

---

## Changelog

### v1.0.0 (2026-03-27)
- Initial API release with PostgreSQL integration
- User authentication (signup, signin, forgot password)
- Waste pickup management
- Complaint filing system
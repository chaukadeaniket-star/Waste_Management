import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import { query } from './config/database.js';
import initializeDatabase from './config/initDb.js';
import {
  hashPassword,
  comparePassword,
  generateToken,
  authenticateToken
} from './config/security.js';
import {
  signupSchema,
  signinSchema,
  pickupSchema,
  complaintSchema,
  forgotPasswordSchema,
  validate
} from './config/validation.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // Stricter limit for auth endpoints
  message: 'Too many login attempts, please try again later.'
});

app.use('/api/', limiter);
app.use('/api/signup', authLimiter);
app.use('/api/signin', authLimiter);

// Initialize database on startup
const startServer = async () => {
  try {
    await initializeDatabase();
    console.log('✅ Connected to PostgreSQL');
  } catch (error) {
    console.error('⚠️  Database connection failed:', error.message);
    console.log('⚠️  Server will run without database connectivity');
    console.log('⚠️  Database features will not work until PostgreSQL is configured');
  }
};

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

// Sign Up
app.post('/api/signup', validate(signupSchema), async (req, res) => {
  try {
    const { name, email, password } = req.validatedData;

    // Check if user exists
    const existingUser = await query('SELECT * FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create new user
    const result = await query(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email, created_at',
      [name, email, hashedPassword]
    );

    const user = result.rows[0];
    const token = generateToken(user);

    res.status(201).json({
      user: {
        ...user,
        signedIn: true
      },
      token
    });
  } catch (error) {
    console.error('Sign up error:', error);
    res.status(500).json({ error: 'Failed to create account' });
  }
});

// Sign In
app.post('/api/signin', validate(signinSchema), async (req, res) => {
  try {
    const { email, password } = req.validatedData;

    const result = await query(
      'SELECT id, name, email, password FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = result.rows[0];
    const passwordMatch = await comparePassword(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken(user);

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        signedIn: true
      },
      token
    });
  } catch (error) {
    console.error('Sign in error:', error);
    res.status(500).json({ error: 'Sign in failed' });
  }
});

// Forgot Password
app.post('/api/forgot-password', validate(forgotPasswordSchema), async (req, res) => {
  try {
    const { email } = req.validatedData;

    const result = await query('SELECT id FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      // Don't reveal if email exists
      return res.json({ message: 'If email exists, password reset link has been sent' });
    }

    // In production, send actual reset email
    res.json({ message: 'Password reset email sent' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Failed to process request' });
  }
});

// Get pickups for a user
app.get('/api/pickups/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await query(
      'SELECT id, user_id as "userId", type, date, notes, location_lat as "lat", location_lng as "lng", created_at as "createdAt" FROM pickups WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get pickups error:', error);
    res.status(500).json({ error: 'Failed to fetch pickups' });
  }
});

// Create pickup
app.post('/api/pickups', validate(pickupSchema), async (req, res) => {
  try {
    const { userId, type, date, notes } = req.validatedData;

    const locationLat = 1.2921 + (Math.random() - 0.5) * 0.15;
    const locationLng = 36.8219 + (Math.random() - 0.5) * 0.15;

    const result = await query(
      'INSERT INTO pickups (user_id, type, date, notes, location_lat, location_lng) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, user_id as "userId", type, date, notes, location_lat as "lat", location_lng as "lng", created_at as "createdAt"',
      [userId, type, date, notes || '', locationLat, locationLng]
    );

    const pickup = result.rows[0];
    res.status(201).json(pickup);
  } catch (error) {
    console.error('Create pickup error:', error);
    res.status(500).json({ error: 'Failed to create pickup request' });
  }
});

// Get complaints for a user
app.get('/api/complaints/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await query(
      'SELECT id, user_id as "userId", type, details, status, created_at as "createdAt" FROM complaints WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get complaints error:', error);
    res.status(500).json({ error: 'Failed to fetch complaints' });
  }
});

// Create complaint
app.post('/api/complaints', validate(complaintSchema), async (req, res) => {
  try {
    const { userId, type, details } = req.validatedData;

    const result = await query(
      'INSERT INTO complaints (user_id, type, details, status) VALUES ($1, $2, $3, $4) RETURNING id, user_id as "userId", type, details, status, created_at as "createdAt"',
      [userId, type, details, 'pending']
    );

    const complaint = result.rows[0];
    res.status(201).json(complaint);
  } catch (error) {
    console.error('Create complaint error:', error);
    res.status(500).json({ error: 'Failed to create complaint' });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
startServer();

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
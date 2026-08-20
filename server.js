import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import jwt from 'jsonwebtoken';
import bcryptjs from 'bcryptjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your_secret_key_change_in_production';

// Multer setup for file uploads
const upload = multer({
  dest: path.join(__dirname, 'uploads'),
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images and PDFs are allowed'));
    }
  },
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database setup
const db = new sqlite3.Database('./data.db', (err) => {
  if (err) console.error('Database error:', err);
  else console.log('✅ Connected to SQLite database');
});

// Initialize database schema
db.serialize(() => {
  // Admin users table
  db.run(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Refund requests table (no user login required)
  db.run(`
    CREATE TABLE IF NOT EXISTS refundRequests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      bookingId TEXT UNIQUE NOT NULL,
      tripCost REAL NOT NULL,
      cashbackAmount REAL NOT NULL,
      paypalEmail TEXT NOT NULL,
      documentPath TEXT,
      status TEXT DEFAULT 'pending',
      submittedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      approvedAt DATETIME,
      notes TEXT
    )
  `);
});

// =====================
// ADMIN ROUTES (Protected with JWT)
// =====================

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.admin = user;
    next();
  });
};

// Admin login
app.post('/api/admin/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  db.get('SELECT * FROM admins WHERE email = ?', [email], (err, admin) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!admin) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Compare password (in production, use proper hashing)
    if (password !== admin.password) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign({ id: admin.id, email: admin.email }, JWT_SECRET, {
      expiresIn: '24h',
    });

    res.json({ success: true, token });
  });
});

// Get all refund requests (admin only)
app.get('/api/admin/refunds', authenticateToken, (req, res) => {
  db.all(
    'SELECT * FROM refundRequests ORDER BY submittedAt DESC',
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(rows);
    }
  );
});

// Get single refund request (admin only)
app.get('/api/admin/refunds/:id', authenticateToken, (req, res) => {
  db.get(
    'SELECT * FROM refundRequests WHERE id = ?',
    [req.params.id],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (!row) {
        return res.status(404).json({ error: 'Refund request not found' });
      }
      res.json(row);
    }
  );
});

// Approve refund request (admin only)
app.put('/api/admin/refunds/:id/approve', authenticateToken, (req, res) => {
  const { notes } = req.body;

  db.run(
    'UPDATE refundRequests SET status = ?, approvedAt = CURRENT_TIMESTAMP, notes = ? WHERE id = ?',
    ['approved', notes || '', req.params.id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to approve refund' });
      }
      res.json({ success: true, message: 'Refund approved' });
    }
  );
});

// Reject refund request (admin only)
app.put('/api/admin/refunds/:id/reject', authenticateToken, (req, res) => {
  const { notes } = req.body;

  db.run(
    'UPDATE refundRequests SET status = ?, notes = ? WHERE id = ?',
    ['rejected', notes || '', req.params.id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to reject refund' });
      }
      res.json({ success: true, message: 'Refund rejected' });
    }
  );
});

// =====================
// PUBLIC ROUTES (No login required)
// =====================

// Submit refund request (public)
app.post('/api/refunds/submit', upload.single('document'), (req, res) => {
  const { name, email, bookingId, tripCost, paypalEmail } = req.body;

  if (!name || !email || !bookingId || !tripCost || !paypalEmail) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const cashbackAmount = parseFloat(tripCost) * 0.1; // 10% cashback
  const documentPath = req.file ? req.file.path : null;

  db.run(
    `INSERT INTO refundRequests (name, email, bookingId, tripCost, cashbackAmount, paypalEmail, documentPath)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [name, email, bookingId, tripCost, cashbackAmount, paypalEmail, documentPath],
    function (err) {
      if (err) {
        return res.status(400).json({ error: 'Booking ID already submitted or database error' });
      }
      res.json({
        success: true,
        requestId: this.lastID,
        message: 'Refund request submitted successfully',
      });
    }
  );
});

// Look up refund request status (public - by name and booking ID)
app.post('/api/refunds/lookup', (req, res) => {
  const { name, bookingId } = req.body;

  if (!name || !bookingId) {
    return res.status(400).json({ error: 'Name and Booking ID required' });
  }

  db.get(
    'SELECT id, name, bookingId, tripCost, cashbackAmount, status, submittedAt, approvedAt FROM refundRequests WHERE name = ? AND bookingId = ?',
    [name, bookingId],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (!row) {
        return res.status(404).json({ error: 'Refund request not found' });
      }
      res.json(row);
    }
  );
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Admin login at http://localhost:${PORT}/admin`);
});

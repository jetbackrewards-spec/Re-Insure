import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Database setup
const db = new sqlite3.Database('./data.db', (err) => {
  if (err) console.error('Database error:', err);
  else console.log('✅ Connected to SQLite database');
});

// Initialize database schema
db.serialize(() => {
  // Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      paypalEmail TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Refund requests table
  db.run(`
    CREATE TABLE IF NOT EXISTS refundRequests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      bookingId TEXT UNIQUE NOT NULL,
      amount REAL NOT NULL,
      status TEXT DEFAULT 'pending',
      documentPath TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(userId) REFERENCES users(id)
    )
  `);

  // Cashback transactions table
  db.run(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      amount REAL NOT NULL,
      type TEXT,
      status TEXT DEFAULT 'completed',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(userId) REFERENCES users(id)
    )
  `);
});

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running!' });
});

// Sign up
app.post('/api/auth/signup', (req, res) => {
  const { email, password, name, paypalEmail } = req.body;

  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  db.run(
    'INSERT INTO users (email, password, name, paypalEmail) VALUES (?, ?, ?, ?)',
    [email, password, name, paypalEmail],
    function (err) {
      if (err) {
        return res.status(400).json({ error: 'Email already exists' });
      }
      res.json({ success: true, userId: this.lastID });
    }
  );
});

// Submit refund request
app.post('/api/refunds/submit', (req, res) => {
  const { userId, bookingId, name, paypalEmail } = req.body;

  const amount = 0; // Placeholder - calculate based on trip cost

  db.run(
    'INSERT INTO refundRequests (userId, bookingId, amount) VALUES (?, ?, ?)',
    [userId, bookingId, amount],
    function (err) {
      if (err) {
        return res.status(400).json({ error: 'Failed to submit refund request' });
      }
      res.json({ success: true, requestId: this.lastID });
    }
  );
});

// Get user refund requests
app.get('/api/refunds/:userId', (req, res) => {
  const { userId } = req.params;

  db.all(
    'SELECT * FROM refundRequests WHERE userId = ? ORDER BY createdAt DESC',
    [userId],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(rows);
    }
  );
});

// Get user cashback balance
app.get('/api/cashback/:userId', (req, res) => {
  const { userId } = req.params;

  db.get(
    'SELECT COALESCE(SUM(amount), 0) as balance FROM transactions WHERE userId = ? AND status = "completed"',
    [userId],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(row);
    }
  );
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

// users.routes.js
const express = require('express');
const bcrypt = require('bcrypt');
const db = require('./db');
const authenticate = require('./auth.middleware');
const authorizeRoles = require('./role.middleware');

const router = express.Router();
const jwt = require('jsonwebtoken');

// ===== POST login =====
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Missing credentials' });
  }

  const sql = 'SELECT * FROM users WHERE username = ?';
  db.query(sql, [username], async (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error' });

    if (results.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = results[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      message: 'Login successful',
      token
    });
  });
});

// ===== POST register a new user =====
router.post('/register', async (req, res) => {
  const { username, password, role, department } = req.body;

  // 1. Basic validation
  if (!username || !password || !role) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  // 2. Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // 3. Save user
  const sql = `
    INSERT INTO users (username, password_hash, role, department)
    VALUES (?, ?, ?, ?)
  `;

  db.query(sql, [username, hashedPassword, role, department], (err) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'Username already exists' });
      }
      return res.status(500).json({ message: 'Database error' });
    }

    res.status(201).json({ message: 'User registered successfully' });
  });
});

// ===== GET all users (realadmin only) =====
router.get('/realadmin', authenticate, authorizeRoles('realadmin'), (req, res) => {
  const sql = 'SELECT id, username, role, department FROM users';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    res.json(results);
  });
});

// ===== GET single user (ownership or realadmin) =====
router.get('/:id', authenticate, (req, res) => {
  const { id } = req.params;
  const { userId, role } = req.user;

  // Normal users can only access their own ID
  if (role !== 'realadmin' && parseInt(userId) !== parseInt(id)) {
    return res.status(403).json({ message: 'Forbidden: not your resource' });
  }

  const sql = 'SELECT id, username, role, department FROM users WHERE id = ?';
  db.query(sql, [id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (results.length === 0) return res.status(404).json({ message: 'User not found' });
    res.json(results[0]);
  });
});

// ===== DELETE user (realadmin only) =====
router.delete('/:id', authenticate, authorizeRoles('realadmin'), (req, res) => {
  const { id } = req.params;
  const sql = 'DELETE FROM users WHERE id = ?';
  db.query(sql, [id], (err) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    res.json({ message: 'User deleted successfully' });
  });
});

module.exports = router;

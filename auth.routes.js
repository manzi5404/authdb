const express = require('express');
const bcrypt = require('bcrypt');
const db = require('./db');

const router = express.Router();

module.exports = router;

const jwt = require('jsonwebtoken');

router.post('/login', (req, res) => {
  const { username, password } = req.body;

  // 1. Validate input
  if (!username || !password) {
    return res.status(400).json({ message: 'Missing credentials' });
  }

  // 2. Fetch user
  const sql = `
    SELECT id, username, password_hash, role, department
    FROM users
    WHERE username = ?
  `;

  db.query(sql, [username], async (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }

    // 3. User not found
    if (results.length === 0) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    const user = results[0];

    // 4. Compare password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    // 5. Create JWT
    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
        department: user.department
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    // 6. Send token
    res.status(200).json({
      message: 'Login successful',
      token
    });
  });
});

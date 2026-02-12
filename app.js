require('dotenv').config();
const express = require('express');

const app = express(); // ← app MUST be created first

// middleware
app.use(express.json());

// routes
const userRoutes = require('./users.routes');
app.use('/api/users', userRoutes);

// server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
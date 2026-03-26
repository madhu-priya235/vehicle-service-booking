const express = require('express');
const { readDB } = require('../db');
const { authMiddleware, roleGuard } = require('./utils');

const router = express.Router();

// Admin: list users
router.get('/users', authMiddleware, roleGuard(['admin']), (req, res) => {
  const db = readDB();
  const users = db.users.map(u => ({ id: u.id, name: u.name, email: u.email, role: u.role, contact: u.contact }));
  res.json(users);
});

module.exports = router;

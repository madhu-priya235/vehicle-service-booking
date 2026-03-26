const express = require('express');
const shortid = require('shortid');
const { readDB, writeDB } = require('../db');
const { authMiddleware, roleGuard } = require('./utils');

const router = express.Router();

router.post('/', authMiddleware, (req, res) => {
  const { bookingId, rating, comment } = req.body;
  if (!bookingId || typeof rating !== 'number') return res.status(400).json({ error: 'Missing fields' });
  const db = readDB();
  const f = { id: shortid.generate(), bookingId, userId: req.user.id, rating, comment: comment || '', createdAt: new Date().toISOString() };
  db.feedback.push(f);
  writeDB(db);
  res.json(f);
});

// Get feedback for current user
router.get('/user', authMiddleware, (req, res) => {
  const db = readDB();
  const list = db.feedback.filter(f => f.userId === req.user.id);
  res.json(list);
});

// Admin: get all feedback
router.get('/all', authMiddleware, roleGuard(['admin']), (req, res) => {
  const db = readDB();
  res.json(db.feedback || []);
});

module.exports = router;

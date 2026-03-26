const express = require('express');
const shortid = require('shortid');
const { readDB, writeDB } = require('../db');
const { authMiddleware } = require('./utils');

const router = express.Router();

router.post('/', authMiddleware, (req, res) => {
  const { registrationNumber, model, type } = req.body;
  if (!registrationNumber || !model || !type) return res.status(400).json({ error: 'Missing fields' });
  const db = readDB();
  const vehicle = { id: shortid.generate(), userId: req.user.id, registrationNumber, model, type, lastServiceDate: null };
  db.vehicles.push(vehicle);
  writeDB(db);
  res.json(vehicle);
});

router.get('/', authMiddleware, (req, res) => {
  const db = readDB();
  const my = db.vehicles.filter(v => v.userId === req.user.id);
  res.json(my);
});

module.exports = router;

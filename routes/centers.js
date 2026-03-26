const express = require('express');
const shortid = require('shortid');
const { readDB, writeDB } = require('../db');
const { authMiddleware, roleGuard } = require('./utils');

const router = express.Router();

// Public: list centers
router.get('/', (req, res) => {
  const db = readDB();
  const { approved } = req.query;
  let centers = db.centers || [];
  if (typeof approved !== 'undefined') {
    const want = approved === 'true';
    centers = centers.filter(c => !!c.approved === want);
  }
  res.json(centers);
});

// Register a center (garage) - only a user with role 'garage' can create
router.post('/', authMiddleware, roleGuard(['garage', 'admin']), (req, res) => {
  const { name, address, contact, serviceTypes, priceList, availableSlots } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const db = readDB();
  const center = {
    id: shortid.generate(),
    ownerId: req.user.id,
    name,
    address: address || '',
    contact: contact || '',
    serviceTypes: serviceTypes || [],
    priceList: priceList || {},
    availableSlots: availableSlots || [],
    // if an admin creates the center, mark it approved immediately
    approved: req.user && req.user.role === 'admin' ? true : false
  };
  db.centers.push(center);
  writeDB(db);
  res.json(center);
});

// Update a center (admin or owner can update; admin can approve)
router.put('/:id', authMiddleware, (req, res) => {
  const db = readDB();
  const center = db.centers.find(c => c.id === req.params.id);
  if (!center) return res.status(404).json({ error: 'Center not found' });
  // only admin or owner can update
  if (req.user.role !== 'admin' && center.ownerId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
  const { name, address, contact, serviceTypes, priceList, availableSlots, approved } = req.body;
  if (name) center.name = name;
  if (address) center.address = address;
  if (contact) center.contact = contact;
  if (serviceTypes) center.serviceTypes = serviceTypes;
  if (priceList) center.priceList = priceList;
  if (availableSlots) center.availableSlots = availableSlots;
  if (typeof approved !== 'undefined' && req.user.role === 'admin') center.approved = !!approved;
  writeDB(db);
  res.json(center);
});

module.exports = router;

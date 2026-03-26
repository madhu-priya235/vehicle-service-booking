const express = require('express');
const shortid = require('shortid');
const { readDB, writeDB } = require('../db');
const { authMiddleware, roleGuard } = require('./utils');

const router = express.Router();

// Create booking (customer)
router.post('/', authMiddleware, roleGuard(['customer']), (req, res) => {
  const { vehicleId, centerId, serviceType, date, timeSlot } = req.body;
  if (!vehicleId || !centerId || !serviceType || !date || !timeSlot) return res.status(400).json({ error: 'Missing fields' });
  const db = readDB();
  const booking = {
    id: shortid.generate(),
    userId: req.user.id,
    vehicleId,
    centerId,
    serviceType,
    date,
    timeSlot,
    status: 'Pending',
    remarks: ''
  };
  db.bookings.push(booking);
  writeDB(db);
  res.json(booking);
});

// Get bookings for a customer
router.get('/user', authMiddleware, (req, res) => {
  const db = readDB();
  const list = db.bookings.filter(b => b.userId === req.user.id);
  res.json(list);
});

// Get bookings for a center (garage owner)
router.get('/center/:centerId', authMiddleware, roleGuard(['garage','admin']), (req, res) => {
  const db = readDB();
  const list = db.bookings.filter(b => b.centerId === req.params.centerId);
  res.json(list);
});

// Get bookings for centers owned by current garage owner
router.get('/owner', authMiddleware, roleGuard(['garage','admin']), (req, res) => {
  const db = readDB();
  // find centers owned by this user
  const myCenters = db.centers.filter(c => c.ownerId === req.user.id).map(c => c.id);
  const list = db.bookings.filter(b => myCenters.includes(b.centerId));
  res.json(list);
});

// Admin: get all bookings
router.get('/all', authMiddleware, roleGuard(['admin']), (req, res) => {
  const db = readDB();
  res.json(db.bookings || []);
});

// Update booking status (garage)
router.put('/:id/status', authMiddleware, roleGuard(['garage','admin']), (req, res) => {
  const { status, remarks } = req.body;
  const db = readDB();
  const booking = db.bookings.find(b => b.id === req.params.id);
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  booking.status = status || booking.status;
  booking.remarks = remarks || booking.remarks;
  writeDB(db);
  res.json(booking);
});

module.exports = router;

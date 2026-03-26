const { readDB, writeDB, ensureDB } = require('./db');
const shortid = require('shortid');
const bcrypt = require('bcryptjs');

function ensureSeed() {
  ensureDB();
  const db = readDB();
  if (!db.centers || db.centers.length === 0) {
    const centers = [
      { id: shortid.generate(), ownerId: 'owner1', name: 'Prime Auto Garage', address: '123 Main St', contact: '999111222', serviceTypes: ['Oil Change','Full Service','Washing'], priceList: { 'Oil Change': 600, 'Full Service': 1500, 'Washing': 300 }, availableSlots: ['09:00','10:00','11:00','14:00','15:00'], approved: true },
      { id: shortid.generate(), ownerId: 'owner2', name: 'City Motors', address: '45 Market Rd', contact: '999333444', serviceTypes: ['Oil Change','Washing'], priceList: { 'Oil Change': 600, 'Washing': 250 }, availableSlots: ['09:30','10:30','13:00','16:00'], approved: true }
    ];
    db.centers = centers;
  }
  if (!db.users || db.users.length === 0) {
    const admin = { id: 'admin1', name: 'Admin', email: 'admin@dev', password: bcrypt.hashSync('admin',8), role: 'admin', contact: '', location: '' };
    const garage1 = { id: 'owner1', name: 'Owner One', email: 'owner1@garage', password: bcrypt.hashSync('owner1',8), role: 'garage', contact: '', location: '' };
    const garage2 = { id: 'owner2', name: 'Owner Two', email: 'owner2@garage', password: bcrypt.hashSync('owner2',8), role: 'garage', contact: '', location: '' };
    const customer = { id: 'cust1', name: 'Customer', email: 'me@customer', password: bcrypt.hashSync('password',8), role: 'customer', contact: '', location: '' };
    db.users = [admin, garage1, garage2, customer];
  }
  if (!db.vehicles) db.vehicles = [];
  if (!db.bookings) db.bookings = [];
  if (!db.feedback) db.feedback = [];
  writeDB(db);
}

module.exports = { ensureSeed };

if (require.main === module) {
  ensureSeed();
  console.log('Seeded data at data/db.json');
}

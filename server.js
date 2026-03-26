const express = require('express');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');

const authRoutes = require('./routes/auth');
const vehicleRoutes = require('./routes/vehicles');
const centerRoutes = require('./routes/centers');
const bookingRoutes = require('./routes/bookings');
const feedbackRoutes = require('./routes/feedback');
const adminRoutes = require('./routes/admin');

const { ensureSeed } = require('./seed');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/centers', centerRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/admin', adminRoutes);

app.get('/ping', (req, res) => res.json({ ok: true }));

ensureSeed();

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

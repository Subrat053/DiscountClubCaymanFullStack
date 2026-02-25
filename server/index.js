const express = require('express');
const cors = require('cors');
require('dotenv').config();

const paypalRoutes = require('./routes/paypal');
const membershipRoutes = require('./routes/memberships');

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.SITE_URL || 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/paypal', paypalRoutes);
app.use('/api/memberships', membershipRoutes);

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ── Start server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`Discount Club Cayman API server running on port ${PORT}`);
  console.log(`PayPal mode: ${process.env.PAYPAL_MODE || 'sandbox'}`);
});

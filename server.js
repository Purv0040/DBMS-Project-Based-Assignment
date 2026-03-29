require('dotenv').config();
const express = require('express');
const path    = require('path');
const connectDB    = require('./config/db');
const seedDatabase = require('./seedDatabase');

// ── Route Imports ─────────────────────────────────────────────────────
const tilesRouter     = require('./routes/tiles');
const suppliersRouter = require('./routes/suppliers');
const purchasesRouter = require('./routes/purchases');
const customersRouter = require('./routes/customers');
const salesRouter     = require('./routes/sales');
const stockRouter     = require('./routes/stock');
const reportsRouter   = require('./routes/reports');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend static files from /public
app.use(express.static(path.join(__dirname, 'public')));

// ── API Routes ────────────────────────────────────────────────────────
app.use('/api/tiles',     tilesRouter);
app.use('/api/suppliers', suppliersRouter);
app.use('/api/purchases', purchasesRouter);
app.use('/api/customers', customersRouter);
app.use('/api/sales',     salesRouter);
app.use('/api/stock',     stockRouter);
app.use('/api/reports',   reportsRouter);

// ── Catch-all: serve index.html for any non-API route ─────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Global Error Handler ──────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong on the server.' });
});

// ── Start Server ──────────────────────────────────────────────────────
const startServer = async () => {
  await connectDB();
  await seedDatabase();
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
};

startServer();

/**
 * SEMS — Express Application Setup
 * 
 * Configures middleware, mounts routes, and sets up
 * global error handling.
 */

const express = require('express');
const cors = require('cors');
const path = require('path');

// Route imports
const authRoutes = require('./routes/authRoutes');
const emergencyRoutes = require('./routes/emergencyRoutes');
const adminRoutes = require('./routes/adminRoutes');
const responderRoutes = require('./routes/responderRoutes');

// Middleware imports
const errorHandler = require('./middleware/errorHandler');

const app = express();

// --------------- Global Middleware ---------------

// Enable CORS for all origins (restrict in production)
app.use(cors());

// Parse JSON request bodies
app.use(express.json());

// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// --------------- Health Check ---------------

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'SEMS API is running',
    timestamp: new Date().toISOString(),
  });
});

// --------------- API Routes ---------------

app.use('/api/auth', authRoutes);
app.use('/api/emergencies', emergencyRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/responder', responderRoutes);

// --------------- 404 Handler ---------------

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// --------------- Global Error Handler ---------------

app.use(errorHandler);

module.exports = app;

'use strict';

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const apiRouter = require('./routes/api');

const app = express();

// ─── Middleware ──────────────────────────────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
const allowedOrigin = process.env.FRONTEND_URL || '*';
app.use(cors({ origin: allowedOrigin }));
app.use(morgan('dev'));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api', apiRouter);

// Root
app.get('/', (req, res) => {
    res.json({
        name: 'Resume Parser & Job Matching API',
        version: '1.0.0',
        docs: '/api/health',
    });
});

// 404
app.use((req, res) => {
    res.status(404).json({ success: false, error: 'Route not found' });
});

// Global error handler
app.use((err, req, res, _next) => {
    console.error(err);
    res.status(err.status || 500).json({ success: false, error: err.message || 'Internal server error' });
});

module.exports = app;

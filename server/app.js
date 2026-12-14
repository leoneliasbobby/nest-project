const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const habitRoutes = require('./routes/habitRoutes');
const completionRoutes = require('./routes/completionRoutes');
const progressRoutes = require('./routes/progressRoutes');
const {
  notFoundHandler,
  errorHandler,
} = require('./middleware/errorMiddleware');

function createApp() {
  const app = express();

  const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.set('trust proxy', 1);

  app.use(
    cors((req, callback) => {
      const origin = req.header('Origin');
      const host = req.get('host');
      const sameOrigin =
        origin && host && origin === `${req.protocol}://${host}`;

      if (
        !origin ||
        sameOrigin ||
        allowedOrigins.includes('*') ||
        allowedOrigins.includes(origin)
      ) {
        return callback(null, { origin: true, credentials: true });
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    })
  );

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (req, res) => {
    const dbStateMap = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };
    const isConnected = mongoose.connection.readyState === 1;
    const dbStatus = dbStateMap[mongoose.connection.readyState] || 'unknown';

    res.status(isConnected ? 200 : 503).json({
      success: isConnected,
      status: isConnected ? 'ok' : 'unavailable',
      database: dbStatus,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/habits', habitRoutes);
  app.use('/api/completions', completionRoutes);
  app.use('/api/progress', progressRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };

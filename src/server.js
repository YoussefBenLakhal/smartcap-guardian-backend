require('dotenv').config();

const express = require('express');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
// Allow larger payloads for profile pictures sent as data URLs
app.use(express.json({ limit: process.env.JSON_BODY_LIMIT || '10mb' }));

// Import database connection
const pool = require('./config/database');
const initDatabase = require('./config/initDatabase');

// Import error handler
const errorHandler = require('./middlewares/errorHandler');

// Import routes
const machinesRoutes = require('./routes/machines');
const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const notificationsRoutes = require('./routes/notifications');
const sparePartsRoutes = require('./routes/spareParts');
const techniciansRoutes = require('./routes/technicians');
const operatorsRoutes = require('./routes/operators');
const interventionsRoutes = require('./routes/interventions');
const reportsRoutes = require('./routes/reports');
const usersRoutes = require('./routes/users');

// Register routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/machines', machinesRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/spare-parts', sparePartsRoutes);
app.use('/api/technicians', techniciansRoutes);
app.use('/api/operators', operatorsRoutes);
app.use('/api/interventions', interventionsRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/users', usersRoutes);

// ============= HEALTH CHECK ROUTE =============
const { checkDatabaseHealth } = require('./utils/dbHealthCheck');

app.get('/api/health', async (req, res) => {
  try {
    const health = await checkDatabaseHealth();
    const allTablesExist = Object.values(health.tables).every(exists => exists);
    
    if (health.connection && allTablesExist) {
      res.json({ 
        status: 'OK',
        message: 'Server is running and connected to database',
        database: {
          connected: health.connection,
          version: health.pgVersion,
          timestamp: health.currentTime,
          tables: health.tables,
          indexes: health.indexes
        }
      });
    } else {
      res.status(503).json({ 
        status: 'DEGRADED',
        message: 'Database connection issues detected',
        database: {
          connected: health.connection,
          tables: health.tables,
          errors: health.errors
        }
      });
    }
  } catch (error) {
    res.status(500).json({ 
      status: 'ERROR',
      message: error.message 
    });
  }
});

// ============= 404 HANDLER =============
app.use((req, res) => {
  res.status(404).json({ 
    status: 'ERROR',
    message: 'Route not found' 
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Handle large payloads explicitly (in case body-parser throws before routes)
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({
      status: 'ERROR',
      message: 'Uploaded image is too large. Please choose a smaller image (max 10MB) or upload a compressed one.'
    });
  }
  return next(err);
});

// ============= INITIALIZE DATABASE AND START SERVER =============
const PORT = process.env.PORT || 5000;

// Only start the server when this file is executed directly (not when imported)
if (require.main === module) {
  (async () => {
    try {
      // Initialize database tables
      await initDatabase();

      // Start server
      app.listen(PORT, () => {
        console.log(`\n🚀 Server running on http://localhost:${PORT}`);
        console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
        console.log(`🔧 Machines API: http://localhost:${PORT}/api/machines`);
        console.log(`🔐 Auth API: http://localhost:${PORT}/api/auth\n`);
      });
    } catch (error) {
      console.error('❌ Failed to start server:', error);
      process.exit(1);
    }
  })();
}

module.exports = app;

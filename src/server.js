require('dotenv').config();

const express = require('express');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Import database connection
const pool = require('./config/database');

// Import routes
const machinesRoutes = require('./routes/machines');

// Register routes
app.use('/api/machines', machinesRoutes);

// ============= TEST ROUTE =============
app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ 
      status: 'OK',
      message: 'Server is running and connected to database',
      database: 'Connected',
      timestamp: result.rows[0].now
    });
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

// ============= START SERVER =============
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔧 Machines API: http://localhost:${PORT}/api/machines\n`);
});

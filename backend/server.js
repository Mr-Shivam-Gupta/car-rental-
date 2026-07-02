require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { connectDB, getIsMockDB } = require('./config/db');
const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Routes
app.use('/api', routes);

// Base / Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    mode: getIsMockDB() ? 'Local JSON Files' : 'MongoDB'
  });
});

// Start Server
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`🚀 Car Rental Management Server running on port ${PORT}`);
    console.log(`🔌 Mode: ${getIsMockDB() ? 'Local JSON Files Persistence' : 'MongoDB Connection'}`);
  });
};

startServer();

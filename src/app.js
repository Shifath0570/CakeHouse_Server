const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/database');


// Load env vars
dotenv.config();


// Connect to database
connectDB();


const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Ensure DB connection in serverless if needed
app.use(async (req, res, next) => {
  try {
    await connectDB();
  } catch (err) {
    console.error('DB connect middleware error:', err);
  }
  next();
});

// Routes
const allCakesRoutes = require('./routes/allCakesRoutes');
const occasionCakesRoutes = require('./routes/occasionCakesRoutes');


// Use routes
app.use('/api/allcakes', allCakesRoutes);
app.use('/api/occasioncakes', occasionCakesRoutes);


// Welcome route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to the CakeHouse API'
  });
});


// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;

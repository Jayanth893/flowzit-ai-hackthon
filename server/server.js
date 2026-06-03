require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth.routes');
const aiRoutes = require('./routes/ai.routes');
const kbRoutes = require('./routes/kb.routes');
const ticketRoutes = require('./routes/ticket.routes');
const orderRoutes = require('./routes/order.routes');

// Connect to database
connectDB();

const app = express();

// Set secure HTTP headers for production security
app.use(helmet());

// Standard Middlewares
app.use(express.json());

// Enable dynamic environment-driven CORS
const allowedOrigin = process.env.CLIENT_URL || '*';
if (process.env.NODE_ENV === 'production' && allowedOrigin === '*') {
  console.warn('WARNING: Running in production mode but CLIENT_URL is not set. Allowing all origins (*).');
}

app.use(
  cors({
    origin: allowedOrigin === '*' ? '*' : allowedOrigin.split(','),
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// Rate Limiting Configurations
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per 15-minute window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again in 15 minutes.',
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Limit each IP to 20 login/register requests per 15-minute window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authorization attempts. Please try again in 15 minutes.',
  },
});

// Apply rate limiters to routes
app.use('/api', globalLimiter);
app.use('/api/auth', authLimiter);

// Welcome Route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to CareBot AI – Customer Care Assistant API Core!',
    version: '1.0.0',
    status: 'Operational',
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/kb', kbRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/orders', orderRoutes);

// Catch 404 routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: 'The requested API endpoint was not found on this server.',
  });
});

// Global Error Handler with Production Sanitization and Clean Logging
app.use((err, req, res, next) => {
  const isProduction = process.env.NODE_ENV === 'production';
  const timestamp = new Date().toISOString();
  
  // Format clean console logs
  console.error(`[${timestamp}] ERROR: ${err.message || 'Unknown Error'}`);
  if (!isProduction && err.stack) {
    console.error(err.stack);
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'An internal server error occurred.',
    error: isProduction ? {} : { stack: err.stack, details: err },
  });
});

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

const server = app.listen(PORT, () => {
  console.log(`CareBot AI API Server running in [${NODE_ENV}] mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  const timestamp = new Date().toISOString();
  console.error(`[${timestamp}] UNHANDLED REJECTION: ${err.message}`);
  if (err.stack) {
    console.error(err.stack);
  }
  // Close server & exit process
  server.close(() => process.exit(1));
});


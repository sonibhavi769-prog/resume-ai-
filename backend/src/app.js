const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { apiLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');
const { sendError } = require('./utils/response');

// Import routes
const authRoutes = require('./routes/authRoutes');
const resumeRoutes = require('./routes/resumeRoutes');

const app = express();

// Security Middlewares
app.use(helmet());

// Configure CORS - Allow connections from frontend dev and production origins
const allowedOrigins = [
  'http://localhost:5173', // Vite default port
  'http://127.0.0.1:5173'
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow server-to-server or postman requests (origin is undefined)
    if (!origin) {
      return callback(null, true);
    }
    
    const isDevelopment = process.env.NODE_ENV === 'development';
    const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
    
    if (allowedOrigins.indexOf(origin) !== -1 || (isDevelopment && isLocalhost)) {
      callback(null, true);
    } else {
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// General Rate Limiter
app.use('/api/', apiLimiter);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/resume', resumeRoutes);

// Base Route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to AI Resume Analyzer API',
    status: 'online',
    version: '1.0.0'
  });
});

// Fallback for 404 Not Found
app.use((req, res, next) => {
  return sendError(res, `API route not found: ${req.originalUrl}`, 404);
});

// Global Error Handler
app.use(errorHandler);

module.exports = app;

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Request logging (Move to top)
app.use((req, res, next) => {
  process.stdout.write(`${new Date().toISOString()} - ${req.method} ${req.url}\n`);
  next();
});

// Middleware
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  ...(process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',').map(u => u.trim()) : [])
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. curl, Postman, mobile apps)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS: Origin ${origin} not allowed`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
// Handle preflight requests explicitly
app.options('*all', cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI, {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
})
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Import and use routes
const authRoutes = require('./routes/auth');
const chatRoutes = require('./routes/chat');

app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);

// Root route - helpful status page
app.get('/', (req, res) => {
  res.json({
    message: 'Curalink API is running ✅',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth/login | /api/auth/register',
      chat: '/api/chat/session | /api/chat/message | /api/chat/history',
      status: '/api/status'
    },
    frontend: process.env.FRONTEND_URL || 'Not configured'
  });
});

// Serve frontend build assets when available (Safe approach)
const frontendDistPath = path.join(__dirname, '../frontend/dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*all', (req, res) => {
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
} else {
  // Fallback - redirect to frontend if configured
  app.get('*all', (req, res) => {
    const frontendUrl = process.env.FRONTEND_URL;
    if (frontendUrl && req.path === '/') {
      return res.redirect(frontendUrl);
    }
    res.status(404).json({ error: 'Route not found. See / for available API endpoints.' });
  });
}

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

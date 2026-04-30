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
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Import and use routes
const authRoutes = require('./routes/auth');
const chatRoutes = require('./routes/chat');

app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);

// Basic route for the root api check
app.get('/api/status', (req, res) => {
  res.json({ status: 'Curalink API is running...' });
});

// Serve frontend build assets when available (Safe approach)
const frontendDistPath = path.join(__dirname, '../frontend/dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*all', (req, res) => {
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
} else {
  // Fallback for unhandled routes if frontend is not built
  app.get('*all', (req, res) => {
    res.status(404).json({ error: 'API route not found or Frontend not built' });
  });
}

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

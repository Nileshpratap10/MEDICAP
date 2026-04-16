const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  sources: [{
    title: String,
    authors: [String],
    year: String,
    platform: String,
    url: String,
    snippet: String
  }]
});

const ChatSessionSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  patientContext: {
    name: String,
    disease: String,
    location: String,
    additionalQuery: String
  },
  messages: [MessageSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ChatSession', ChatSessionSchema);

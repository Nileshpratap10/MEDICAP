const express = require('express');
const router = express.Router();
const ChatSession = require('../models/ChatSession');
const { getAggregatedResearch } = require('../services/retrievalService');
const { expandQuery, generateResearchResponse } = require('../services/llmService');
const auth = require('../middleware/auth');

// Start a new session or get existing one
router.post('/session', auth, async (req, res) => {
  try {
    const { userId, patientContext } = req.body;
    let session = await ChatSession.findOne({ userId });
    
    if (session) {
      session.patientContext = patientContext;
      session.updatedAt = Date.now();
    } else {
      session = new ChatSession({ userId, patientContext });
    }
    
    await session.save();
    res.json(session);
  } catch (err) {
    console.error('Session Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Post a message and get AI response
router.post('/message', auth, async (req, res) => {
  try {
    const { userId, message } = req.body;
    const session = await ChatSession.findOne({ userId });
    
    if (!session) return res.status(404).json({ error: 'Session not found' });

    // 1. Expand query using LLM
    const context = session.patientContext;
    const expandedSearch = await expandQuery({ 
      disease: context.disease, 
      additionalQuery: message 
    });

    // 2. Fetch research data
    const research = await getAggregatedResearch(context.disease, expandedSearch);

    // 3. Generate structured response with LLM
    const aiContent = await generateResearchResponse(message, {
      patientName: context.name,
      disease: context.disease
    }, research);

    // 4. Save to history
    const userMsg = { role: 'user', content: message };
    const aiMsg = { 
      role: 'assistant', 
      content: aiContent,
      sources: [...research.publications, ...research.clinicalTrials].slice(0, 8)
    };

    session.messages.push(userMsg, aiMsg);
    session.updatedAt = Date.now();
    await session.save();

    res.json({ aiMsg, sessionMessages: session.messages });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/history/:userId', auth, async (req, res) => {
  try {
    const session = await ChatSession.findOne({ userId: req.params.userId });
    res.json(session || { messages: [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

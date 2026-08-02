const express = require('express');
const { requireAuth } = require('../middleware/auth');
const ragClient = require('../services/ragClient');

const router = express.Router();

const VALID_LANGUAGES = new Set(['python', 'java', 'cpp', 'c']);

router.use(requireAuth);

router.post('/ask', async (req, res) => {
  const { messages, languageId } = req.body || {};

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages must be a non-empty array' });
  }
  const valid = messages.every(
    (m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim()
  );
  if (!valid) {
    return res.status(400).json({ error: "each message needs a role ('user'|'assistant') and non-empty content" });
  }
  if (languageId && !VALID_LANGUAGES.has(languageId)) {
    return res.status(400).json({ error: 'Unknown languageId' });
  }

  try {
    const reply = await ragClient.askChatbot({ messages, languageId });
    res.json({ reply });
  } catch (err) {
    const upstreamError = err.response?.data?.error;
    res.status(502).json({ error: upstreamError || `Could not reach the study buddy: ${err.message}` });
  }
});

module.exports = router;

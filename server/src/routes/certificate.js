const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { collection } = require('../db/store');
const { requireAuth } = require('../middleware/auth');
const { streamCertificatePdf } = require('../services/certificateService');

const router = express.Router();
const certificates = collection('certificates');
const quizAttempts = collection('quizAttempts');
const languages = collection('languages');

router.post('/:languageId/issue', requireAuth, (req, res) => {
  const { languageId } = req.params;
  const lang = languages.find((l) => l.id === languageId);
  if (!lang) return res.status(404).json({ error: 'Unknown language' });

  const existing = certificates.find((c) => c.userId === req.user.id && c.languageId === languageId);
  if (existing) return res.json(existing);

  const passedAttempt = quizAttempts
    .filter((a) => a.userId === req.user.id && a.languageId === languageId && a.passed)
    .sort((a, b) => new Date(b.generatedAt) - new Date(a.generatedAt))[0];

  if (!passedAttempt) {
    return res.status(403).json({ error: 'You must pass the quiz for this language before claiming a certificate' });
  }

  const cert = {
    certificateId: uuidv4(),
    userId: req.user.id,
    languageId,
    learnerName: req.user.name,
    score: passedAttempt.score,
    issuedAt: new Date().toISOString(),
  };
  certificates.insert(cert);
  res.status(201).json(cert);
});

// Public: verification metadata (no auth required)
router.get('/:certificateId', (req, res) => {
  const cert = certificates.find((c) => c.certificateId === req.params.certificateId);
  if (!cert) return res.status(404).json({ error: 'Certificate not found' });
  res.json(cert);
});

// Public: PDF download (no auth required, shareable link)
router.get('/:certificateId/download', (req, res) => {
  const cert = certificates.find((c) => c.certificateId === req.params.certificateId);
  if (!cert) return res.status(404).json({ error: 'Certificate not found' });
  streamCertificatePdf(res, cert);
});

module.exports = router;

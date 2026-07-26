const express = require('express');
const { collection } = require('../db/store');

const router = express.Router();
const languages = collection('languages');
const modules = collection('modules');

router.get('/', (req, res) => {
  res.json(languages.all());
});

router.get('/:id/modules', (req, res) => {
  const lang = languages.find((l) => l.id === req.params.id);
  if (!lang) return res.status(404).json({ error: 'Unknown language' });
  const mods = modules.filter((m) => m.languageId === req.params.id).sort((a, b) => a.order - b.order);
  res.json(mods);
});

module.exports = router;

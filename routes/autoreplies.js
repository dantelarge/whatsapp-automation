'use strict';

const express = require('express');
const db      = require('../database/db');
const { requireAuth } = require('../middleware/auth');
const router  = express.Router();

router.use(requireAuth);

router.get('/', (req, res) => {
  res.json(db.getAutoreplies());
});

router.post('/', (req, res) => {
  const { keyword, response } = req.body;
  if (!keyword || !response) return res.status(400).json({ error: 'keyword and response required' });
  const ar = db.addAutoreply({ keyword, response });
  res.json(ar);
});

router.put('/:id', (req, res) => {
  const ar = db.updateAutoreply(Number(req.params.id), req.body);
  if (!ar) return res.status(404).json({ error: 'Not found' });
  res.json(ar);
});

router.delete('/:id', (req, res) => {
  db.deleteAutoreply(Number(req.params.id));
  res.json({ success: true });
});

module.exports = router;

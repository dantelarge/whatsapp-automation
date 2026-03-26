'use strict';

const express = require('express');
const db      = require('../database/db');
const { requireAuth } = require('../middleware/auth');
const router  = express.Router();

router.use(requireAuth);

router.get('/', (req, res) => {
  const { type, status, limit } = req.query;
  let history = db.getHistory();
  if (type)   history = history.filter(h => h.type   === type);
  if (status) history = history.filter(h => h.status === status);
  if (limit)  history = history.slice(0, Number(limit));
  res.json(history);
});

router.delete('/clear', (req, res) => {
  db.clearHistory();
  res.json({ success: true });
});

module.exports = router;

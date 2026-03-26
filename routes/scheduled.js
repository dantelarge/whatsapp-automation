'use strict';

const express = require('express');
const db      = require('../database/db');
const { requireAuth } = require('../middleware/auth');
const router  = express.Router();

router.use(requireAuth);

router.get('/', (req, res) => {
  res.json(db.getScheduled());
});

// Body: { message, send_at: "2024-12-25T08:00", contact_ids: [1,2] }
// OR:   { message, send_at, class: 'JSS1' }  → resolves contacts server-side
router.post('/', (req, res) => {
  const { message, send_at, contact_ids, class: cls } = req.body;
  if (!message || !send_at) return res.status(400).json({ error: 'message and send_at required' });

  let ids = [];
  if (contact_ids && contact_ids.length) {
    ids = contact_ids.map(Number);
  } else if (cls) {
    ids = db.getContacts().filter(c => c.class === cls).map(c => c.id);
  } else {
    ids = db.getContacts().map(c => c.id);
  }

  if (!ids.length) return res.status(400).json({ error: 'No valid contacts' });

  const job = db.addScheduled({ message, send_at, contact_ids: ids });
  res.json(job);
});

router.delete('/:id', (req, res) => {
  db.deleteScheduled(Number(req.params.id));
  res.json({ success: true });
});

module.exports = router;

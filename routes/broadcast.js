'use strict';

const express  = require('express');
const db       = require('../database/db');
const { sendBroadcast } = require('../services/whatsapp');
const { requireAuth }   = require('../middleware/auth');
const router   = express.Router();

router.use(requireAuth);

// POST /api/broadcast
// Body: { message, contact_ids: [1,2,3] }  OR  { message, class: 'JSS1' }
router.post('/', async (req, res) => {
  const { message, contact_ids, class: cls } = req.body;
  if (!message) return res.status(400).json({ error: 'message required' });

  let contacts = [];
  if (contact_ids && contact_ids.length) {
    contacts = contact_ids.map(id => db.getContactById(Number(id))).filter(Boolean);
  } else if (cls) {
    contacts = db.getContacts().filter(c => c.class === cls);
  } else {
    contacts = db.getContacts();
  }

  if (!contacts.length) return res.status(400).json({ error: 'No valid contacts' });

  // Respond immediately; send in background
  res.json({ started: true, total: contacts.length });

  const results = await sendBroadcast(contacts, message);
  for (const r of results) {
    db.addHistory({
      type:    'broadcast',
      to:      r.phone,
      name:    r.name,
      message,
      status:  r.success ? 'sent' : 'failed',
      error:   r.error || '',
    });
  }
});

module.exports = router;

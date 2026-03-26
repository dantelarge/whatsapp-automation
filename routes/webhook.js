'use strict';

const express = require('express');
const db      = require('../database/db');
const { sendText } = require('../services/whatsapp');
const router  = express.Router();

// Webhook verification
router.get('/', (req, res) => {
  const mode      = req.query['hub.mode'];
  const token     = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === process.env.WEBHOOK_VERIFY_TOKEN) {
    console.log('[Webhook] Verified');
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
});

// Incoming messages
router.post('/', async (req, res) => {
  res.sendStatus(200); // Always respond 200 immediately to Meta

  try {
    const entry = req.body?.entry?.[0];
    const change = entry?.changes?.[0];
    const value  = change?.value;
    const messages = value?.messages;

    if (!messages || !messages.length) return;

    for (const msg of messages) {
      if (msg.type !== 'text') continue;

      const from    = msg.from; // sender's phone number
      const text    = msg.text?.body || '';
      const contact = value?.contacts?.[0]?.profile?.name || from;

      console.log(`[Webhook] Message from ${from}: ${text}`);

      // Check for auto-reply match
      const autoreply = db.matchAutoreply(text);
      if (autoreply) {
        const result = await sendText(from, autoreply.response);
        db.addHistory({
          type:    'autoreply',
          to:      from,
          name:    contact,
          message: autoreply.response,
          status:  result.success ? 'sent' : 'failed',
          error:   result.error || '',
        });
        console.log(`[Webhook] Auto-replied to ${from} with keyword "${autoreply.keyword}"`);
      }
    }
  } catch (err) {
    console.error('[Webhook] Error:', err.message);
  }
});

module.exports = router;

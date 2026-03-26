'use strict';

const db      = require('../database/db');
const { sendBroadcast } = require('../services/whatsapp');

async function sendScheduled() {
  const pending = db.getPendingScheduled();
  if (!pending.length) return;

  for (const job of pending) {
    try {
      const contacts = job.contact_ids.map(id => db.getContactById(id)).filter(Boolean);
      if (!contacts.length) { db.markScheduledFailed(job.id, 'No valid contacts'); continue; }

      const results = await sendBroadcast(contacts, job.message);

      for (const r of results) {
        db.addHistory({
          type:    'scheduled',
          to:      r.phone,
          name:    r.name,
          message: job.message,
          status:  r.success ? 'sent' : 'failed',
          error:   r.error || '',
        });
      }

      db.markScheduledSent(job.id);
      console.log(`[Scheduler] Job ${job.id} sent to ${results.length} contacts`);
    } catch (err) {
      db.markScheduledFailed(job.id, err.message);
      console.error(`[Scheduler] Job ${job.id} failed:`, err.message);
    }
  }
}

module.exports = { sendScheduled };

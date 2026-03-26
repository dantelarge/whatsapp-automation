# Claude Instructions — WhatsApp Automation

Always read this file before touching any file in this project.

---

## Project Overview

WhatsApp Automation dashboard for schools, using the **Meta WhatsApp Cloud API** (no QR scanning — permanent REST API).

- **Stack:** Node.js + Express, JSON file storage, node-cron
- **Auth:** Single admin password via `express-session`
- **Hosting:** Render (free tier) + UptimeRobot keep-alive
- **Port:** `process.env.PORT || 3000`
- **Entry:** `server.js`

---

## Meta API Credentials (in .env)

| Key                   | Value / Notes                                  |
|-----------------------|------------------------------------------------|
| `WA_PHONE_NUMBER_ID`  | 1015106495022655                               |
| `WA_ACCESS_TOKEN`     | Temporary 24h token — swap for System User     |
| `WEBHOOK_VERIFY_TOKEN`| school-webhook-token-2024                      |
| `ADMIN_PASSWORD`      | Set before deployment                          |
| `SESSION_SECRET`      | Set before deployment                          |

### Getting a Permanent Token
1. Go to Meta Business Manager → System Users
2. Create a System User with `whatsapp_business_messaging` permission
3. Generate a permanent (never-expiring) token
4. Replace `WA_ACCESS_TOKEN` in .env / Render env vars

---

## Folder Structure

```
whatsapp-automation/
├── server.js              # Entry point
├── .env                   # Secrets (gitignored)
├── database/
│   └── db.js              # JSON file storage
├── services/
│   └── whatsapp.js        # sendText, sendBroadcast, normalizePhone
├── jobs/
│   └── scheduler.js       # node-cron: checks pending scheduled msgs every minute
├── middleware/
│   └── auth.js            # requireAuth middleware
├── routes/
│   ├── auth.js            # POST /api/auth/login|logout, GET /status
│   ├── webhook.js         # GET /webhook (verify), POST /webhook (incoming)
│   ├── contacts.js        # CRUD + CSV import
│   ├── broadcast.js       # POST /api/broadcast
│   ├── autoreplies.js     # CRUD keyword → response rules
│   ├── scheduled.js       # CRUD scheduled jobs
│   └── history.js         # GET /api/history, DELETE /api/history/clear
└── public/
    ├── index.html         # Full SPA dashboard (6 tabs)
    └── style.css
```

---

## Features

1. **Contacts** — Add/edit/delete/search contacts with name, phone, class, role. CSV import.
2. **Broadcast** — Send to all, by class, or individually selected contacts.
3. **Auto-Reply** — Keyword-based auto-replies triggered by incoming WhatsApp messages.
4. **Scheduled Messages** — Schedule broadcasts by date/time; cron checks every minute.
5. **History** — Full log of all sent messages (broadcast, autoreply, scheduled).
6. **Dashboard** — Stats overview + quick broadcast.

---

## Webhook Setup (after deployment)

1. Deploy to Render → get URL e.g. `https://wa-automation.onrender.com`
2. In Meta Developers → WhatsApp → Configuration → Webhook:
   - URL: `https://wa-automation.onrender.com/webhook`
   - Verify Token: `school-webhook-token-2024`
3. Subscribe to `messages` field

---

## Nigerian Phone Number Normalisation

`normalizePhone()` in `services/whatsapp.js`:
- Strips spaces, dashes, parentheses, `+`
- Converts `08012345678` → `2348012345678`

---

## Code Rules

- No TypeScript, no React, no build step
- `'use strict'` at top of every JS file
- Never use `alert()` — use `toast()` in frontend
- Always use `esc()` (escapeHtml) for dynamic frontend content
- JSON file storage only — no native DB modules (avoids Node v24 compile issues)
- No hardcoded colours in CSS — use CSS variables from `style.css`

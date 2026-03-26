# Claude Instructions — WhatsApp Automation

Always read this file before touching any file in this project.

---

## Project Overview

WhatsApp Automation dashboard for schools, using the **Meta WhatsApp Cloud API** (no QR scanning — permanent REST API).

- **Stack:** Node.js + Express, JSON file storage, node-cron
- **Auth:** Single admin password via `express-session`
- **Hosting:** Render (free tier) + UptimeRobot keep-alive
- **Live URL:** https://whatsapp-automation-b7s2.onrender.com
- **GitHub:** https://github.com/dantelarge/whatsapp-automation
- **Port:** `process.env.PORT || 3000`
- **Entry:** `server.js`
- **Default admin password:** admin123 (change in Render env vars)

---

## Meta API Credentials (in .env)

| Key                   | Value / Notes                                  |
|-----------------------|------------------------------------------------|
| `WA_PHONE_NUMBER_ID`  | 1015106495022655                               |
| `WA_ACCESS_TOKEN`     | ⚠️ TEMPORARY (24h) — must replace with permanent System User token |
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

## Deployment Status

| Item | Status |
|------|--------|
| Render deployment | ✓ Live at https://whatsapp-automation-b7s2.onrender.com |
| Webhook registered | ✓ URL: `/webhook`, Verify Token: `school-webhook-token-2024` |
| Webhook subscription | ✓ Subscribed to `messages` field |
| UptimeRobot keep-alive | ✓ Pinging `/ping` every 5 minutes |
| Permanent access token | ⚠️ Pending — current token expires in 24h |

### Getting a Permanent Token (still needed)
1. Go to **business.facebook.com** → Settings → Business Settings → Users → System Users
2. Add system user (Admin role) → Add Assets → select Dantelarge app → Full control
3. Generate New Token → select app → check `whatsapp_business_messaging` → expiry: Never
4. Copy token → update `WA_ACCESS_TOKEN` in Render environment variables → redeploy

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

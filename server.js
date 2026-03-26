'use strict';

require('dotenv').config();
const express    = require('express');
const session    = require('express-session');
const path       = require('path');
const cron       = require('node-cron');
const { sendScheduled } = require('./jobs/scheduler');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret:            process.env.SESSION_SECRET || 'wa-secret-key-2024',
  resave:            false,
  saveUninitialized: false,
  cookie:            { secure: false, maxAge: 8 * 60 * 60 * 1000 }, // 8 hrs
}));

// Routes
app.use('/webhook',          require('./routes/webhook'));
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/contacts',     require('./routes/contacts'));
app.use('/api/broadcast',    require('./routes/broadcast'));
app.use('/api/autoreplies',  require('./routes/autoreplies'));
app.use('/api/scheduled',    require('./routes/scheduled'));
app.use('/api/history',      require('./routes/history'));

// Serve dashboard for any unmatched route
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

// Keep-alive ping (for UptimeRobot)
app.get('/ping', (req, res) => res.send('pong'));

// Scheduled message cron — every minute
cron.schedule('* * * * *', () => {
  sendScheduled().catch(err => console.error('[Cron] Error:', err.message));
});

app.listen(PORT, () => {
  console.log(`[Server] WhatsApp Automation running on port ${PORT}`);
});

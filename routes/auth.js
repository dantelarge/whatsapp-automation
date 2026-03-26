'use strict';

const express = require('express');
const bcrypt  = require('bcryptjs');
const router  = express.Router();

router.get('/status', (req, res) => {
  res.json({ authenticated: !!(req.session && req.session.admin) });
});

router.post('/login', (req, res) => {
  const { password } = req.body;
  if (password === process.env.ADMIN_PASSWORD) {
    req.session.admin = true;
    return res.json({ success: true });
  }
  return res.status(401).json({ error: 'Invalid password' });
});

router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

module.exports = router;

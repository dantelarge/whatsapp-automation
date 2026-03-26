'use strict';

function requireAuth(req, res, next) {
  if (req.session && req.session.admin) return next();
  return res.status(401).json({ error: 'Not authenticated' });
}

module.exports = { requireAuth };

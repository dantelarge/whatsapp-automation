'use strict';

const express  = require('express');
const multer   = require('multer');
const { parse } = require('csv-parse/sync');
const fs       = require('fs');
const db       = require('../database/db');
const { requireAuth } = require('../middleware/auth');
const router   = express.Router();

const upload = multer({ dest: 'uploads/' });

router.use(requireAuth);

router.get('/', (req, res) => {
  const { class: cls, search } = req.query;
  let contacts = db.getContacts();
  if (cls)    contacts = contacts.filter(c => c.class === cls);
  if (search) {
    const q = search.toLowerCase();
    contacts = contacts.filter(c =>
      c.name.toLowerCase().includes(q) || c.phone.includes(q)
    );
  }
  res.json(contacts);
});

router.get('/classes', (req, res) => {
  const contacts = db.getContacts();
  const classes  = [...new Set(contacts.map(c => c.class).filter(Boolean))].sort();
  res.json(classes);
});

router.post('/', (req, res) => {
  const { name, phone, class: cls, role } = req.body;
  if (!name || !phone) return res.status(400).json({ error: 'name and phone required' });
  const contact = db.addContact({ name, phone, class: cls || '', role: role || 'student' });
  res.json(contact);
});

router.put('/:id', (req, res) => {
  const contact = db.updateContact(Number(req.params.id), req.body);
  if (!contact) return res.status(404).json({ error: 'Not found' });
  res.json(contact);
});

router.delete('/:id', (req, res) => {
  db.deleteContact(Number(req.params.id));
  res.json({ success: true });
});

// CSV import: name, phone, class, role
router.post('/import', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  try {
    const content = fs.readFileSync(req.file.path, 'utf8');
    const rows    = parse(content, { columns: true, skip_empty_lines: true, trim: true });
    fs.unlinkSync(req.file.path);

    let added = 0, skipped = 0;
    for (const row of rows) {
      const name  = row.name  || row.Name  || '';
      const phone = row.phone || row.Phone || '';
      if (!name || !phone) { skipped++; continue; }
      db.addContact({
        name,
        phone,
        class: row.class || row.Class || '',
        role:  row.role  || row.Role  || 'student',
      });
      added++;
    }
    res.json({ added, skipped });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;

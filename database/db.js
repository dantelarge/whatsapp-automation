'use strict';

const fs   = require('fs');
const path = require('path');

const FILE = path.join(__dirname, 'data.json');

const DEFAULTS = {
  contacts:    [],
  autoreplies: [],
  scheduled:   [],
  history:     [],
  _seq: { contact: 1, autoreply: 1, scheduled: 1, history: 1 },
};

function load() {
  if (!fs.existsSync(FILE)) return JSON.parse(JSON.stringify(DEFAULTS));
  return JSON.parse(fs.readFileSync(FILE, 'utf8'));
}

function save(data) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2), 'utf8');
}

const db = {

  // ── Contacts ──────────────────────────────────────────────────────────────
  getContacts(cls) {
    const data = load();
    return cls
      ? data.contacts.filter(c => c.class.toUpperCase() === cls.toUpperCase())
      : data.contacts;
  },

  getContactById(id) {
    return load().contacts.find(c => c.id === id) || null;
  },

  addContact({ name, phone, class: cls, role }) {
    const data = load();
    const id   = data._seq.contact++;
    const contact = { id, name, phone, class: cls || '', role: role || 'student', created_at: new Date().toISOString() };
    data.contacts.push(contact);
    save(data);
    return contact;
  },

  updateContact(id, fields) {
    const data = load();
    const idx  = data.contacts.findIndex(c => c.id === id);
    if (idx === -1) return null;
    const { name, phone, class: cls, role } = fields;
    if (name  !== undefined) data.contacts[idx].name  = name;
    if (phone !== undefined) data.contacts[idx].phone = phone;
    if (cls   !== undefined) data.contacts[idx].class = cls;
    if (role  !== undefined) data.contacts[idx].role  = role;
    save(data);
    return data.contacts[idx];
  },

  importContacts(rows) {
    const data = load();
    const added = [];
    for (const row of rows) {
      const id = data._seq.contact++;
      const contact = {
        id,
        name:       row.name  || row.Name  || '',
        phone:      row.phone || row.Phone || '',
        class:      (row.class || row.Class || '').toUpperCase(),
        created_at: new Date().toISOString(),
      };
      if (!contact.phone) continue;
      data.contacts.push(contact);
      added.push(contact);
    }
    save(data);
    return added;
  },

  deleteContact(id) {
    const data = load();
    data.contacts = data.contacts.filter(c => c.id !== id);
    save(data);
  },

  getClasses() {
    const data = load();
    return [...new Set(data.contacts.map(c => c.class).filter(Boolean))].sort();
  },

  // ── Auto-replies ──────────────────────────────────────────────────────────
  getAutoreplies() {
    return load().autoreplies;
  },

  addAutoreply({ keyword, response }) {
    const data = load();
    const id   = data._seq.autoreply++;
    const ar   = { id, keyword: keyword.toUpperCase().trim(), response, created_at: new Date().toISOString() };
    data.autoreplies.push(ar);
    save(data);
    return ar;
  },

  updateAutoreply(id, fields) {
    const data = load();
    const idx  = data.autoreplies.findIndex(a => a.id === id);
    if (idx === -1) return null;
    if (fields.keyword)  data.autoreplies[idx].keyword  = fields.keyword.toUpperCase().trim();
    if (fields.response) data.autoreplies[idx].response = fields.response;
    save(data);
    return data.autoreplies[idx];
  },

  deleteAutoreply(id) {
    const data = load();
    data.autoreplies = data.autoreplies.filter(a => a.id !== id);
    save(data);
  },

  matchAutoreply(text) {
    const data  = load();
    const upper = text.toUpperCase().trim();
    return data.autoreplies.find(a => upper.includes(a.keyword)) || null;
  },

  // ── Scheduled ─────────────────────────────────────────────────────────────
  getScheduled() {
    return load().scheduled.sort((a, b) => new Date(a.send_at) - new Date(b.send_at));
  },

  addScheduled({ message, contact_ids, send_at }) {
    const data = load();
    const id   = data._seq.scheduled++;
    const s    = { id, message, contact_ids, send_at, status: 'pending', created_at: new Date().toISOString() };
    data.scheduled.push(s);
    save(data);
    return s;
  },

  markScheduledSent(id) {
    const data = load();
    const idx  = data.scheduled.findIndex(s => s.id === id);
    if (idx !== -1) { data.scheduled[idx].status = 'sent'; data.scheduled[idx].sent_at = new Date().toISOString(); }
    save(data);
  },

  markScheduledFailed(id, error) {
    const data = load();
    const idx  = data.scheduled.findIndex(s => s.id === id);
    if (idx !== -1) { data.scheduled[idx].status = 'failed'; data.scheduled[idx].error = error; }
    save(data);
  },

  deleteScheduled(id) {
    const data = load();
    data.scheduled = data.scheduled.filter(s => s.id !== id);
    save(data);
  },

  getPendingScheduled() {
    const now  = new Date();
    return load().scheduled.filter(s => s.status === 'pending' && new Date(s.send_at) <= now);
  },

  // ── History ───────────────────────────────────────────────────────────────
  addHistory({ type, to, name, message, status, error }) {
    const data = load();
    const id   = data._seq.history++;
    data.history.push({ id, type, to, name: name || '', message, status, error: error || '', created_at: new Date().toISOString() });
    save(data);
  },

  getHistory() {
    return load().history.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  clearHistory() {
    const data = load();
    data.history = [];
    save(data);
  },

  getStats() {
    const data = load();
    return {
      contacts:  data.contacts.length,
      sent:      data.history.filter(h => h.status === 'sent').length,
      failed:    data.history.filter(h => h.status === 'failed').length,
      scheduled: data.scheduled.filter(s => s.status === 'pending').length,
      autoreplies: data.autoreplies.length,
    };
  },
};

module.exports = db;

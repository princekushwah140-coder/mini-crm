// Mini CRM — Client Lead Management System
// Built by Prince Kushwaha — princekushwah140@gmail.com
// A personal project — a Node.js / Express backend for the Mini CRM.
//
// Node.js / Express backend for the same CRM that runs in index.html.
// The static demo in index.html stores leads in localStorage. This server
// stores them in memory and exposes the same data through a REST API, so a
// frontend can be pointed at it instead of localStorage.
//
// Run it with:
//   npm install
//   node server.js
// Then open http://localhost:3000  (the API is under /api/leads)
//
// DATABASE NOTE — swapping in MongoDB or MySQL:
// This file uses an in-memory array (leads) on purpose, so the project runs
// with no database setup. To use a real database, replace the in-memory
// helpers below (findLead, allLeads, insertLead, updateLead, deleteLead)
// with database calls, and keep the route handlers and response shapes
// exactly the same:
//   - MongoDB: use the mongodb driver or Mongoose. A Lead document would
//     have the same fields as the objects below: name, email, phone,
//     company, source, status, createdAt, updatedAt, notes[], followups[].
//     Replace leads.push / find / filter with collection.insertOne,
//     collection.find, collection.updateOne and collection.deleteOne.
//   - MySQL: use the mysql2 package. Create tables `leads`, `lead_notes`
//     and `lead_followups` with the same columns, and replace the array
//     operations with SQL SELECT / INSERT / UPDATE / DELETE queries.
// Either way, the API below does not change for the frontend.

const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Allow the static frontend to call the API from a different origin in
// development. In production, restrict this to your own domain.
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Serve the static dashboard from this same folder, so opening
// http://localhost:3000 shows the CRM and the API lives alongside it.
app.use(express.static(__dirname));

// ---------------------------------------------------------------------------
// In-memory storage (replace with MongoDB / MySQL — see the note at the top)
// ---------------------------------------------------------------------------
let leads = [];
let nextId = 1;

const VALID_STATUSES = ['new', 'contacted', 'converted'];

function findLead(id) {
  return leads.find((lead) => String(lead.id) === String(id));
}

function validateLead(body, partial = false) {
  const errors = [];
  if (!partial || body.name !== undefined) {
    if (!body.name || typeof body.name !== 'string') errors.push('name is required');
  }
  if (!partial || body.email !== undefined) {
    if (!body.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) errors.push('a valid email is required');
  }
  if (body.status !== undefined && !VALID_STATUSES.includes(body.status)) {
    errors.push('status must be one of: ' + VALID_STATUSES.join(', '));
  }
  return errors;
}

function publicLead(lead) {
  return lead;
}

// ---------------------------------------------------------------------------
// API routes
// ---------------------------------------------------------------------------

// GET /api/leads — list leads, with optional ?search=, ?status=, ?source=
// Example: GET /api/leads?status=new&search=sharma
app.get('/api/leads', (req, res) => {
  const { search = '', status = '', source = '' } = req.query;
  const q = String(search).toLowerCase();
  const result = leads
    .filter((lead) => {
      if (q && ![lead.name, lead.email, lead.company || ''].join(' ').toLowerCase().includes(q)) return false;
      if (status && lead.status !== status) return false;
      if (source && lead.source !== source) return false;
      return true;
    })
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  res.json(result);
});

// GET /api/leads/:id — one lead, with its notes and follow-ups
app.get('/api/leads/:id', (req, res) => {
  const lead = findLead(req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  res.json(publicLead(lead));
});

// POST /api/leads — create a lead
// Body: { name, email, phone?, company?, source?, status?, notes? }
app.post('/api/leads', (req, res) => {
  const errors = validateLead(req.body);
  if (errors.length) return res.status(400).json({ errors });
  const now = new Date().toISOString();
  const lead = {
    id: nextId++,
    name: req.body.name.trim(),
    email: req.body.email.trim(),
    phone: (req.body.phone || '').trim(),
    company: (req.body.company || '').trim(),
    source: req.body.source || 'Website',
    status: req.body.status || 'new',
    createdAt: now,
    updatedAt: now,
    notes: Array.isArray(req.body.notes) ? req.body.notes : [],
    followups: Array.isArray(req.body.followups) ? req.body.followups : [],
  };
  leads.push(lead);
  res.status(201).json(publicLead(lead));
});

// PUT /api/leads/:id — update a lead (name, email, phone, company, source, status)
app.put('/api/leads/:id', (req, res) => {
  const lead = findLead(req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  const errors = validateLead(req.body, true);
  if (errors.length) return res.status(400).json({ errors });
  for (const field of ['name', 'email', 'phone', 'company', 'source', 'status']) {
    if (req.body[field] !== undefined) lead[field] = req.body[field];
  }
  lead.updatedAt = new Date().toISOString();
  res.json(publicLead(lead));
});

// PATCH /api/leads/:id/status — update only the status
// Body: { status: "new" | "contacted" | "converted" }
app.patch('/api/leads/:id/status', (req, res) => {
  const lead = findLead(req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  if (!VALID_STATUSES.includes(req.body.status)) {
    return res.status(400).json({ error: 'status must be one of: ' + VALID_STATUSES.join(', ') });
  }
  lead.status = req.body.status;
  lead.updatedAt = new Date().toISOString();
  lead.notes.push({ text: 'Status changed to ' + lead.status + '.', at: lead.updatedAt });
  res.json(publicLead(lead));
});

// DELETE /api/leads/:id — delete a lead
app.delete('/api/leads/:id', (req, res) => {
  const lead = findLead(req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  leads = leads.filter((item) => item.id !== lead.id);
  res.json({ deleted: true, id: lead.id });
});

// POST /api/leads/:id/notes — add a note to a lead
// Body: { text }
app.post('/api/leads/:id/notes', (req, res) => {
  const lead = findLead(req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  if (!req.body.text || !String(req.body.text).trim()) {
    return res.status(400).json({ error: 'text is required' });
  }
  const note = { text: String(req.body.text).trim(), at: new Date().toISOString() };
  lead.notes.push(note);
  lead.updatedAt = note.at;
  res.status(201).json(note);
});

// POST /api/leads/:id/followups — add a follow-up to a lead
// Body: { text, due } — due is a date, e.g. "2026-12-05"
app.post('/api/leads/:id/followups', (req, res) => {
  const lead = findLead(req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  if (!req.body.text || !req.body.due) {
    return res.status(400).json({ error: 'text and due are required' });
  }
  const followup = { text: String(req.body.text).trim(), due: req.body.due, done: false };
  lead.followups.push(followup);
  lead.updatedAt = new Date().toISOString();
  res.status(201).json(followup);
});

// PATCH /api/leads/:id/followups/:index — mark a follow-up done / not done
// Body: { done: true | false }
app.patch('/api/leads/:id/followups/:index', (req, res) => {
  const lead = findLead(req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  const followup = lead.followups[Number(req.params.index)];
  if (!followup) return res.status(404).json({ error: 'Follow-up not found' });
  followup.done = Boolean(req.body.done);
  lead.updatedAt = new Date().toISOString();
  res.json(followup);
});

// GET /api/stats — simple analytics: totals and conversion rate
app.get('/api/stats', (req, res) => {
  const total = leads.length;
  const byStatus = {
    new: leads.filter((l) => l.status === 'new').length,
    contacted: leads.filter((l) => l.status === 'contacted').length,
    converted: leads.filter((l) => l.status === 'converted').length,
  };
  res.json({
    total,
    ...byStatus,
    conversionRate: total ? Math.round((byStatus.converted / total) * 100) : 0,
  });
});

// Health check
app.get('/api/health', (req, res) => res.json({ ok: true, leads: leads.length }));

app.listen(PORT, () => {
  console.log(`Mini CRM server running at http://localhost:${PORT}`);
  console.log('API: GET /api/leads, POST /api/leads, PUT /api/leads/:id, DELETE /api/leads/:id, GET /api/stats');
});

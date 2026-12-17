import { Router } from 'express';
import { db } from '../db/index.js';
import { isValidEmailFormat } from '../config.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

function formatPost(row) {
  return {
    id: row.id,
    userId: row.user_id,
    posterName: row.poster_name,
    title: row.title,
    type: row.type,
    location: row.location,
    description: row.description,
    contactEmail: row.contact_email,
    status: row.status,
    createdAt: row.created_at,
  };
}

router.get('/', (req, res) => {
  const { type = 'all', status = 'all' } = req.query;
  const where = ['1 = 1'];
  const params = [];

  if (type === 'lost' || type === 'found') {
    where.push('lf.type = ?');
    params.push(type);
  }

  if (status === 'open' || status === 'resolved') {
    where.push('lf.status = ?');
    params.push(status);
  }

  const rows = db
    .prepare(
      `SELECT lf.*, u.name AS poster_name
       FROM lost_found lf
       JOIN users u ON u.id = lf.user_id
       WHERE ${where.join(' AND ')}
       ORDER BY CASE WHEN lf.status = 'open' THEN 0 ELSE 1 END, lf.created_at DESC, lf.id DESC`
    )
    .all(...params);

  return res.json({ posts: rows.map(formatPost) });
});

router.post('/', (req, res) => {
  const { title, type, location, description, contactEmail } = req.body || {};

  if (typeof title !== 'string' || title.trim().length < 2 || title.trim().length > 100) {
    return res
      .status(400)
      .json({ error: 'Item title must be between 2 and 100 characters.' });
  }

  if (type !== 'lost' && type !== 'found') {
    return res.status(400).json({ error: 'Type must be either Lost or Found.' });
  }

  if (typeof location !== 'string' || location.trim().length < 2 || location.trim().length > 120) {
    return res
      .status(400)
      .json({ error: 'Campus location must be between 2 and 120 characters.' });
  }

  if (
    typeof description !== 'string' ||
    description.trim().length < 5 ||
    description.trim().length > 1000
  ) {
    return res
      .status(400)
      .json({ error: 'Description must be between 5 and 1000 characters.' });
  }

  if (!isValidEmailFormat(contactEmail)) {
    return res
      .status(400)
      .json({ error: 'Please provide a valid contact email address.' });
  }

  const result = db
    .prepare(
      `INSERT INTO lost_found (user_id, title, type, location, description, contact_email, status)
       VALUES (?, ?, ?, ?, ?, ?, 'open')`
    )
    .run(
      req.user.id,
      title.trim(),
      type,
      location.trim(),
      description.trim(),
      contactEmail.trim().toLowerCase()
    );

  const row = db
    .prepare(
      `SELECT lf.*, u.name AS poster_name
       FROM lost_found lf
       JOIN users u ON u.id = lf.user_id
       WHERE lf.id = ?`
    )
    .get(result.lastInsertRowid);

  return res.status(201).json({
    post: formatPost(row),
    message: 'Lost & Found post published.',
  });
});

router.patch('/:id/resolve', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid post ID.' });
  }

  const existing = db.prepare('SELECT * FROM lost_found WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Lost & Found post not found.' });
  }

  if (existing.user_id !== req.user.id && req.user.role !== 'admin') {
    return res
      .status(403)
      .json({ error: 'Only the post owner or an admin can resolve this post.' });
  }

  const nextStatus = existing.status === 'resolved' ? 'open' : 'resolved';
  db.prepare('UPDATE lost_found SET status = ? WHERE id = ?').run(nextStatus, id);

  const updated = db
    .prepare(
      `SELECT lf.*, u.name AS poster_name
       FROM lost_found lf
       JOIN users u ON u.id = lf.user_id
       WHERE lf.id = ?`
    )
    .get(id);

  return res.json({
    post: formatPost(updated),
    message:
      nextStatus === 'resolved'
        ? 'Marked as Resolved.'
        : 'Reopened Lost & Found post.',
  });
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid post ID.' });
  }

  const existing = db.prepare('SELECT * FROM lost_found WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Lost & Found post not found.' });
  }

  if (existing.user_id !== req.user.id && req.user.role !== 'admin') {
    return res
      .status(403)
      .json({ error: 'Only the post owner or an admin can delete this post.' });
  }

  db.prepare('DELETE FROM lost_found WHERE id = ?').run(id);
  return res.json({ message: 'Lost & Found post deleted.' });
});

export default router;

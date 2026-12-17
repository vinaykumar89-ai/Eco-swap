import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../db/index.js';
import { config, isValidEmailFormat, validateCollegeEmail } from '../config.js';
import {
  clearAuthCookie,
  sanitizeUser,
  setAuthCookie,
  signAuthToken,
} from '../middleware/auth.js';

const router = Router();

router.get('/me', (req, res) => {
  const token = req.cookies?.[config.cookieName];
  if (!token) {
    return res.json({ user: null });
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret);
    const user = db
      .prepare(
        'SELECT id, name, email, username, role, credits, verified, created_at FROM users WHERE id = ?'
      )
      .get(payload.id);

    if (!user) {
      clearAuthCookie(res);
      return res.json({ user: null });
    }

    return res.json({ user: sanitizeUser(user) });
  } catch {
    clearAuthCookie(res);
    return res.json({ user: null });
  }
});

router.post('/student/register', (req, res) => {
  const { name, email, password } = req.body || {};

  if (typeof name !== 'string' || name.trim().length < 2) {
    return res
      .status(400)
      .json({ error: 'Please enter your full name (at least 2 characters).' });
  }

  const emailCheck = validateCollegeEmail(email);
  if (!emailCheck.valid) {
    return res.status(400).json({ error: emailCheck.message });
  }

  if (typeof password !== 'string' || password.length < 6) {
    return res
      .status(400)
      .json({ error: 'Password must be at least 6 characters long.' });
  }

  const existing = db
    .prepare('SELECT id FROM users WHERE LOWER(email) = ?')
    .get(emailCheck.email);

  if (existing) {
    return res
      .status(409)
      .json({ error: 'An account with this college email already exists.' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);

  const result = db
    .prepare(
      `INSERT INTO users (name, email, password_hash, role, credits, verified)
       VALUES (?, ?, ?, 'student', ?, 1)`
    )
    .run(name.trim(), emailCheck.email, passwordHash, config.startingCredits);

  const newUser = db
    .prepare(
      'SELECT id, name, email, username, role, credits, verified, created_at FROM users WHERE id = ?'
    )
    .get(result.lastInsertRowid);

  const token = signAuthToken(newUser);
  setAuthCookie(res, token);

  return res.status(201).json({
    user: sanitizeUser(newUser),
    message: `Welcome to EcoSwap! You received ${config.startingCredits} Eco Credits.`,
  });
});

router.post('/student/login', (req, res) => {
  const { email, password } = req.body || {};

  if (!isValidEmailFormat(email)) {
    return res.status(400).json({ error: 'Please enter a valid college email.' });
  }

  if (typeof password !== 'string' || !password) {
    return res.status(400).json({ error: 'Password is required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = db
    .prepare(
      "SELECT id, name, email, username, password_hash, role, credits, verified, created_at FROM users WHERE LOWER(email) = ? AND role = 'student'"
    )
    .get(normalizedEmail);

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = signAuthToken(user);
  setAuthCookie(res, token);

  return res.json({
    user: sanitizeUser(user),
    message: 'Logged in successfully.',
  });
});

router.post('/admin/login', (req, res) => {
  const { username, password } = req.body || {};

  if (
    typeof username !== 'string' ||
    !username.trim() ||
    typeof password !== 'string' ||
    !password
  ) {
    return res.status(401).json({ error: 'Admin login failed.' });
  }

  const admin = db
    .prepare(
      "SELECT id, name, email, username, password_hash, role, credits, verified, created_at FROM users WHERE LOWER(username) = ? AND role = 'admin'"
    )
    .get(username.trim().toLowerCase());

  if (!admin || !bcrypt.compareSync(password, admin.password_hash)) {
    return res.status(401).json({ error: 'Admin login failed.' });
  }

  const token = signAuthToken(admin);
  setAuthCookie(res, token);

  return res.json({
    user: sanitizeUser(admin),
    message: 'Admin login successful.',
  });
});

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  return res.json({ message: 'Logged out successfully.' });
});

export default router;

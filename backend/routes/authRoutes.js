/**
 * authRoutes.js — Express Router for user authentication.
 *
 * Endpoints:
 *   POST /register — Create a new account
 *   POST /login    — Authenticate and receive JWT
 *   GET  /me       — Get current user from token
 */

const express = require('express');
const userStore = require('../utils/userStore');
const { signToken, requireAuth } = require('../middleware/auth');

const router = express.Router();

// ---------------------------------------------------------------------------
// POST /register — Create a new account
// ---------------------------------------------------------------------------
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validation
    if (!username || !email || !password) {
      return res.status(400).json({
        error: 'All fields required: username, email, password.',
      });
    }

    if (username.length < 3 || username.length > 30) {
      return res.status(400).json({
        error: 'Username must be 3–30 characters.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        error: 'Password must be at least 6 characters.',
      });
    }

    // Check for existing user
    const existing = userStore.findByUsername(username);
    if (existing) {
      return res.status(409).json({
        error: 'Username already taken. Please choose another.',
      });
    }

    // Create user
    const user = await userStore.create({ username, email, password });
    const token = signToken(user);

    console.log(`[auth] New user registered: ${user.username} (${user.id})`);

    res.status(201).json({ user, token });
  } catch (err) {
    console.error('[auth] Registration error:', err);
    res.status(500).json({ error: 'Registration failed.' });
  }
});

// ---------------------------------------------------------------------------
// POST /login — Authenticate and receive JWT
// ---------------------------------------------------------------------------
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        error: 'Username and password are required.',
      });
    }

    const user = userStore.findByUsername(username);
    if (!user) {
      return res.status(401).json({
        error: 'Invalid username or password.',
      });
    }

    const isValid = await userStore.verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({
        error: 'Invalid username or password.',
      });
    }

    const token = signToken(user);
    const safeUser = userStore.getSafeById(user.id);

    console.log(`[auth] User logged in: ${user.username}`);

    res.json({ user: safeUser, token });
  } catch (err) {
    console.error('[auth] Login error:', err);
    res.status(500).json({ error: 'Login failed.' });
  }
});

// ---------------------------------------------------------------------------
// GET /me — Get current user from token
// ---------------------------------------------------------------------------
router.get('/me', requireAuth, (req, res) => {
  const user = userStore.getSafeById(req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }
  res.json({ user });
});

module.exports = router;

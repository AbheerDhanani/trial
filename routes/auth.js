import crypto from 'node:crypto';
import express from 'express';
import {
  consumeMagicToken,
  deleteUserRecord,
  getUserRecord,
  saveMagicToken,
  upsertUserRecord,
} from '../services/store.js';
import { createRateLimiter } from '../middleware/rateLimiter.js';
import { timingSafeCompare } from '../middleware/adminGuard.js';

const router = express.Router();
const authLimiter = createRateLimiter({ windowMs: 60_000, max: 10 });

function getSigningKey() {
  return process.env.SESSION_SECRET || 'haq-saathi-dev-session-secret';
}

function signUserToken(email) {
  const payload = {
    email: email.toLowerCase(),
    iat: Date.now(),
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningKey()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyUserToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', getSigningKey()).update(encoded).digest('base64url');
  if (!timingSafeCompare(sig, expected)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload.email || Date.now() > payload.exp) return null;
    return payload.email;
  } catch {
    return null;
  }
}

function requireUser(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const email = verifyUserToken(token);
  if (!email) return res.status(401).json({ error: 'Sign in required' });
  req.userEmail = email;
  return next();
}

router.post('/auth/request-link', authLimiter, (req, res) => {
  const { email, lang = 'en' } = req.body || {};
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ error: 'Valid email address is required.' });
  }
  const cleanEmail = email.trim().toLowerCase();
  const magicToken = crypto.randomBytes(24).toString('hex');
  saveMagicToken(magicToken, cleanEmail);
  upsertUserRecord(cleanEmail, { lang });

  const baseUrl = process.env.APP_BASE_URL || 'http://localhost:5173';
  const link = `${baseUrl}/?loginToken=${magicToken}`;

  return res.json({
    sent: true,
    // Expose devVerifyToken only in non-production for seamless local testing without email server
    ...(process.env.NODE_ENV !== 'production' ? { devVerifyToken: magicToken, devLink: link } : {}),
  });
});

router.post('/auth/verify-link', authLimiter, (req, res) => {
  const { token } = req.body || {};
  const email = consumeMagicToken(String(token || ''));
  if (!email) {
    return res.status(400).json({ error: 'Login link is invalid or expired.' });
  }
  const user = upsertUserRecord(email, {});
  const sessionToken = signUserToken(email);
  return res.json({
    sessionToken,
    user: {
      email: user.email,
      bookmarks: user.bookmarks || [],
      remindersOptIn: Boolean(user.remindersOptIn),
      lang: user.lang || 'en',
      encryptedProfile: user.encryptedProfile || null,
    },
  });
});

router.get('/auth/me', requireUser, (req, res) => {
  const user = getUserRecord(req.userEmail);
  if (!user) return res.status(404).json({ error: 'User not found' });
  return res.json({
    email: user.email,
    bookmarks: user.bookmarks || [],
    matchedSchemeIds: user.matchedSchemeIds || [],
    remindersOptIn: Boolean(user.remindersOptIn),
    lang: user.lang || 'en',
    encryptedProfile: user.encryptedProfile || null,
  });
});

router.put('/auth/me', requireUser, (req, res) => {
  const { encryptedProfile, bookmarks, matchedSchemeIds, remindersOptIn, lang } = req.body || {};
  const patch = {};
  if (encryptedProfile !== undefined) {
    // Only accept AES-256-GCM encrypted envelope; reject raw plaintext Aadhaar/PII
    if (encryptedProfile !== null && (!encryptedProfile.ciphertext || encryptedProfile.alg !== 'AES-256-GCM')) {
      return res.status(400).json({ error: 'Profile must be encrypted client-side with AES-256-GCM.' });
    }
    patch.encryptedProfile = encryptedProfile;
  }
  if (Array.isArray(bookmarks)) patch.bookmarks = bookmarks.slice(0, 100);
  if (Array.isArray(matchedSchemeIds)) patch.matchedSchemeIds = matchedSchemeIds.slice(0, 100);
  if (typeof remindersOptIn === 'boolean') patch.remindersOptIn = remindersOptIn;
  if (['en', 'mr', 'hi'].includes(lang)) patch.lang = lang;

  const updated = upsertUserRecord(req.userEmail, patch);
  return res.json({
    saved: true,
    user: {
      email: updated.email,
      bookmarks: updated.bookmarks,
      matchedSchemeIds: updated.matchedSchemeIds,
      remindersOptIn: updated.remindersOptIn,
      lang: updated.lang,
      encryptedProfile: updated.encryptedProfile,
    },
  });
});

router.delete('/auth/me', requireUser, (req, res) => {
  deleteUserRecord(req.userEmail);
  return res.json({ deleted: true });
});

export default router;

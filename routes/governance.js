import express from 'express';
import {
  issueAdminToken,
  requireGovernanceAuth,
  timingSafeCompare,
} from '../middleware/adminGuard.js';
import { createRateLimiter } from '../middleware/rateLimiter.js';
import { loadAllSchemes, loadSchemeById, saveScheme } from '../services/schemeLoader.js';
import { runDeadlineReminderJob } from '../services/reminderJob.js';

const router = express.Router();
const authAttemptLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many authentication attempts. Try again later.',
});

// Login endpoint under the hidden slug ONLY (never /admin or /adm)
router.post('/governance/:slug/session', authAttemptLimiter, (req, res) => {
  const configuredSlug = (process.env.ADMIN_PANEL_SLUG || '').trim();
  const configuredKey = (process.env.ADMIN_ACCESS_KEY || '').trim();
  if (!configuredSlug || !configuredKey || /^(adm|admin)$/i.test(configuredSlug)) {
    return res.status(404).json({ error: 'Not found' });
  }
  if (!timingSafeCompare(req.params.slug || '', configuredSlug)) {
    return res.status(404).json({ error: 'Not found' });
  }
  const providedKey = String(req.body?.accessKey || '');
  if (!timingSafeCompare(providedKey, configuredKey)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = issueAdminToken();
  return res.json({ token, expiresInSeconds: 7200 });
});

router.get('/governance/:slug/schemes', requireGovernanceAuth, (req, res) => {
  const schemes = loadAllSchemes({ includeInactive: true });
  const now = Date.now();
  const flagged = schemes.map((s) => {
    const verifiedMs = Date.parse(s.last_verified_date || '');
    const ageDays = Number.isNaN(verifiedMs) ? 999 : Math.floor((now - verifiedMs) / (1000 * 60 * 60 * 24));
    return { ...s, staleOver30Days: ageDays > 30, ageDays };
  });
  return res.json({ count: flagged.length, schemes: flagged });
});

router.post('/governance/:slug/schemes', requireGovernanceAuth, (req, res) => {
  const scheme = req.body;
  if (!scheme?.id || !scheme?.name?.en || !Array.isArray(scheme.source_urls) || scheme.source_urls.length === 0) {
    return res.status(400).json({ error: 'id, localized name, and official source_urls are required.' });
  }
  const saved = saveScheme({
    ...scheme,
    last_verified_date: scheme.last_verified_date || new Date().toISOString().slice(0, 10),
    verification_status: scheme.verification_status || 'verified',
    is_active: scheme.is_active !== false,
  });
  return res.status(201).json({ scheme: saved });
});

router.patch('/governance/:slug/schemes/:id', requireGovernanceAuth, (req, res) => {
  const existing = loadSchemeById(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Scheme not found' });
  const updated = saveScheme({
    ...existing,
    ...req.body,
    id: existing.id,
    last_verified_date: req.body?.last_verified_date || new Date().toISOString().slice(0, 10),
  });
  return res.json({ scheme: updated });
});

router.post('/governance/:slug/reminders/run', requireGovernanceAuth, async (req, res) => {
  const result = await runDeadlineReminderJob(req.body?.referenceDate || new Date());
  return res.json(result);
});

export default router;

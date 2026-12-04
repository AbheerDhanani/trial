import crypto from 'node:crypto';

const BLOCKED_PATH_REGEX = /^\/(?:api\/)?(?:adm|admin|administrator|wp-admin)(?:\/|$)/i;

/**
 * Blocks predictable /admin and /adm paths unconditionally with 404 Not Found.
 */
export function blockPredictableAdminPaths(req, res, next) {
  if (BLOCKED_PATH_REGEX.test(req.path)) {
    return res.status(404).json({ error: 'Not found' });
  }
  return next();
}

function getSessionSecret() {
  return process.env.SESSION_SECRET || crypto.createHash('sha256').update(process.env.ADMIN_ACCESS_KEY || 'dev-ephemeral').digest('hex');
}

export function timingSafeCompare(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function issueAdminToken() {
  const payload = {
    role: 'governance_admin',
    iat: Date.now(),
    exp: Date.now() + 2 * 60 * 60 * 1000, // 2 hours
    nonce: crypto.randomBytes(12).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  if (!timingSafeCompare(sig, expectedSig)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (payload.role !== 'governance_admin' || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

/**
 * Fail-closed middleware for the hidden governance API.
 * If ADMIN_PANEL_SLUG or ADMIN_ACCESS_KEY is unset, returns 404 so nothing is exposed.
 */
export function requireGovernanceAuth(req, res, next) {
  const configuredSlug = (process.env.ADMIN_PANEL_SLUG || '').trim();
  const configuredKey = (process.env.ADMIN_ACCESS_KEY || '').trim();
  if (!configuredSlug || !configuredKey || /^(adm|admin)$/i.test(configuredSlug)) {
    return res.status(404).json({ error: 'Not found' });
  }
  if (!timingSafeCompare(req.params.slug || '', configuredSlug)) {
    return res.status(404).json({ error: 'Not found' });
  }
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const session = verifyAdminToken(token);
  if (!session) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  req.adminSession = session;
  return next();
}

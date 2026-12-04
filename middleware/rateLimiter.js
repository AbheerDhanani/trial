export function createRateLimiter({ windowMs = 60_000, max = 30, message = 'Too many requests. Please try again later.' } = {}) {
  const hits = new Map();

  return function rateLimiter(req, res, next) {
    const key = `${req.ip || 'unknown'}:${req.baseUrl || req.path}`;
    const now = Date.now();
    const record = hits.get(key);

    if (!record || now > record.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (record.count >= max) {
      res.setHeader('Retry-After', Math.ceil((record.resetAt - now) / 1000));
      return res.status(429).json({ error: message });
    }

    record.count += 1;
    return next();
  };
}

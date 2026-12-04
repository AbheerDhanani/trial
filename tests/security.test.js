import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { Duplex } from 'node:stream';
import { createApp } from '../server.js';

function invokeApp(app, { method = 'GET', url = '/', headers = {}, body = null } = {}) {
  return new Promise((resolve) => {
    const payloadStr = body !== null ? (typeof body === 'string' ? body : JSON.stringify(body)) : null;
    const socket = new Duplex({
      read() {},
      write(chunk, enc, cb) {
        cb();
      },
    });
    socket.remoteAddress = '127.0.0.1';

    const req = new http.IncomingMessage(socket);
    req.method = method;
    req.url = url;
    req.originalUrl = url;
    req.headers = {
      host: 'localhost',
      ...(payloadStr !== null
        ? {
            'content-type': 'application/json',
            'content-length': String(Buffer.byteLength(payloadStr)),
          }
        : {}),
      ...headers,
    };

    const res = new http.ServerResponse(req);
    const chunks = [];
    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);

    res.write = (chunk, ...rest) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      return origWrite(chunk, ...rest);
    };
    res.end = (chunk, ...rest) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      const raw = Buffer.concat(chunks).toString('utf8');
      // Strip raw HTTP headers if ServerResponse prepended them into write buffer
      const bodyStart = raw.indexOf('\r\n\r\n');
      const bodyText = bodyStart !== -1 && raw.startsWith('HTTP/') ? raw.slice(bodyStart + 4) : raw;
      let json = null;
      try {
        json = JSON.parse(bodyText);
      } catch {
        // non-json
      }
      const status = res.statusCode;
      origEnd(chunk, ...rest);
      resolve({ status, text: bodyText, json });
    };

    app.handle(req, res);

    if (payloadStr !== null) {
      req.push(Buffer.from(payloadStr));
    }
    req.push(null);
  });
}

test('Security: /admin, /adm, /api/admin, /api/adm always return 404 Not Found', async () => {
  process.env.ADMIN_PANEL_SLUG = 'vault-9f3a-internal';
  process.env.ADMIN_ACCESS_KEY = 'super-strong-test-key-123';
  const app = createApp();

  for (const badPath of ['/admin', '/adm', '/admin/login', '/adm/schemes', '/api/admin', '/api/adm/schemes']) {
    const res = await invokeApp(app, { url: badPath });
    assert.equal(res.status, 404, `Expected 404 for ${badPath}, got ${res.status}`);
  }
});

test('Security: hidden governance route fails closed without valid slug and HMAC token', async () => {
  process.env.ADMIN_PANEL_SLUG = 'vault-9f3a-internal';
  process.env.ADMIN_ACCESS_KEY = 'super-strong-test-key-123';
  const app = createApp();

  const wrongSlug = await invokeApp(app, { url: '/api/governance/wrong-slug/schemes' });
  assert.equal(wrongSlug.status, 404);

  const noToken = await invokeApp(app, { url: '/api/governance/vault-9f3a-internal/schemes' });
  assert.equal(noToken.status, 401);

  const badLogin = await invokeApp(app, {
    method: 'POST',
    url: '/api/governance/vault-9f3a-internal/session',
    body: { accessKey: 'wrong-key' },
  });
  assert.equal(badLogin.status, 401);

  const goodLogin = await invokeApp(app, {
    method: 'POST',
    url: '/api/governance/vault-9f3a-internal/session',
    body: { accessKey: 'super-strong-test-key-123' },
  });
  assert.equal(goodLogin.status, 200);
  assert.ok(goodLogin.json?.token);

  const authed = await invokeApp(app, {
    url: '/api/governance/vault-9f3a-internal/schemes',
    headers: { authorization: `Bearer ${goodLogin.json.token}` },
  });
  assert.equal(authed.status, 200);
  assert.equal(authed.json.count, 72);
});

test('API: /api/schemes returns 72 verified schemes and /api/chat blocks Aadhaar numbers', async () => {
  const app = createApp();
  const schemesRes = await invokeApp(app, { url: '/api/schemes' });
  assert.equal(schemesRes.status, 200);
  assert.equal(schemesRes.json.count, 72);

  const chatRes = await invokeApp(app, {
    method: 'POST',
    url: '/api/chat',
    body: { message: 'My Aadhaar is 1234 5678 9012 check my scheme', lang: 'en' },
  });
  assert.equal(chatRes.status, 200);
  assert.ok(chatRes.json.reply.includes('never enter your Aadhaar'));
});

test('Auth & E2EE: passwordless email link, AES-256-GCM enforcement, and delete-my-data', async () => {
  const app = createApp();
  const reqLink = await invokeApp(app, {
    method: 'POST',
    url: '/api/auth/request-link',
    body: { email: 'citizen-test@example.com', lang: 'mr' },
  });
  assert.equal(reqLink.status, 200);
  assert.ok(reqLink.json.devVerifyToken);

  const verify = await invokeApp(app, {
    method: 'POST',
    url: '/api/auth/verify-link',
    body: { token: reqLink.json.devVerifyToken },
  });
  assert.equal(verify.status, 200);
  const { sessionToken } = verify.json;
  assert.ok(sessionToken);

  // Reject unencrypted plaintext profile
  const rejectPlain = await invokeApp(app, {
    method: 'PUT',
    url: '/api/auth/me',
    headers: { authorization: `Bearer ${sessionToken}` },
    body: { encryptedProfile: { caste: 'SC', income: 10000 } },
  });
  assert.equal(rejectPlain.status, 400);

  // Accept AES-256-GCM encrypted envelope
  const acceptEncrypted = await invokeApp(app, {
    method: 'PUT',
    url: '/api/auth/me',
    headers: { authorization: `Bearer ${sessionToken}` },
    body: {
      encryptedProfile: { alg: 'AES-256-GCM', ciphertext: 'abc123==', iv: 'xyz==', salt: 's==' },
      remindersOptIn: true,
    },
  });
  assert.equal(acceptEncrypted.status, 200);

  // Delete-my-data
  const del = await invokeApp(app, {
    method: 'DELETE',
    url: '/api/auth/me',
    headers: { authorization: `Bearer ${sessionToken}` },
  });
  assert.equal(del.status, 200);
  assert.equal(del.json.deleted, true);
});

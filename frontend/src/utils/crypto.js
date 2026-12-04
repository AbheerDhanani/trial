/**
 * Client-side End-to-End Encryption (Web Crypto API: AES-256-GCM + PBKDF2-SHA256)
 * Sensitive user profile data (caste, income, disability, landholding) is encrypted
 * inside the browser before local persistence or optional cloud storage.
 */

const DEVICE_KEY_STORAGE = 'haq_saathi_device_secret_v1';

function toBase64(bytes) {
  let binary = '';
  const arr = new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i++) {
    binary += String.fromCharCode(arr[i]);
  }
  return btoa(binary);
}

function fromBase64(b64) {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function getOrCreateDeviceSecret() {
  try {
    let secret = localStorage.getItem(DEVICE_KEY_STORAGE);
    if (!secret) {
      const rnd = crypto.getRandomValues(new Uint8Array(32));
      secret = toBase64(rnd);
      localStorage.setItem(DEVICE_KEY_STORAGE, secret);
    }
    return secret;
  } catch {
    return 'ephemeral-session-key';
  }
}

async function deriveAesKey(passphrase, saltBytes) {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: 120000,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptProfilePayload(plainObj, passphrase = getOrCreateDeviceSecret()) {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('Web Crypto API is unavailable in this browser context.');
  }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(passphrase, salt);
  const encoded = new TextEncoder().encode(JSON.stringify(plainObj));
  const cipherBuffer = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
  return {
    alg: 'AES-256-GCM',
    kdf: 'PBKDF2-SHA256',
    iterations: 120000,
    salt: toBase64(salt),
    iv: toBase64(iv),
    ciphertext: toBase64(cipherBuffer),
    encryptedAt: new Date().toISOString(),
  };
}

export async function decryptProfilePayload(envelope, passphrase = getOrCreateDeviceSecret()) {
  if (!envelope || !envelope.ciphertext || !envelope.iv || !envelope.salt) {
    return null;
  }
  const salt = fromBase64(envelope.salt);
  const iv = fromBase64(envelope.iv);
  const ciphertext = fromBase64(envelope.ciphertext);
  const key = await deriveAesKey(passphrase, salt);
  const plainBuffer = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
  return JSON.parse(new TextDecoder().decode(plainBuffer));
}

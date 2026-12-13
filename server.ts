import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.set('trust proxy', 1);
app.use(express.json({ limit: '64kb' }));

// Ephemeral HMAC signing key (server memory only)
const SESSION_SECRET = crypto.randomBytes(32);

// One-time claimed scrypt hash when process.env.ADMIN_PIN is not configured
let claimedPinSalt: string | null = null;
let claimedPinHash: Buffer | null = null;

// Simple in-memory rate limiter for PIN attempts
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

function getConfiguredPin(): string {
  return (process.env.ADMIN_PIN || '').trim();
}

function hashPin(pin: string, salt: string): Buffer {
  return crypto.scryptSync(pin, salt, 64);
}

function verifyPinAgainstEnv(candidate: string, configured: string): boolean {
  const candidateBuf = Buffer.from(candidate, 'utf8');
  const configuredBuf = Buffer.from(configured, 'utf8');
  if (candidateBuf.length !== configuredBuf.length) {
    // Compare equal-length SHA-256 digests so timing does not leak length
    const h1 = crypto.createHash('sha256').update(candidateBuf).digest();
    const h2 = crypto.createHash('sha256').update(configuredBuf).digest();
    crypto.timingSafeEqual(h1, h2);
    return false;
  }
  return crypto.timingSafeEqual(candidateBuf, configuredBuf);
}

function signAdminToken(): string {
  const payload = JSON.stringify({
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + 2 * 60 * 60 * 1000, // 2 hours
    jti: crypto.randomBytes(12).toString('hex'),
  });
  const encoded = Buffer.from(payload, 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const decoded = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as { role?: string; exp?: number };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = failedAttempts.get(ip);
  if (!record || record.resetAt < now) return true;
  return record.count < 10;
}

function recordFailure(ip: string): void {
  const now = Date.now();
  const record = failedAttempts.get(ip);
  if (!record || record.resetAt < now) {
    failedAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
  } else {
    record.count += 1;
  }
}

// Check whether an Admin PIN is configured or needs first-run setup
app.get('/api/admin/status', (req, res) => {
  const configured = getConfiguredPin().length > 0;
  const claimed = claimedPinHash !== null;
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const unlocked = token ? verifyAdminToken(token) : false;

  res.json({
    pinConfigured: configured || claimed,
    source: configured ? 'env' : claimed ? 'claimed' : 'unset',
    unlocked,
  });
});

// One-time bootstrap to claim an Admin PIN when process.env.ADMIN_PIN is unset
app.post('/api/admin/setup', (req, res) => {
  if (getConfiguredPin().length > 0) {
    res.status(409).json({
      error: 'Admin PIN is already configured via server environment variables.',
    });
    return;
  }

  if (claimedPinHash !== null) {
    res.status(409).json({
      error: 'Admin PIN has already been claimed. Enter your PIN to unlock.',
    });
    return;
  }

  const pin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
  if (pin.length < 6 || pin.length > 128) {
    res.status(400).json({
      error: 'Admin PIN must be between 6 and 128 characters.',
    });
    return;
  }

  const salt = crypto.randomBytes(16).toString('hex');
  claimedPinSalt = salt;
  claimedPinHash = hashPin(pin, salt);

  const token = signAdminToken();
  res.json({ unlocked: true, token });
});

// Verify Admin PIN and issue an in-memory Bearer token
app.post('/api/admin/unlock', (req, res) => {
  const ip = req.ip || 'unknown';
  if (!checkRateLimit(ip)) {
    res.status(429).json({
      error: 'Too many failed PIN attempts. Please wait 15 minutes and try again.',
    });
    return;
  }

  const pin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
  if (!pin) {
    res.status(400).json({ error: 'Please enter the Admin PIN.' });
    return;
  }

  const envPin = getConfiguredPin();
  let valid = false;

  if (envPin.length > 0) {
    valid = verifyPinAgainstEnv(pin, envPin);
  } else if (claimedPinSalt && claimedPinHash) {
    const candidateHash = hashPin(pin, claimedPinSalt);
    valid = crypto.timingSafeEqual(candidateHash, claimedPinHash);
  } else {
    res.status(400).json({
      error: 'No Admin PIN has been configured yet. Please set one first.',
    });
    return;
  }

  if (!valid) {
    recordFailure(ip);
    res.status(401).json({ error: 'Incorrect Admin PIN.' });
    return;
  }

  failedAttempts.delete(ip);
  const token = signAdminToken();
  res.json({ unlocked: true, token });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`WorkVibe AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

import crypto from 'node:crypto';

const EPHEMERAL_FALLBACK_KEY = crypto.randomBytes(32).toString('hex');

function getSigningSecret(): string {
  const envSecret = process.env['SESSION_SECRET'];
  return envSecret && envSecret.trim().length >= 16 ? envSecret.trim() : EPHEMERAL_FALLBACK_KEY;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string | null | undefined): boolean {
  if (!storedHash || !storedHash.startsWith('scrypt$')) return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3) return false;
  const [, salt, hashHex] = parts;
  if (!salt || !hashHex) return false;

  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(hashHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export interface SessionPayload {
  userId: number;
  email: string;
  role: string;
  exp: number;
}

export function createSessionToken(userId: number, email: string, role: string): string {
  const payload: SessionPayload = {
    userId,
    email,
    role,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(body)
    .digest('base64url');
  return `ct.${body}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  if (!token || !token.startsWith('ct.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [, body, sig] = parts;
  if (!body || !sig) return null;

  try {
    const expectedSig = crypto
      .createHmac('sha256', getSigningSecret())
      .update(body)
      .digest('base64url');
    const a = Buffer.from(sig, 'utf8');
    const b = Buffer.from(expectedSig, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload;
    if (!payload.userId || !payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function generateReferenceNo(): string {
  const year = new Date().getFullYear();
  const num = crypto.randomInt(100000, 999999);
  return `CT-${year}-${num}`;
}

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

export interface ValidatedImage {
  dataUrl: string;
  mime: string;
  safeName: string;
}

export function validateImageUpload(rawDataUrl: unknown, rawFileName: unknown): ValidatedImage | null {
  if (typeof rawDataUrl !== 'string' || !rawDataUrl.trim()) return null;

  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/.exec(rawDataUrl.trim());
  if (!match) {
    throw new Error('Only JPEG, PNG, or WebP images are permitted.');
  }

  const mime = match[1];
  const base64Body = match[2].replace(/\s+/g, '');
  if (!ALLOWED_IMAGE_MIMES.has(mime)) {
    throw new Error('Unsupported image format.');
  }

  const buf = Buffer.from(base64Body, 'base64');
  if (buf.length === 0 || buf.length > MAX_IMAGE_BYTES) {
    throw new Error('Image must be smaller than 2 MB.');
  }

  // Verify magic bytes
  const isJpeg = buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPng =
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a;
  const isWebp =
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP';

  if ((mime === 'image/jpeg' && !isJpeg) || (mime === 'image/png' && !isPng) || (mime === 'image/webp' && !isWebp)) {
    throw new Error('Uploaded file content does not match its declared image type.');
  }

  const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  const baseName =
    typeof rawFileName === 'string'
      ? rawFileName.replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 40)
      : 'evidence';
  const safeName = `${baseName.replace(/\.[^.]+$/, '') || 'evidence'}.${ext}`;

  return {
    dataUrl: `data:${mime};base64,${buf.toString('base64')}`,
    mime,
    safeName,
  };
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function normalizeSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

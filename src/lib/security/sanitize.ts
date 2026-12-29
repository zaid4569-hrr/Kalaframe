/**
 * Input Sanitization, Magic-Byte Image Validation, HMAC & CSRF Origin Verification
 */
import crypto from 'crypto';

const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
  '/': '&#x2F;',
  '`': '&#x60;',
};

/**
 * Escapes HTML special characters to prevent reflected/stored XSS.
 */
export function escapeHtml(input: string): string {
  return input.replace(/[&<>"'`/]/g, (char) => HTML_ESCAPE_MAP[char] ?? char);
}

/**
 * Strips HTML tags and control characters from user-supplied text.
 */
export function stripHtml(input: string): string {
  return input
    .replace(/<[^>]*>?/gm, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

/**
 * Sanitizes plain user text (strips HTML tags, normalizes whitespace).
 */
export function sanitizeText(input: string, maxLength = 2000): string {
  const cleaned = stripHtml(input).replace(/\s+/g, ' ').trim();
  return cleaned.slice(0, maxLength);
}

/**
 * Validates and sanitizes a URL, allowing only http:, https:, or relative / paths.
 * Blocks javascript:, data:, vbscript:, etc.
 */
export function sanitizeUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Recursively sanitizes string values in a plain object or array.
 */
export function sanitizeObject<T>(value: T): T {
  if (typeof value === 'string') {
    return stripHtml(value) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeObject(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        continue; // Guard against prototype pollution
      }
      result[key] = sanitizeObject(val);
    }
    return result as T;
  }
  return value;
}

// ---------------------------------------------------------------------------
// Safe Filename & Magic-Byte Image Validation
// ---------------------------------------------------------------------------

export type AllowedImageMime = 'image/jpeg' | 'image/png' | 'image/webp';

export interface ImageValidationResult {
  valid: boolean;
  detectedMime?: AllowedImageMime;
  error?: string;
}

const DEFAULT_MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

/**
 * Sanitizes an uploaded filename to prevent path traversal and special chars.
 */
export function sanitizeFilename(filename: string): string {
  const base = filename.split(/[/\\]/).pop() ?? 'upload';
  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^\.+/, '');
  return cleaned.slice(0, 100) || 'upload';
}

/**
 * Generates a collision-resistant storage key for customizer uploads.
 */
export function generateSafeStorageKey(
  userId: string,
  mimeType: AllowedImageMime
): string {
  const ext =
    mimeType === 'image/jpeg' ? 'jpg' : mimeType === 'image/png' ? 'png' : 'webp';
  const safeUser = userId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'anon';
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `custom-uploads/${safeUser}/${randomPart}.${ext}`;
}

/**
 * Inspects file magic bytes to verify genuine JPEG, PNG, or WebP content.
 * Prevents spoofed Content-Type / extension attacks.
 */
export function validateImageMagicBytes(
  bytes: Uint8Array | ArrayBuffer,
  declaredMime?: string,
  maxBytes: number = DEFAULT_MAX_IMAGE_BYTES
): ImageValidationResult {
  const buf = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);

  if (buf.byteLength < 12) {
    return { valid: false, error: 'File is too small or empty' };
  }

  if (buf.byteLength > maxBytes) {
    return {
      valid: false,
      error: `File exceeds maximum allowed size of ${Math.round(maxBytes / (1024 * 1024))} MB`,
    };
  }

  let detectedMime: AllowedImageMime | undefined;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    detectedMime = 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  else if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    detectedMime = 'image/png';
  }
  // WebP: "RIFF" (0..3) + 4 bytes size + "WEBP" (8..11)
  else if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    detectedMime = 'image/webp';
  }

  if (!detectedMime) {
    return {
      valid: false,
      error: 'Unsupported or invalid image format. Only JPEG, PNG, and WebP are allowed.',
    };
  }

  if (declaredMime && declaredMime !== detectedMime) {
    // Normalize image/jpg alias
    const normalizedDeclared = declaredMime === 'image/jpg' ? 'image/jpeg' : declaredMime;
    if (normalizedDeclared !== detectedMime) {
      return {
        valid: false,
        error: `Declared MIME type (${declaredMime}) does not match file signature (${detectedMime})`,
      };
    }
  }

  return { valid: true, detectedMime };
}

// ---------------------------------------------------------------------------
// CSRF Origin Verification
// ---------------------------------------------------------------------------

/**
 * Verifies that state-mutating requests (POST, PUT, PATCH, DELETE) originate
 * from a trusted same-origin or explicitly allowed origin.
 * Webhook routes using HMAC signatures should skip this check.
 */
export function verifyCsrfOrigin(
  request: Request,
  additionalAllowedOrigins: string[] = []
): { valid: boolean; reason?: string } {
  const method = request.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return { valid: true };
  }

  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');

  const allowedOrigins = new Set<string>(additionalAllowedOrigins);
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    try {
      allowedOrigins.add(new URL(process.env.NEXT_PUBLIC_SITE_URL).origin);
    } catch {
      // Ignore malformed env var
    }
  }
  if (host) {
    allowedOrigins.add(`https://${host}`);
    allowedOrigins.add(`http://${host}`);
  }

  if (origin) {
    if (allowedOrigins.has(origin)) {
      return { valid: true };
    }
    return { valid: false, reason: `Untrusted Origin header: ${origin}` };
  }

  if (referer) {
    try {
      const refOrigin = new URL(referer).origin;
      if (allowedOrigins.has(refOrigin)) {
        return { valid: true };
      }
      return { valid: false, reason: `Untrusted Referer origin: ${refOrigin}` };
    } catch {
      return { valid: false, reason: 'Malformed Referer header' };
    }
  }

  // In non-browser server-to-server calls without Origin/Referer, reject by default
  // unless in local test/development without browser headers
  if (process.env.NODE_ENV === 'production') {
    return { valid: false, reason: 'Missing Origin and Referer headers' };
  }

  return { valid: true };
}

// ---------------------------------------------------------------------------
// HMAC-SHA256 Constant-Time Signature Verification
// ---------------------------------------------------------------------------

/**
 * Computes an HMAC-SHA256 hex digest for `payload` using `secret` and compares
 * it in constant time against `signatureHex`.
 */
export function verifyHmacSha256Hex(
  payload: string,
  signatureHex: string,
  secret: string
): boolean {
  if (!signatureHex || !secret) return false;
  if (!/^[0-9a-f]+$/i.test(signatureHex) || signatureHex.length % 2 !== 0) {
    return false;
  }
  const expected = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  const bufA = Buffer.from(expected, 'hex');
  const bufB = Buffer.from(signatureHex, 'hex');
  if (bufA.length !== bufB.length || bufA.length === 0) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

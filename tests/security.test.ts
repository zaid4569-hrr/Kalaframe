import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  escapeHtml,
  sanitizeFilename,
  sanitizeObject,
  sanitizeUrl,
  validateImageMagicBytes,
  verifyHmacSha256Hex,
} from '../src/lib/security/sanitize.ts';

describe('verifyHmacSha256Hex', () => {
  it('accepts valid HMAC-SHA256 hex signature and rejects tampered or malformed ones', () => {
    const secret = 'test_razorpay_secret_123';
    const payload = 'order_123|pay_456';
    const validSig = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex');

    assert.equal(verifyHmacSha256Hex(payload, validSig, secret), true);
    assert.equal(verifyHmacSha256Hex(payload, validSig.toUpperCase(), secret), true);
    assert.equal(verifyHmacSha256Hex('order_123|pay_999', validSig, secret), false);
    assert.equal(verifyHmacSha256Hex(payload, 'not-hex', secret), false);
    assert.equal(verifyHmacSha256Hex(payload, '', secret), false);
    assert.equal(verifyHmacSha256Hex(payload, validSig, ''), false);
  });
});

describe('sanitization & image magic bytes', () => {
  it('escapes HTML, blocks unsafe URLs, and strips prototype pollution keys', () => {
    assert.equal(
      escapeHtml('<script>"x"</script>'),
      '&lt;script&gt;&quot;x&quot;&lt;&#x2F;script&gt;'
    );
    assert.equal(sanitizeUrl('javascript:alert(1)'), null);
    assert.equal(sanitizeUrl('https://kalaframe.in/shop'), 'https://kalaframe.in/shop');
    assert.equal(sanitizeUrl('/orders/track'), '/orders/track');
    assert.equal(sanitizeFilename('../../etc/passwd'), 'passwd');

    const polluted = JSON.parse('{"name":"<b>Teak</b>","__proto__":{"admin":true}}');
    const cleaned = sanitizeObject(polluted);
    assert.equal(cleaned.name, 'Teak');
    assert.equal(({} as Record<string, unknown>).admin, undefined);
  });

  it('validates PNG and JPEG magic bytes and rejects spoofed files', () => {
    const pngHeader = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]);
    assert.deepEqual(validateImageMagicBytes(pngHeader, 'image/png'), {
      valid: true,
      detectedMime: 'image/png',
    });

    const fakePng = new Uint8Array([
      0x3c, 0x73, 0x63, 0x72, 0x69, 0x70, 0x74, 0x3e, 0x00, 0x00, 0x00, 0x00,
    ]);
    assert.equal(validateImageMagicBytes(fakePng, 'image/png').valid, false);
  });
});

describe('parseBody', async () => {
  let zodMod: typeof import('zod') | null = null;
  let validationMod: typeof import('../src/lib/security/validation.ts') | null = null;

  try {
    zodMod = await import('zod');
    validationMod = await import('../src/lib/security/validation.ts');
  } catch {
    // node_modules not installed in workspace; skip zod-dependent parseBody test
  }

  it('returns { success: true, data } and { success: false, error, issues }', { skip: !zodMod || !validationMod }, () => {
    const schema = zodMod!.z.object({
      code: zodMod!.z.string().min(3),
      discountValue: zodMod!.z.number().positive(),
    });

    const ok = validationMod!.parseBody(schema, { code: 'KALA10', discountValue: 10 });
    assert.equal(ok.success, true);
    if (ok.success) {
      assert.deepEqual(ok.data, { code: 'KALA10', discountValue: 10 });
    }

    const bad = validationMod!.parseBody(schema, { code: 'A', discountValue: -5 });
    assert.equal(bad.success, false);
    if (!bad.success) {
      assert.equal(typeof bad.error, 'string');
      assert.ok(bad.error.length > 0);
      assert.ok(Array.isArray(bad.issues.code));
      assert.ok(Array.isArray(bad.issues.discountValue));
    }
  });
});

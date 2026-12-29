import { NextResponse } from 'next/server';
import { getOptionalUser } from '@/lib/security/auth-guard';
import { checkRateLimit, getClientIp, rateLimitHeaders } from '@/lib/security/rate-limit';
import {
  generateSafeStorageKey,
  sanitizeFilename,
  validateImageMagicBytes,
  verifyCsrfOrigin,
} from '@/lib/security/sanitize';
import { createAdminClient } from '@/lib/supabase/admin';

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const BUCKET_NAME = 'custom-uploads';

export async function POST(request: Request) {
  const csrf = verifyCsrfOrigin(request);
  if (!csrf.valid) {
    return NextResponse.json(
      { error: csrf.reason ?? 'Invalid request origin' },
      { status: 403 }
    );
  }

  const ip = getClientIp(request);
  const authUser = await getOptionalUser();
  const rateKey = authUser ? `upload:user:${authUser.userId}` : `upload:ip:${ip}`;
  const rl = await checkRateLimit(rateKey, 'upload');

  if (!rl.success) {
    return NextResponse.json(
      { error: 'Upload rate limit exceeded. Please wait a minute and try again.' },
      { status: 429, headers: rateLimitHeaders(rl) }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: 'Expected multipart/form-data payload' },
      { status: 400, headers: rateLimitHeaders(rl) }
    );
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: 'Missing image file field ("file")' },
      { status: 400, headers: rateLimitHeaders(rl) }
    );
  }

  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: 'File must be between 1 byte and 10 MB' },
      { status: 400, headers: rateLimitHeaders(rl) }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  const magicCheck = validateImageMagicBytes(bytes, file.type || undefined, MAX_UPLOAD_BYTES);

  if (!magicCheck.valid || !magicCheck.detectedMime) {
    return NextResponse.json(
      { error: magicCheck.error ?? 'Invalid image file' },
      { status: 400, headers: rateLimitHeaders(rl) }
    );
  }

  const ownerId = authUser?.userId ?? `guest-${ip.replace(/[^a-zA-Z0-9]/g, '')}`;
  const storageKey = generateSafeStorageKey(ownerId, magicCheck.detectedMime);
  const originalFilename = sanitizeFilename(file.name || 'custom-photo');

  const adminClient = createAdminClient();
  if (adminClient) {
    try {
      const { error: uploadError } = await adminClient.storage
        .from(BUCKET_NAME)
        .upload(storageKey, bytes, {
          contentType: magicCheck.detectedMime,
          upsert: false,
          cacheControl: '3600',
        });

      if (uploadError) {
        return NextResponse.json(
          { error: 'Failed to store uploaded photo' },
          { status: 500, headers: rateLimitHeaders(rl) }
        );
      }

      const { data: signedData } = await adminClient.storage
        .from(BUCKET_NAME)
        .createSignedUrl(storageKey, 60 * 60 * 24 * 7);

      return NextResponse.json(
        {
          storageKey,
          bucket: BUCKET_NAME,
          mimeType: magicCheck.detectedMime,
          size: file.size,
          originalFilename,
          url: signedData?.signedUrl ?? null,
          persisted: true,
        },
        { status: 201, headers: rateLimitHeaders(rl) }
      );
    } catch {
      return NextResponse.json(
        { error: 'Storage service unavailable' },
        { status: 503, headers: rateLimitHeaders(rl) }
      );
    }
  }

  // Local fallback when Supabase Storage env vars are not configured
  return NextResponse.json(
    {
      storageKey,
      bucket: BUCKET_NAME,
      mimeType: magicCheck.detectedMime,
      size: file.size,
      originalFilename,
      url: null,
      persisted: false,
      note: 'Validated locally (Supabase Storage not configured)',
    },
    { status: 201, headers: rateLimitHeaders(rl) }
  );
}

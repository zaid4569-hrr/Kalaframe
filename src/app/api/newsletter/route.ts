import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { parseWithSchema } from "@/lib/security/validation";

const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").max(254).toLowerCase(),
  source: z.string().trim().max(64).optional().default("footer"),
});

export async function POST(request: NextRequest) {
  const rl = await checkRateLimit(getClientIp(request), "api");
  if (!rl.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = parseWithSchema(newsletterSchema, body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  if (supabase) {
    const { error } = await supabase.from("newsletter_subscribers").upsert(
      {
        email: parsed.data.email,
        source: parsed.data.source,
        is_active: true,
        unsubscribed_at: null,
      },
      { onConflict: "email" }
    );

    if (error) {
      return NextResponse.json(
        { error: "Could not subscribe right now. Please try again." },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({
    subscribed: true,
    message: "Welcome to KalaFrame Studio! Check your inbox for 10% off.",
  });
}

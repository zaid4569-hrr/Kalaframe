"use client";

import React, { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleReset(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!isSupabaseConfigured()) {
      setError("Authentication is not configured in this environment.");
      return;
    }

    const supabase = createClient();
    if (!supabase) return;

    setLoading(true);
    try {
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(
        email.trim().toLowerCase(),
        {
          redirectTo: `${window.location.origin}/auth/callback?next=/account`,
        }
      );

      if (resetErr) {
        setError(resetErr.message);
        setLoading(false);
        return;
      }

      setSent(true);
    } catch {
      setError("Failed to send reset link. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <Card className="w-full p-7 sm:p-8 space-y-5">
        {sent ? (
          <div className="text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E7F3EC] text-[#2D5A3C]">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h1 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-[#141413]">
              Check your inbox
            </h1>
            <p className="text-sm text-[#5C5A55]">
              If an account exists for <strong>{email}</strong>, we&apos;ve sent
              instructions to reset your password.
            </p>
            <Link href="/login" className="inline-block">
              <Button variant="primary">Return to Sign In</Button>
            </Link>
          </div>
        ) : (
          <>
            <div>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C5A55] hover:text-[#141413]"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
              </Link>
              <h1 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-[#141413]">
                Reset Password
              </h1>
              <p className="mt-1 text-xs text-[#5C5A55]">
                Enter your registered email address and we&apos;ll send a
                password recovery link.
              </p>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#141413] mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5C5A55]" />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#141413]/15 bg-[#FAF8F5] py-2.5 pl-10 pr-3.5 text-sm focus:border-[#B45309] focus:outline-none"
                  />
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                disabled={loading}
              >
                {loading ? "Sending..." : "Send Reset Link"}
              </Button>
            </form>
          </>
        )}
      </Card>
    </div>
  );
}

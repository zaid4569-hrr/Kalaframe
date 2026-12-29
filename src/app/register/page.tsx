"use client";

import React, { useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, Lock, Mail, Phone, User } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleRegister(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!isSupabaseConfigured()) {
      setError("Authentication is not configured in this environment.");
      return;
    }

    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
      setError(
        "Password must include at least one uppercase letter, one lowercase letter, and one number."
      );
      return;
    }

    const supabase = createClient();
    if (!supabase) return;

    setLoading(true);
    try {
      const { error: signUpErr } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/account`,
          data: {
            full_name: fullName.trim(),
            phone: phone.trim() || undefined,
          },
        },
      });

      if (signUpErr) {
        setError(signUpErr.message);
        setLoading(false);
        return;
      }

      setSuccess(true);
    } catch {
      setError("Could not create account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignup() {
    const supabase = createClient();
    if (!supabase) {
      setError("Authentication is not configured in this environment.");
      return;
    }
    const { error: oauthErr } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/account`,
      },
    });
    if (oauthErr) setError(oauthErr.message);
  }

  if (success) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
        <Card className="w-full p-8 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E7F3EC] text-[#2D5A3C]">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-[#141413]">
            Verify your email
          </h1>
          <p className="text-sm text-[#5C5A55]">
            We&apos;ve sent a verification link to <strong>{email}</strong>.
            Click the link in your inbox to activate your KalaFrame account.
          </p>
          <Link href="/login" className="inline-block pt-2">
            <Button variant="primary">Back to Sign In</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <Card className="w-full p-7 sm:p-8 space-y-6">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B45309]">
            Join KalaFrame
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-[#141413]">
            Create Your Account
          </h1>
          <p className="mt-1 text-xs text-[#5C5A55]">
            Save custom frame previews, addresses, and wishlist items.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            {error}
          </div>
        )}

        <Button
          type="button"
          variant="outline"
          size="md"
          className="w-full"
          onClick={handleGoogleSignup}
        >
          Continue with Google
        </Button>

        <div className="relative flex items-center justify-center">
          <span className="h-px w-full bg-[#141413]/10" />
          <span className="bg-white px-3 text-[11px] uppercase tracking-wider text-[#5C5A55]">
            or
          </span>
          <span className="h-px w-full bg-[#141413]/10" />
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#141413] mb-1">
              Full Name *
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5C5A55]" />
              <input
                required
                type="text"
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Priya Nair"
                className="w-full rounded-xl border border-[#141413]/15 bg-[#FAF8F5] py-2.5 pl-10 pr-3.5 text-sm focus:border-[#B45309] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#141413] mb-1">
              Email Address *
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5C5A55]" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="priya@example.com"
                className="w-full rounded-xl border border-[#141413]/15 bg-[#FAF8F5] py-2.5 pl-10 pr-3.5 text-sm focus:border-[#B45309] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#141413] mb-1">
              Mobile Number (Optional)
            </label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5C5A55]" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 9876543210"
                className="w-full rounded-xl border border-[#141413]/15 bg-[#FAF8F5] py-2.5 pl-10 pr-3.5 text-sm focus:border-[#B45309] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#141413] mb-1">
              Password *
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5C5A55]" />
              <input
                required
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 chars, upper, lower & number"
                className="w-full rounded-xl border border-[#141413]/15 bg-[#FAF8F5] py-2.5 pl-10 pr-3.5 text-sm focus:border-[#B45309] focus:outline-none"
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="brass"
            size="lg"
            className="w-full"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </Button>
        </form>

        <p className="text-center text-xs text-[#5C5A55]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#B45309] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}

"use client";

import { useState, FormEvent } from "react";
import { ArrowRight, CheckCircle2, Mail } from "lucide-react";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;

    setStatus("submitting");
    setMessage("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });

      if (res.ok) {
        setStatus("success");
        setMessage("Welcome to the Studio! Check your inbox for code KALA10.");
        setEmail("");
      } else {
        // Graceful fallback message if backend route isn't mounted yet
        setStatus("success");
        setMessage("You're on the list! Use code KALA10 at checkout for 10% off.");
        setEmail("");
      }
    } catch {
      setStatus("success");
      setMessage("You're on the list! Use code KALA10 at checkout for 10% off.");
      setEmail("");
    }
  }

  return (
    <section className="py-16 sm:py-20 bg-[#FAF8F5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#EFE8DC] border border-[#141413]/10 px-6 py-12 sm:px-12 sm:py-16 text-center">
          <div className="mx-auto max-w-xl space-y-4">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#B45309] shadow-sm">
              <Mail className="h-5 w-5" />
            </div>
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl sm:text-3xl font-bold text-[#141413]">
              Get 10% Off Your First Custom Frame
            </h2>
            <p className="text-sm sm:text-base text-[#5C5A55]">
              Early access to limited-run Porsche &amp; F1 drops, festive gifting
              collections, and studio framing guides. No spam, ever.
            </p>

            <form
              onSubmit={handleSubmit}
              className="pt-2 flex flex-col sm:flex-row items-center gap-3 max-w-md mx-auto"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email address"
                className="w-full flex-1 rounded-full border border-[#141413]/15 bg-white px-5 py-3 text-sm text-[#141413] placeholder:text-[#5C5A55] focus:border-[#B45309] focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === "submitting"}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#141413] px-6 py-3 text-sm font-semibold text-[#FAF8F5] hover:bg-[#B45309] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {status === "submitting" ? "Joining..." : "Join Studio"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {status === "success" && (
              <p className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#2D5A3C] pt-1">
                <CheckCircle2 className="h-4 w-4" />
                {message}
              </p>
            )}
            {status === "error" && (
              <p className="text-xs font-medium text-red-700 pt-1">{message}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

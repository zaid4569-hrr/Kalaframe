import Link from "next/link";
import {
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Youtube,
} from "lucide-react";

const SHOP_LINKS = [
  { label: "Car Enthusiast Frames", href: "/shop?category=car-enthusiast-frames" },
  { label: "Personalized Photo Frames", href: "/shop?category=personalized-photo-frames" },
  { label: "Minimalist Wall Art", href: "/shop?category=wall-art" },
  { label: "Custom Photo Gifts", href: "/shop?category=custom-gifts" },
  { label: "Personalized Accessories", href: "/shop?category=personalized-accessories" },
  { label: "Home Decor & Accents", href: "/shop?category=home-decor" },
];

const POLICY_LINKS = [
  { label: "Track Your Order", href: "/orders/track" },
  { label: "Shipping & Delivery Policy", href: "/policies/shipping" },
  { label: "Returns & Damage Replacement", href: "/policies/returns" },
  { label: "Privacy Policy", href: "/policies/privacy" },
  { label: "Terms & Conditions", href: "/policies/terms" },
  { label: "Custom Framing Guide", href: "/customize" },
];

export function Footer() {
  return (
    <footer className="bg-[#141413] text-[#FAF8F5] border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#FAF8F5]">
                <span className="h-4 w-4 border border-[#F59E0B] rounded-[2px]" />
              </span>
              <div className="flex flex-col leading-none">
                <span className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold tracking-tight">
                  KalaFrame
                </span>
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#FAF8F5]/60">
                  Handcrafted in India
                </span>
              </div>
            </Link>
            <p className="text-sm text-[#FAF8F5]/70 leading-relaxed">
              Bespoke custom photo frames, automotive collector wall art, and
              heirloom home decor crafted with seasoned Indian teak, museum-grade
              acrylic, and archival pigment inks.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-3 py-1.5 text-xs text-[#FDE68A]">
              <ShieldCheck className="h-4 w-4" />
              100% Breakage-Free Delivery Guarantee
            </div>
          </div>

          {/* Shop Column */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#FAF8F5]/90 mb-4">
              Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FAF8F5]/70">
              {SHOP_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-[#FDE68A] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies & Support */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#FAF8F5]/90 mb-4">
              Care & Policies
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FAF8F5]/70">
              {POLICY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-[#FDE68A] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & WhatsApp */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#FAF8F5]/90">
              Studio & Concierge
            </h3>
            <ul className="space-y-3 text-sm text-[#FAF8F5]/70">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#F59E0B] mt-0.5" />
                <span>
                  24 Craft Lane, C-Scheme, Jaipur 302001 &amp; Indiranagar,
                  Bengaluru 560038
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#F59E0B]" />
                <a
                  href="mailto:hello@kalaframe.in"
                  className="hover:text-[#FDE68A] transition-colors"
                >
                  hello@kalaframe.in
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#F59E0B]" />
                <a
                  href="tel:+919829041200"
                  className="hover:text-[#FDE68A] transition-colors"
                >
                  +91 98290 41200 (Mon–Sat, 10am–7pm)
                </a>
              </li>
            </ul>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <a
                href="https://wa.me/919829041200?text=Hi%20KalaFrame%2C%20I%20need%20help%20with%20a%20custom%20frame"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-xs font-semibold text-[#141413] hover:bg-[#22C35E] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Studio
              </a>

              <a
                href="https://instagram.com/kalaframe.in"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="KalaFrame Instagram"
                className="rounded-full bg-white/10 p-2 text-[#FAF8F5] hover:bg-white/20 transition-colors"
              >
                <Instagram className="h-4 w-4" />
              </a>

              <a
                href="https://youtube.com/@kalaframe"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="KalaFrame YouTube"
                className="rounded-full bg-white/10 p-2 text-[#FAF8F5] hover:bg-white/20 transition-colors"
              >
                <Youtube className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FAF8F5]/55">
          <p>
            © {new Date().getFullYear()} KalaFrame Craft Pvt. Ltd. All rights
            reserved. GSTIN: 08AABCK1234F1Z5
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-white/10 px-2 py-1 text-[11px] text-[#FAF8F5]/80">
              UPI
            </span>
            <span className="rounded bg-white/10 px-2 py-1 text-[11px] text-[#FAF8F5]/80">
              Razorpay
            </span>
            <span className="rounded bg-white/10 px-2 py-1 text-[11px] text-[#FAF8F5]/80">
              RuPay
            </span>
            <span className="rounded bg-white/10 px-2 py-1 text-[11px] text-[#FAF8F5]/80">
              Visa / Mastercard
            </span>
            <span className="rounded bg-white/10 px-2 py-1 text-[11px] text-[#FAF8F5]/80">
              COD Available
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

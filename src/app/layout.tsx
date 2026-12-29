import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { TrackingScripts } from "@/components/analytics/TrackingScripts";
import { CartProvider } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { OrganizationJsonLd, WebSiteJsonLd } from "@/components/seo/JsonLd";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://kalaframe.in"
  ),
  title: {
    default: "KalaFrame — Custom Photo Frames, Car Enthusiast Art & Home Decor",
    template: "%s | KalaFrame India",
  },
  description:
    "Handcrafted custom photo frames, Porsche & supercar collector wall art, solid Indian teak frames, and personalized gifts. Free pan-India shipping above ₹999.",
  keywords: [
    "custom photo frames India",
    "car enthusiast frames",
    "Porsche wall art India",
    "personalized photo gifts",
    "teak wood photo frames",
    "minimalist wall art",
    "KalaFrame",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "KalaFrame",
    title: "KalaFrame — Bespoke Frames & Collector Wall Art",
    description:
      "Handcrafted in India with solid teak, museum acrylic, and archival inks. Design your custom frame online.",
  },
  twitter: {
    card: "summary_large_image",
    title: "KalaFrame — Custom Photo Frames & Car Art",
    description:
      "Handcrafted in India. Custom photo frames, supercar collector prints & heirloom gifts.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${inter.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#141413] antialiased selection:bg-[#B45309]/20 selection:text-[#141413]">
        <OrganizationJsonLd />
        <WebSiteJsonLd />
        <TrackingScripts />
        <CartProvider>
          <AnnouncementBar />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}

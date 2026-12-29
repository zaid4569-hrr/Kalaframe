import Image from "next/image";
import Link from "next/link";
import { Instagram } from "lucide-react";

const GALLERY_POSTS = [
  {
    src: "/images/products/porsche-911-gt3-frame.svg",
    alt: "Porsche 911 GT3 RS frame in Bengaluru study",
    handle: "@arjun.drives",
  },
  {
    src: "/images/products/teak-arch-photo-frame.svg",
    alt: "Teak arch wedding frame on console table",
    handle: "@meera.living",
  },
  {
    src: "/images/products/f1-monaco-circuit-frame.svg",
    alt: "Monaco GP circuit frame in collector den",
    handle: "@pitwall.in",
  },
  {
    src: "/images/products/jaipur-arch-wall-art.svg",
    alt: "Jaipur arch wall art in sunlit living room",
    handle: "@casa.de.jaipur",
  },
  {
    src: "/images/products/custom-spotify-acrylic-gift.svg",
    alt: "Custom song acrylic plaque gift",
    handle: "@kabir_gifts",
  },
  {
    src: "/images/products/brass-desk-frame-decor.svg",
    alt: "Brass and marble desk frame setup",
    handle: "@minimal.desk.in",
  },
];

export function SocialGallery() {
  return (
    <section className="py-16 sm:py-20 bg-[#F2EFE9]/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B45309]">
              @kalaframe.in
            </p>
            <h2 className="mt-1.5 font-[family-name:var(--font-space-grotesk)] text-2xl sm:text-3xl font-bold text-[#141413]">
              In Your Spaces
            </h2>
          </div>
          <Link
            href="https://instagram.com/kalaframe.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-[#141413]/20 bg-white px-4 py-2 text-xs font-semibold text-[#141413] hover:border-[#B45309] hover:text-[#B45309] transition-colors w-fit"
          >
            <Instagram className="h-4 w-4" />
            Tag #KalaFrameHomes
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {GALLERY_POSTS.map((post) => (
            <Link
              key={post.handle}
              href="https://instagram.com/kalaframe.in"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-[4/5] rounded-2xl overflow-hidden border border-[#141413]/10 bg-white"
            >
              <Image
                src={post.src}
                alt={post.alt}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#141413]/80 via-[#141413]/20 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-[11px] font-medium text-white">
                  {post.handle}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

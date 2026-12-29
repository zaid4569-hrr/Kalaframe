import Link from 'next/link';
import { BreadcrumbListJsonLd } from '@/components/seo/JsonLd';

export interface PolicySection {
  heading: string;
  body: string[];
}

export function PolicyLayout({
  title,
  slug,
  lastUpdated,
  summary,
  sections,
}: {
  title: string;
  slug: string;
  lastUpdated: string;
  summary: string;
  sections: PolicySection[];
}) {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-14 space-y-8">
      <BreadcrumbListJsonLd
        items={[
          { name: 'Home', url: '/' },
          { name: title, url: `/policies/${slug}` },
        ]}
      />

      <header className="space-y-3 border-b border-[#E6E0D4] pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
          KalaFrame Legal &amp; Care • Updated {lastUpdated}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#141413]">{title}</h1>
        <p className="text-base text-[#5C5A55]">{summary}</p>
      </header>

      <div className="rounded-2xl border border-[#E6E0D4] bg-white p-6 sm:p-10 space-y-8">
        {sections.map((section) => (
          <section key={section.heading} className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#141413]">{section.heading}</h2>
            {section.body.map((paragraph, idx) => (
              <p key={idx} className="text-sm text-[#2C2B29] leading-relaxed">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>

      <nav className="flex flex-wrap gap-4 text-xs font-medium text-[#5C5A55]">
        <Link href="/policies/privacy" className="hover:text-[#141413]">
          Privacy Policy
        </Link>
        <Link href="/policies/terms" className="hover:text-[#141413]">
          Terms &amp; Conditions
        </Link>
        <Link href="/policies/shipping" className="hover:text-[#141413]">
          Shipping Policy
        </Link>
        <Link href="/policies/refunds" className="hover:text-[#141413]">
          Refunds &amp; Cancellations
        </Link>
        <Link href="/policies/returns" className="hover:text-[#141413]">
          Returns &amp; Breakage Guarantee
        </Link>
      </nav>
    </div>
  );
}

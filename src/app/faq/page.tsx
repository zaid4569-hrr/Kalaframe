import type { Metadata } from 'next';
import Link from 'next/link';
import { FAQ_ITEMS } from '@/data/editorial-content';
import { FaqAccordion } from '@/components/seo/FaqAccordion';
import { BreadcrumbListJsonLd, FaqPageJsonLd } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description:
    'Answers about custom photo frame uploads, Indian teakwood quality, pan-India shipping, GST invoices, Razorpay/COD payments, and breakage-free replacements.',
};

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-14 space-y-10">
      <BreadcrumbListJsonLd
        items={[
          { name: 'Home', url: '/' },
          { name: 'FAQ', url: '/faq' },
        ]}
      />
      <FaqPageJsonLd items={FAQ_ITEMS} />

      <header className="space-y-3">
        <span className="inline-block rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#B45309]">
          Support &amp; Help Center
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#141413]">
          Frequently Asked Questions
        </h1>
        <p className="text-base text-[#5C5A55]">
          Everything you need to know about ordering custom frames, archival
          prints, and collector wall art across India.
        </p>
      </header>

      <FaqAccordion items={FAQ_ITEMS} />

      <div className="rounded-2xl border border-[#E6E0D4] bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#141413]">
            Still have a framing question?
          </h2>
          <p className="text-sm text-[#5C5A55]">
            Reach our Bengaluru &amp; Jaipur studio concierge at hello@kalaframe.in.
          </p>
        </div>
        <Link
          href="/customize"
          className="shrink-0 rounded-lg bg-[#141413] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2C2B29] text-center"
        >
          Try Frame Studio
        </Link>
      </div>
    </div>
  );
}

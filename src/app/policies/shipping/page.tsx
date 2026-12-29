import type { Metadata } from 'next';
import { PolicyLayout } from '@/components/policies/PolicyLayout';

export const metadata: Metadata = {
  title: 'Shipping & Delivery Policy',
  description:
    'Pan-India insured shipping rates, dispatch timelines, and 100% breakage-free packaging standards at KalaFrame.',
};

export default function ShippingPolicyPage() {
  return (
    <PolicyLayout
      title="Shipping & Delivery Policy"
      slug="shipping"
      lastUpdated="December 2026"
      summary="Free insured pan-India shipping on orders above ₹999, dispatched in 2–3 business days with corner-guard protective packaging."
      sections={[
        {
          heading: '1. Dispatch & Transit Timelines',
          body: [
            'Standard wall art ships within 24–48 hours. Custom-framed photo orders are printed, mounted, and quality-checked in 2–3 business days.',
            'Metro cities (Bengaluru, Mumbai, Delhi NCR, Hyderabad, Chennai, Pune) typically receive delivery within 2–4 days of dispatch. Rest of India takes 4–7 business days.',
          ],
        },
        {
          heading: '2. Shipping Rates',
          body: [
            'Orders ₹999 and above: Free Standard Insured Shipping. Orders below ₹999: ₹79 flat rate. Express Air Dispatch is available for ₹199.',
          ],
        },
        {
          heading: '3. Breakage-Free Guarantee',
          body: [
            'All shipments travel with museum-grade shatter-resistant acrylic and foam corner guards. In the rare event of transit damage, we dispatch a free replacement.',
          ],
        },
      ]}
    />
  );
}

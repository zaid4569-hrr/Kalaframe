import type { Metadata } from 'next';
import { PolicyLayout } from '@/components/policies/PolicyLayout';

export const metadata: Metadata = {
  title: 'Returns & Damage Replacement',
  description:
    '100% Breakage-Free Delivery Guarantee, 7-day returns on non-custom frames, and instant replacement support.',
};

export default function ReturnsPolicyPage() {
  return (
    <PolicyLayout
      title="Returns & Damage Replacement"
      slug="returns"
      lastUpdated="December 2026"
      summary="7-day hassle-free returns on non-customized wall art and a 100% Breakage-Free replacement guarantee on all orders."
      sections={[
        {
          heading: '1. Standard Wall Art & Decor Returns',
          body: [
            'Non-customized wall art, diecast frames, and home decor accessories can be returned within 7 days of delivery if unused and in original protective packaging.',
          ],
        },
        {
          heading: '2. Custom Photo Frames',
          body: [
            'Because custom photo frames are printed and milled specifically for your photograph, they are eligible for free replacement or full refund in case of transit damage, wrong frame specification, or print defects.',
          ],
        },
        {
          heading: '3. How to Initiate a Return or Replacement',
          body: [
            'Email hello@kalaframe.in with your order number (e.g. KF-2026-XXXX) and photos if damaged. Our Bengaluru studio team will arrange reverse pickup or instant replacement.',
          ],
        },
      ]}
    />
  );
}

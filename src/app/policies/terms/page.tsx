import type { Metadata } from 'next';
import { PolicyLayout } from '@/components/policies/PolicyLayout';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description:
    'Terms of service governing custom photo framing orders, intellectual property, pricing, and delivery across India.',
};

export default function TermsPage() {
  return (
    <PolicyLayout
      title="Terms & Conditions"
      slug="terms"
      lastUpdated="December 2026"
      summary="By placing an order on KalaFrame, you agree to the terms below regarding custom print rights, pricing in INR, and fulfillment."
      sections={[
        {
          heading: '1. Custom Print Rights',
          body: [
            'You confirm that you own or hold the necessary rights to print any photograph or artwork uploaded to our Frame Studio.',
          ],
        },
        {
          heading: '2. Pricing & GST',
          body: [
            'All prices are listed in Indian Rupees (INR) and include applicable GST. Discount codes cannot be combined unless explicitly stated.',
          ],
        },
        {
          heading: '3. Handcrafted Natural Variations',
          body: [
            'Because our Smoked Walnut and Natural Teak mouldings are milled from real kiln-dried timber, subtle variations in wood grain are natural hallmarks of authentic craftsmanship.',
          ],
        },
        {
          heading: '4. Governing Law',
          body: [
            'These terms are governed by the laws of India, with exclusive jurisdiction in Bengaluru, Karnataka.',
          ],
        },
      ]}
    />
  );
}

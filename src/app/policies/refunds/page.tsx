import type { Metadata } from 'next';
import { PolicyLayout } from '@/components/policies/PolicyLayout';

export const metadata: Metadata = {
  title: 'Refunds & Cancellations Policy',
  description:
    'Order cancellation windows, Razorpay/UPI refund timelines, and custom frame replacement policy at KalaFrame India.',
};

export default function RefundsPolicyPage() {
  return (
    <PolicyLayout
      title="Refunds & Cancellations Policy"
      slug="refunds"
      lastUpdated="December 2026"
      summary="Easy cancellations before printing begins, plus instant free replacements for any transit damage or print defects."
      sections={[
        {
          heading: '1. Order Cancellations',
          body: [
            'Standard (non-customized) orders can be cancelled any time before dispatch for a 100% refund.',
            'Custom photo frames enter archival printing within 4 hours of order placement. Cancellations requested within 4 hours receive a full refund.',
          ],
        },
        {
          heading: '2. Transit Damage & Defect Replacements',
          body: [
            'If your frame arrives damaged or with a print defect, share photos of the package and frame within 48 hours of delivery to hello@kalaframe.in or our WhatsApp concierge. We will ship a free replacement within 48 hours.',
          ],
        },
        {
          heading: '3. Refund Timelines',
          body: [
            'Approved refunds for Razorpay/UPI/Card payments are initiated within 24 hours and reflect in your source account in 5–7 business days. COD refunds are processed via UPI or bank transfer.',
          ],
        },
      ]}
    />
  );
}

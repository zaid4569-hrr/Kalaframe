import type { Metadata } from 'next';
import { PolicyLayout } from '@/components/policies/PolicyLayout';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How KalaFrame India collects, protects, and handles your personal data and custom uploaded photographs.',
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyLayout
      title="Privacy Policy"
      slug="privacy"
      lastUpdated="December 2026"
      summary="Your photographs, addresses, and payment details are handled with strict confidentiality under India's Digital Personal Data Protection Act (DPDPA)."
      sections={[
        {
          heading: '1. Information We Collect',
          body: [
            'We collect contact details (name, email, phone number), Indian shipping addresses, and order history required to craft and deliver your frames.',
            'When you use the Custom Frame Studio, we store your uploaded photograph and crop/frame specifications solely to print and fulfill your order.',
          ],
        },
        {
          heading: '2. Photo Privacy & Storage',
          body: [
            'Custom uploaded photos are stored in private, access-controlled cloud storage and are never published, shared with third parties, or used in marketing without your explicit written consent.',
          ],
        },
        {
          heading: '3. Payment Security',
          body: [
            'Online payments are processed via Razorpay using PCI-DSS compliant encryption. KalaFrame never stores your card numbers, CVV, or UPI PINs on our servers.',
          ],
        },
        {
          heading: '4. Contact & Data Requests',
          body: [
            'To request deletion of your uploaded photos or account data, email hello@kalaframe.in from your registered email address.',
          ],
        },
      ]}
    />
  );
}

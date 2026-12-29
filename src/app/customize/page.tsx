import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { FrameCustomizer } from '@/components/customizer/FrameCustomizer';
import { getProductBySlug } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Interactive Photo Frame Customizer',
  description:
    'Upload your photo, preview live mat boards, Indian teakwood, brushed brass, or carbon-fiber frames, crop & rotate in real time, and order custom frames online.',
};

export default async function CustomizePage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  const { product: productSlug } = await searchParams;
  const initialProduct = productSlug ? await getProductBySlug(productSlug) : null;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-[#141413]/10 pb-6">
        <div className="space-y-2 max-w-2xl">
          <nav className="flex items-center gap-2 text-xs text-[#5C5A55]">
            <Link href="/" className="hover:text-[#141413]">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#141413] font-medium">Frame Customizer</span>
          </nav>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl sm:text-4xl font-bold tracking-tight text-[#141413]">
            Design Your Custom Frame
          </h1>
          <p className="text-sm sm:text-base text-[#5C5A55]">
            {initialProduct
              ? `Customizing ${initialProduct.name}. Upload your photo, adjust crop & mat board, and preview in real time.`
              : 'Upload your photo, choose from Matte Black, Smoked Walnut, Brushed Brass, or Carbon Fiber Garage mouldings, and preview your frame live.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 text-xs text-[#5C5A55]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F2EFE9] px-3 py-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#B45309]" /> 310gsm Archival Print
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F2EFE9] px-3 py-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#B45309]" /> Anti-Glare Acrylic
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F2EFE9] px-3 py-1.5">
            <Truck className="h-3.5 w-3.5 text-[#B45309]" /> Free Delivery ₹999+
          </span>
        </div>
      </div>

      <FrameCustomizer initialProduct={initialProduct} />
    </div>
  );
}

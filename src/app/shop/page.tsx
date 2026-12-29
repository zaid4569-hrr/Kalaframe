import type { Metadata } from 'next';
import Link from 'next/link';
import { CatalogView } from '@/components/catalog/CatalogView';
import { getCategories, getProducts, type ProductSortOption } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Shop All Frames, Car Art & Custom Photo Gifts',
  description:
    'Browse handcrafted Indian teakwood photo frames, Porsche & supercar 3D shadowboxes, minimalist wall art, and personalized photo gifts.',
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string; sort?: string }>;
}) {
  const params = await searchParams;
  const [{ items: products }, categories] = await Promise.all([
    getProducts(),
    getCategories(),
  ]);

  const initialSort = (params.sort as ProductSortOption | undefined) ?? 'featured';

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-[#141413]/10 pb-6">
        <div className="space-y-2 max-w-2xl">
          <nav className="flex items-center gap-2 text-xs text-[#5C5A55]">
            <Link href="/" className="hover:text-[#141413]">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#141413] font-medium">Shop All</span>
          </nav>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl sm:text-4xl font-bold tracking-tight text-[#141413]">
            The KalaFrame Collection
          </h1>
          <p className="text-sm sm:text-base text-[#5C5A55]">
            Handcrafted in India with solid teakwood, anodized aluminum, and archival 310gsm prints.
          </p>
        </div>
        <Link
          href="/customize"
          className="inline-flex items-center justify-center rounded-full bg-[#B45309] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#92400E] transition-colors"
        >
          Open Frame Customizer →
        </Link>
      </div>

      <CatalogView
        products={products}
        categories={categories}
        initialCategory={params.category ?? 'all'}
        initialSearch={params.search ?? ''}
        initialSort={initialSort}
      />
    </div>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CatalogView } from '@/components/catalog/CatalogView';
import { getCategories, getCategoryBySlug, getProducts } from '@/lib/catalog';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) {
    return { title: 'Category Not Found' };
  }
  return {
    title: category.seo_title || category.name,
    description: category.seo_description || category.description || undefined,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [category, categories, { items: products }] = await Promise.all([
    getCategoryBySlug(slug),
    getCategories(),
    getProducts({ categorySlug: slug }),
  ]);

  if (!category) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[#141413]/10 pb-6">
        <div className="space-y-2 max-w-2xl">
          <nav className="flex items-center gap-2 text-xs text-[#5C5A55]">
            <Link href="/" className="hover:text-[#141413]">
              Home
            </Link>
            <span>/</span>
            <Link href="/shop" className="hover:text-[#141413]">
              Shop
            </Link>
            <span>/</span>
            <span className="text-[#141413] font-medium">{category.name}</span>
          </nav>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl sm:text-4xl font-bold tracking-tight text-[#141413]">
            {category.name}
          </h1>
          {category.description && (
            <p className="text-sm sm:text-base text-[#5C5A55]">
              {category.description}
            </p>
          )}
        </div>

        <Link
          href="/shop"
          className="text-xs font-semibold text-[#B45309] hover:underline"
        >
          ← Browse All Categories
        </Link>
      </div>

      <CatalogView
        products={products}
        categories={categories}
        initialCategory={slug}
        hideCategoryFilter
      />
    </div>
  );
}

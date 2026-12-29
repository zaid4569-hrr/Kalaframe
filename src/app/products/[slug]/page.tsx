import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductDetailView } from '@/components/product/ProductDetailView';
import {
  getPrimaryImage,
  getProductBySlug,
  getProductTotalStock,
  getRelatedProducts,
} from '@/lib/catalog';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://kalaframe.in';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: 'Product Not Found' };
  }
  const primaryImage = getPrimaryImage(product);
  return {
    title: product.seo_title || product.name,
    description:
      product.seo_description || product.short_description || product.description || undefined,
    openGraph: {
      title: product.name,
      description: product.short_description || undefined,
      images: primaryImage ? [{ url: primaryImage.url, alt: primaryImage.alt_text }] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(product, 4);
  const primaryImage = getPrimaryImage(product);
  const defaultVariant =
    product.variants.find((v) => v.is_default) ?? product.variants[0];
  const totalStock = getProductTotalStock(product);

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.short_description || product.description || product.name,
    sku: defaultVariant?.sku || product.slug.toUpperCase(),
    image: product.images.map((i) =>
      i.url.startsWith('http') ? i.url : `${SITE_URL}${i.url}`
    ),
    brand: {
      '@type': 'Brand',
      name: 'KalaFrame',
    },
    offers: {
      '@type': 'Offer',
      url: `${SITE_URL}/products/${product.slug}`,
      priceCurrency: 'INR',
      price: defaultVariant?.price ?? product.base_price,
      availability:
        totalStock > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
    ...(product.review_count > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.avg_rating,
            reviewCount: product.review_count,
          },
        }
      : {}),
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: SITE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: product.category?.name ?? 'Shop',
        item: product.category
          ? `${SITE_URL}/categories/${product.category.slug}`
          : `${SITE_URL}/shop`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.name,
        item: `${SITE_URL}/products/${product.slug}`,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([productJsonLd, breadcrumbJsonLd]),
        }}
      />

      <nav className="flex flex-wrap items-center gap-2 text-xs text-[#5C5A55]">
        <Link href="/" className="hover:text-[#141413]">
          Home
        </Link>
        <span>/</span>
        {product.category ? (
          <Link
            href={`/categories/${product.category.slug}`}
            className="hover:text-[#141413]"
          >
            {product.category.name}
          </Link>
        ) : (
          <Link href="/shop" className="hover:text-[#141413]">
            Shop
          </Link>
        )}
        <span>/</span>
        <span className="text-[#141413] font-medium truncate">
          {primaryImage ? product.name : product.name}
        </span>
      </nav>

      <ProductDetailView product={product} relatedProducts={relatedProducts} />
    </div>
  );
}

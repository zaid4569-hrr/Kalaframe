import React from 'react';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://kalaframe.in';

function JsonLdScript({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function OrganizationJsonLd({
  name = 'KalaFrame',
  url = SITE_URL,
  logo = `${SITE_URL}/images/logo.svg`,
  email = 'hello@kalaframe.in',
  telephone = '+91-80-4123-7890',
}: {
  name?: string;
  url?: string;
  logo?: string;
  email?: string;
  telephone?: string;
}) {
  return (
    <JsonLdScript
      data={{
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name,
        url,
        logo,
        email,
        telephone,
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Indiranagar 100ft Road',
          addressLocality: 'Bengaluru',
          addressRegion: 'KA',
          postalCode: '560038',
          addressCountry: 'IN',
        },
        sameAs: [
          'https://instagram.com/kalaframe.in',
          'https://youtube.com/@kalaframe',
        ],
      }}
    />
  );
}

export function WebSiteJsonLd({
  name = 'KalaFrame',
  url = SITE_URL,
}: {
  name?: string;
  url?: string;
}) {
  return (
    <JsonLdScript
      data={{
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name,
        url,
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${url}/shop?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      }}
    />
  );
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function BreadcrumbListJsonLd({ items }: { items: BreadcrumbItem[] }) {
  return (
    <JsonLdScript
      data={{
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items.map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: item.name,
          item: item.url.startsWith('http') ? item.url : `${SITE_URL}${item.url}`,
        })),
      }}
    />
  );
}

export interface ProductJsonLdProps {
  name: string;
  description: string;
  slug: string;
  sku: string;
  images: string[];
  priceInr: number;
  inStock: boolean;
  ratingValue?: number;
  reviewCount?: number;
  brandName?: string;
}

export function ProductJsonLd({
  name,
  description,
  slug,
  sku,
  images,
  priceInr,
  inStock,
  ratingValue,
  reviewCount,
  brandName = 'KalaFrame',
}: ProductJsonLdProps) {
  const productUrl = `${SITE_URL}/products/${slug}`;
  const absoluteImages = images.map((img) =>
    img.startsWith('http') ? img : `${SITE_URL}${img}`
  );

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description,
    sku,
    image: absoluteImages,
    brand: {
      '@type': 'Brand',
      name: brandName,
    },
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: 'INR',
      price: priceInr,
      availability: inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  };

  if (ratingValue && reviewCount && reviewCount > 0) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(ratingValue.toFixed(1)),
      reviewCount,
      bestRating: 5,
      worstRating: 1,
    };
  }

  return <JsonLdScript data={schema} />;
}

export function ArticleJsonLd({
  title,
  description,
  slug,
  authorName,
  publishedAt,
  imageUrl,
}: {
  title: string;
  description: string;
  slug: string;
  authorName: string;
  publishedAt: string;
  imageUrl?: string | null;
}) {
  return (
    <JsonLdScript
      data={{
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: title,
        description,
        url: `${SITE_URL}/blog/${slug}`,
        datePublished: publishedAt,
        author: {
          '@type': 'Organization',
          name: authorName,
        },
        publisher: {
          '@type': 'Organization',
          name: 'KalaFrame',
        },
        ...(imageUrl
          ? {
              image: imageUrl.startsWith('http')
                ? imageUrl
                : `${SITE_URL}${imageUrl}`,
            }
          : {}),
      }}
    />
  );
}

export function FaqPageJsonLd({
  items,
}: {
  items: { question: string; answer: string }[];
}) {
  return (
    <JsonLdScript
      data={{
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: items.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      }}
    />
  );
}

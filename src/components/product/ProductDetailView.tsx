'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Check,
  Copy,
  MessageCircle,
  Package,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { FrameCustomizer } from '@/components/customizer/FrameCustomizer';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StarRating } from '@/components/ui/StarRating';
import { addItemToCart } from '@/lib/cart-client';
import { cn, formatINR } from '@/lib/utils';
import type { ProductWithDetails, ReviewRow } from '@/types/database';

interface ProductDetailViewProps {
  product: ProductWithDetails;
  relatedProducts: ProductWithDetails[];
}

export function ProductDetailView({
  product,
  relatedProducts,
}: ProductDetailViewProps) {
  const defaultVariant =
    product.variants.find((v) => v.is_default) ?? product.variants[0] ?? null;

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    defaultVariant?.id ?? ''
  );
  const [selectedImageIdx, setSelectedImageIdx] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [adding, setAdding] = useState<boolean>(false);
  const [addedToCart, setAddedToCart] = useState<boolean>(false);
  const [customizerOpen, setCustomizerOpen] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Reviews state
  const [reviews, setReviews] = useState<ReviewRow[]>(product.reviews ?? []);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewName, setReviewName] = useState<string>('');
  const [reviewCity, setReviewCity] = useState<string>('');
  const [reviewTitle, setReviewTitle] = useState<string>('');
  const [reviewComment, setReviewComment] = useState<string>('');
  const [reviewSubmitting, setReviewSubmitting] = useState<boolean>(false);
  const [reviewFeedback, setReviewFeedback] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const selectedVariant = useMemo(
    () =>
      product.variants.find((v) => v.id === selectedVariantId) ?? defaultVariant,
    [product.variants, selectedVariantId, defaultVariant]
  );

  const availableStock = useMemo(() => {
    if (!selectedVariant) return 0;
    if (!selectedVariant.inventory) return 10;
    return Math.max(
      0,
      (selectedVariant.inventory.quantity_available ?? 0) -
        (selectedVariant.inventory.quantity_reserved ?? 0)
    );
  }, [selectedVariant]);

  const activePrice = selectedVariant?.price ?? product.base_price;
  const activeCompareAt =
    selectedVariant?.compare_at_price ?? product.compare_at_price;
  const discountPct =
    activeCompareAt && activeCompareAt > activePrice
      ? Math.round(((activeCompareAt - activePrice) / activeCompareAt) * 100)
      : null;

  const images =
    product.images.length > 0
      ? product.images
      : [
          {
            id: 'placeholder',
            product_id: product.id,
            variant_id: null,
            url: '/images/products/cat-photo-frames.svg',
            alt_text: product.name,
            sort_order: 0,
            is_primary: true,
            created_at: product.created_at,
          },
        ];

  const activeImage = images[selectedImageIdx] ?? images[0];

  const handleAddToCart = async () => {
    if (!selectedVariant || availableStock <= 0) return;
    setAdding(true);
    setAddedToCart(false);

    await addItemToCart({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      variantId: selectedVariant.id,
      variantTitle: selectedVariant.title,
      sku: selectedVariant.sku,
      unitPrice: activePrice,
      quantity,
      imageUrl: activeImage.url,
    });

    setAdding(false);
    setAddedToCart(true);
  };

  const shareUrl =
    typeof window !== 'undefined'
      ? window.location.href
      : `https://kalaframe.in/products/${product.slug}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `Check out ${product.name} on KalaFrame: ${shareUrl}`
  )}`;
  const twitterHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `${product.name} — Handcrafted by KalaFrame India`
  )}&url=${encodeURIComponent(shareUrl)}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError(null);
    setReviewFeedback(null);
    setReviewSubmitting(true);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          rating: reviewRating,
          title: reviewTitle,
          comment: reviewComment,
          reviewerName: reviewName || 'KalaFrame Customer',
          reviewerCity: reviewCity || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReviewError(data.error ?? 'Could not submit review');
      } else {
        if (data.review) {
          setReviews((prev) => [data.review as ReviewRow, ...prev]);
        }
        setReviewFeedback(
          data.message ?? 'Thank you for your review!'
        );
        setReviewTitle('');
        setReviewComment('');
      }
    } catch {
      setReviewError('Network error submitting review.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const specsEntries = useMemo(() => {
    if (!product.specifications || typeof product.specifications !== 'object') {
      return [];
    }
    return Object.entries(product.specifications as Record<string, unknown>).filter(
      ([, v]) => typeof v === 'string' || typeof v === 'number'
    );
  }, [product.specifications]);

  return (
    <div className="space-y-16">
      {/* Main Product Section */}
      <div className="grid gap-10 lg:grid-cols-12 items-start">
        {/* Left: Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[5/6] w-full overflow-hidden rounded-2xl border border-[#141413]/10 bg-[#F2EFE9]">
            <Image
              src={activeImage.url}
              alt={activeImage.alt_text || product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover"
            />
            <div className="absolute top-4 left-4 flex flex-wrap gap-2">
              {product.is_bestseller && <Badge variant="dark">Bestseller</Badge>}
              {product.is_new_arrival && <Badge variant="brass">New Arrival</Badge>}
              {discountPct && <Badge variant="sage">Save {discountPct}%</Badge>}
            </div>
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={cn(
                    'relative aspect-square overflow-hidden rounded-xl border bg-[#F2EFE9] cursor-pointer',
                    selectedImageIdx === idx
                      ? 'border-[#B45309] ring-2 ring-[#B45309]/30'
                      : 'border-[#141413]/10 opacity-75 hover:opacity-100'
                  )}
                >
                  <Image
                    src={img.url}
                    alt={img.alt_text || product.name}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Info & Purchase Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              {product.category && (
                <Link
                  href={`/categories/${product.category.slug}`}
                  className="text-xs font-semibold uppercase tracking-wider text-[#B45309] hover:underline"
                >
                  {product.category.name}
                </Link>
              )}
              {selectedVariant && (
                <span className="text-xs font-mono text-[#5C5A55]">
                  SKU: {selectedVariant.sku}
                </span>
              )}
            </div>

            <h1 className="font-[family-name:var(--font-space-grotesk)] text-2xl sm:text-3xl font-bold tracking-tight text-[#141413]">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-3">
              <StarRating
                rating={product.avg_rating}
                count={reviews.length || product.review_count}
                size="md"
              />
              <span className="text-xs text-[#5C5A55]">•</span>
              {availableStock > 0 ? (
                <span
                  className={cn(
                    'text-xs font-semibold',
                    availableStock <= 5 ? 'text-[#B45309]' : 'text-[#2D5A3C]'
                  )}
                >
                  {availableStock <= 5
                    ? `Only ${availableStock} left in stock`
                    : `In Stock (${availableStock} available)`}
                </span>
              ) : (
                <span className="text-xs font-semibold text-red-600">
                  Out of Stock
                </span>
              )}
            </div>

            <div className="flex items-baseline gap-3 pt-1">
              <span className="font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-[#141413]">
                {formatINR(activePrice)}
              </span>
              {activeCompareAt && activeCompareAt > activePrice && (
                <span className="text-base text-[#5C5A55] line-through">
                  {formatINR(activeCompareAt)}
                </span>
              )}
              <span className="text-xs text-[#5C5A55]">
                (Incl. {product.gst_rate}% GST)
              </span>
            </div>

            {product.short_description && (
              <p className="text-sm text-[#5C5A55] leading-relaxed">
                {product.short_description}
              </p>
            )}
          </div>

          {/* Variant Selector */}
          {product.variants.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-[#141413]/10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#141413]">
                  Select Size &amp; Material
                </span>
                {selectedVariant?.dimensions_cm && (
                  <span className="text-xs text-[#5C5A55]">
                    {selectedVariant.dimensions_cm}
                  </span>
                )}
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {product.variants.map((variant) => {
                  const vStock = variant.inventory
                    ? Math.max(
                        0,
                        variant.inventory.quantity_available -
                          variant.inventory.quantity_reserved
                      )
                    : 10;
                  const active = variant.id === selectedVariant?.id;

                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={cn(
                        'rounded-xl border p-3 text-left transition-all cursor-pointer',
                        active
                          ? 'border-[#141413] bg-[#141413] text-[#FAF8F5]'
                          : 'border-[#141413]/15 bg-white text-[#141413] hover:border-[#141413]/40'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">
                          {variant.size ?? variant.title}
                        </span>
                        <span className="text-xs font-bold">
                          {formatINR(variant.price)}
                        </span>
                      </div>
                      <div
                        className={cn(
                          'mt-1 text-[11px]',
                          active ? 'text-[#FAF8F5]/75' : 'text-[#5C5A55]'
                        )}
                      >
                        {[variant.frame_material, variant.frame_color]
                          .filter(Boolean)
                          .join(' • ')}
                        {vStock === 0 ? ' (Out of stock)' : ''}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Add to Cart */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-full border border-[#141413]/20 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-2.5 text-sm font-semibold text-[#141413] hover:bg-[#FAF8F5] rounded-l-full cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, availableStock), q + 1))
                  }
                  className="px-3.5 py-2.5 text-sm font-semibold text-[#141413] hover:bg-[#FAF8F5] rounded-r-full cursor-pointer"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <Button
                type="button"
                variant="primary"
                size="lg"
                className="flex-1"
                disabled={adding || availableStock === 0}
                onClick={handleAddToCart}
              >
                <ShoppingBag className="h-4 w-4" />
                {availableStock === 0
                  ? 'Out of Stock'
                  : adding
                  ? 'Adding...'
                  : 'Add to Cart'}
              </Button>
            </div>

            {product.is_customizable && (
              <div className="grid gap-2 sm:grid-cols-2">
                <Button
                  type="button"
                  variant="brass"
                  size="md"
                  onClick={() => setCustomizerOpen((v) => !v)}
                >
                  <Sparkles className="h-4 w-4" />
                  {customizerOpen
                    ? 'Hide Live Customizer'
                    : 'Customize Live Here'}
                </Button>
                <Link
                  href={`/customize?product=${product.slug}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#141413]/20 bg-white px-4 py-2.5 text-xs font-semibold text-[#141413] hover:border-[#141413] transition-colors"
                >
                  Open Full Studio →
                </Link>
              </div>
            )}

            {addedToCart && (
              <div className="rounded-xl border border-[#2D5A3C]/25 bg-[#E7F3EC] p-3 text-xs text-[#2D5A3C] flex items-center justify-between">
                <span className="font-medium flex items-center gap-1.5">
                  <Check className="h-4 w-4" /> Added {quantity}× to your cart
                </span>
                <Link href="/cart" className="font-semibold underline">
                  View Cart →
                </Link>
              </div>
            )}
          </div>

          {/* Trust & Delivery Highlights */}
          <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#141413]/10 bg-[#FAF8F5] p-3 text-center text-[11px] text-[#5C5A55]">
            <div className="flex flex-col items-center gap-1">
              <Truck className="h-4 w-4 text-[#B45309]" />
              <span>Free Shipping ₹999+</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <ShieldCheck className="h-4 w-4 text-[#B45309]" />
              <span>Breakage Guarantee</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Package className="h-4 w-4 text-[#B45309]" />
              <span>Made in Bengaluru</span>
            </div>
          </div>

          {/* Share Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#141413]/10">
            <span className="text-xs font-medium text-[#5C5A55] flex items-center gap-1.5">
              <Share2 className="h-3.5 w-3.5" /> Share this frame:
            </span>
            <div className="flex items-center gap-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366]/15 px-3 py-1.5 text-xs font-semibold text-[#128C7E] hover:bg-[#25D366]/25 transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
              </a>
              <a
                href={twitterHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#141413]/8 px-3 py-1.5 text-xs font-semibold text-[#141413] hover:bg-[#141413]/15 transition-colors"
              >
                Share on X
              </a>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1 rounded-full bg-[#141413]/8 px-3 py-1.5 text-xs font-semibold text-[#141413] hover:bg-[#141413]/15 transition-colors cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#2D5A3C]" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Description & Specifications */}
          <div className="space-y-4 pt-4 border-t border-[#141413]/10">
            {product.description && (
              <div className="space-y-1.5">
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-sm font-bold uppercase tracking-wider text-[#141413]">
                  Craftsmanship &amp; Details
                </h2>
                <p className="text-sm text-[#5C5A55] leading-relaxed">
                  {product.description}
                </p>
              </div>
            )}

            {specsEntries.length > 0 && (
              <dl className="grid grid-cols-2 gap-2 rounded-xl bg-white border border-[#141413]/10 p-3.5 text-xs">
                {specsEntries.map(([key, value]) => (
                  <div key={key} className="space-y-0.5">
                    <dt className="uppercase tracking-wider text-[10px] text-[#5C5A55]">
                      {key.replace(/_/g, ' ')}
                    </dt>
                    <dd className="font-medium text-[#141413]">{String(value)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </div>

      {/* Embedded Customizer Section */}
      {product.is_customizable && customizerOpen && (
        <section
          id="embedded-customizer"
          className="rounded-2xl border border-[#B45309]/30 bg-[#FAF8F5] p-5 sm:p-8 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[#141413]/10 pb-4">
            <div>
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-[#141413]">
                Customize {product.name}
              </h2>
              <p className="text-xs text-[#5C5A55]">
                Upload your photo, adjust crop &amp; frame finish, and add directly to cart.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCustomizerOpen(false)}
              className="rounded-full p-2 text-[#5C5A55] hover:bg-[#141413]/10 cursor-pointer"
              aria-label="Close embedded customizer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <FrameCustomizer initialProduct={product} embedded />
        </section>
      )}

      {/* Customer Reviews */}
      <section className="space-y-6 pt-8 border-t border-[#141413]/10">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-[#141413]">
              Customer Reviews ({reviews.length})
            </h2>
            <p className="text-sm text-[#5C5A55]">
              Verified feedback from collectors and gift buyers across India.
            </p>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Review List */}
          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <div className="rounded-2xl border border-[#141413]/10 bg-white p-6 text-sm text-[#5C5A55]">
                No reviews yet. Be the first to review {product.name}!
              </div>
            ) : (
              reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-[#141413]/10 bg-white p-5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <StarRating rating={rev.rating} />
                    {rev.is_verified_purchase && (
                      <Badge variant="sage">Verified Purchase</Badge>
                    )}
                  </div>
                  {rev.title && (
                    <h3 className="font-[family-name:var(--font-space-grotesk)] text-sm font-bold text-[#141413]">
                      {rev.title}
                    </h3>
                  )}
                  <p className="text-sm text-[#5C5A55] leading-relaxed">
                    {rev.comment}
                  </p>
                  <div className="text-xs text-[#5C5A55] pt-1">
                    <strong className="text-[#141413]">{rev.reviewer_name}</strong>
                    {rev.reviewer_city ? ` • ${rev.reviewer_city}` : ''}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Write a Review Form */}
          <form
            onSubmit={handleReviewSubmit}
            className="lg:col-span-5 rounded-2xl border border-[#141413]/10 bg-white p-5 space-y-4"
          >
            <h3 className="font-[family-name:var(--font-space-grotesk)] text-base font-bold text-[#141413]">
              Write a Review
            </h3>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#5C5A55]">Rating</label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-1 cursor-pointer"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={cn(
                        'h-5 w-5',
                        star <= reviewRating
                          ? 'fill-[#B45309] text-[#B45309]'
                          : 'fill-transparent text-[#141413]/25'
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={reviewName}
                onChange={(e) => setReviewName(e.target.value)}
                placeholder="Your name"
                className="rounded-lg border border-[#141413]/15 bg-[#FAF8F5] px-3 py-2 text-xs text-[#141413] focus:border-[#B45309] focus:outline-none"
              />
              <input
                type="text"
                value={reviewCity}
                onChange={(e) => setReviewCity(e.target.value)}
                placeholder="City (e.g., Mumbai)"
                className="rounded-lg border border-[#141413]/15 bg-[#FAF8F5] px-3 py-2 text-xs text-[#141413] focus:border-[#B45309] focus:outline-none"
              />
            </div>

            <input
              type="text"
              required
              minLength={3}
              maxLength={120}
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              placeholder="Review headline"
              className="w-full rounded-lg border border-[#141413]/15 bg-[#FAF8F5] px-3 py-2 text-xs text-[#141413] focus:border-[#B45309] focus:outline-none"
            />

            <textarea
              required
              minLength={10}
              maxLength={2000}
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share your experience with the frame quality, finish, and packaging..."
              className="w-full rounded-lg border border-[#141413]/15 bg-[#FAF8F5] px-3 py-2 text-xs text-[#141413] focus:border-[#B45309] focus:outline-none"
            />

            {reviewError && <p className="text-xs text-red-600">{reviewError}</p>}
            {reviewFeedback && (
              <p className="text-xs text-[#2D5A3C]">{reviewFeedback}</p>
            )}

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full"
              disabled={reviewSubmitting}
            >
              {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
            </Button>
          </form>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6 pt-8 border-t border-[#141413]/10">
          <div className="flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-[#141413]">
              You May Also Like
            </h2>
            <Link
              href="/shop"
              className="text-xs font-semibold text-[#B45309] hover:underline"
            >
              View All →
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((rel) => {
              const img =
                rel.images.find((i) => i.is_primary)?.url ??
                rel.images[0]?.url ??
                '/images/products/cat-photo-frames.svg';
              return (
                <Card key={rel.id} hoverable className="group flex flex-col bg-white">
                  <Link
                    href={`/products/${rel.slug}`}
                    className="relative aspect-[5/6] bg-[#F2EFE9] overflow-hidden"
                  >
                    <Image
                      src={img}
                      alt={rel.name}
                      fill
                      sizes="(max-width: 640px) 100vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </Link>
                  <div className="p-4 space-y-2">
                    <Link href={`/products/${rel.slug}`}>
                      <h3 className="font-[family-name:var(--font-space-grotesk)] text-sm font-semibold text-[#141413] group-hover:text-[#B45309] line-clamp-1">
                        {rel.name}
                      </h3>
                    </Link>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#141413]">
                        {formatINR(rel.base_price)}
                      </span>
                      <StarRating rating={rel.avg_rating} count={rel.review_count} />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

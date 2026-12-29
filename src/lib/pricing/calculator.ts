/**
 * Authoritative Server-Side Pricing, Discount, GST & Shipping Calculator
 *
 * Never trusts client-submitted prices, totals, or discount amounts.
 * All calculations are performed in integer paise (1 INR = 100 paise)
 * to eliminate IEEE-754 floating-point rounding drift.
 */

export type ShippingMethod = 'standard' | 'express';
export type PaymentMethod = 'razorpay' | 'cod';
export type CouponDiscountType = 'percentage' | 'fixed_amount' | 'free_shipping';

export interface PricedLineItem {
  productId: string;
  variantId?: string;
  title: string;
  quantity: number;
  /** Unit price in INR (authoritative from DB/catalog) */
  unitPriceInr: number;
  /** Optional customization surcharge in INR */
  customizationFeeInr?: number;
  /** Product-specific GST percentage (default 18%) */
  gstRatePercent?: number;
}

export interface CouponRecord {
  code: string;
  discountType: CouponDiscountType;
  discountValue: number;
  minOrderAmountInr: number;
  maxDiscountInr?: number | null;
  isActive: boolean;
  startsAt?: string | null;
  expiresAt?: string | null;
  usageLimit?: number | null;
  usedCount?: number;
}

export interface PricingStoreConfig {
  freeShippingThresholdInr: number;
  standardShippingInr: number;
  expressShippingInr: number;
  codFeeInr: number;
  defaultGstPercent: number;
  /** Whether product prices are already GST-inclusive (standard for Indian B2C D2C) */
  pricesIncludeGst: boolean;
  /** Store origin state for CGST/SGST vs IGST split */
  storeState: string;
}

export const DEFAULT_STORE_PRICING_CONFIG: PricingStoreConfig = {
  freeShippingThresholdInr: 999,
  standardShippingInr: 79,
  expressShippingInr: 149,
  codFeeInr: 49,
  defaultGstPercent: 18,
  pricesIncludeGst: true,
  storeState: 'Maharashtra',
};

export interface PricingBreakdown {
  currency: 'INR';
  itemsCount: number;
  subtotalInr: number;
  customizationTotalInr: number;
  discountInr: number;
  appliedCouponCode: string | null;
  shippingInr: number;
  codFeeInr: number;
  taxableValueInr: number;
  gstTotalInr: number;
  cgstInr: number;
  sgstInr: number;
  igstInr: number;
  /** Final payable amount in INR */
  totalInr: number;
  /** Final payable amount in paise (for Razorpay order creation) */
  totalPaise: number;
  freeShippingUnlocked: boolean;
  amountToFreeShippingInr: number;
}

export interface CalculatePricingInput {
  items: PricedLineItem[];
  coupon?: CouponRecord | null;
  shippingMethod?: ShippingMethod;
  paymentMethod?: PaymentMethod;
  destinationState?: string;
  config?: Partial<PricingStoreConfig>;
}

const toPaise = (inr: number): number => Math.round(Math.max(0, inr) * 100);
const toInr = (paise: number): number => Math.round(paise) / 100;

/**
 * Validates whether a coupon is currently eligible for the given subtotal.
 */
export function validateCouponEligibility(
  coupon: CouponRecord,
  subtotalInr: number,
  now: Date = new Date()
): { valid: boolean; reason?: string } {
  if (!coupon.isActive) {
    return { valid: false, reason: 'This coupon is no longer active.' };
  }

  if (coupon.startsAt && new Date(coupon.startsAt) > now) {
    return { valid: false, reason: 'This coupon is not active yet.' };
  }

  if (coupon.expiresAt && new Date(coupon.expiresAt) < now) {
    return { valid: false, reason: 'This coupon has expired.' };
  }

  if (
    typeof coupon.usageLimit === 'number' &&
    typeof coupon.usedCount === 'number' &&
    coupon.usedCount >= coupon.usageLimit
  ) {
    return { valid: false, reason: 'This coupon has reached its usage limit.' };
  }

  if (subtotalInr < coupon.minOrderAmountInr) {
    return {
      valid: false,
      reason: `Minimum order of ₹${coupon.minOrderAmountInr} required for this coupon.`,
    };
  }

  return { valid: true };
}

/**
 * Computes the authoritative server-side pricing breakdown in INR and paise.
 */
export function calculateOrderPricing(input: CalculatePricingInput): PricingBreakdown {
  const cfg: PricingStoreConfig = {
    ...DEFAULT_STORE_PRICING_CONFIG,
    ...input.config,
  };

  if (!input.items || input.items.length === 0) {
    throw new Error('Cannot calculate pricing for an empty cart');
  }

  let itemsSubtotalPaise = 0;
  let customizationTotalPaise = 0;
  let itemsCount = 0;
  let weightedGstNumerator = 0;

  for (const item of input.items) {
    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      throw new Error(`Invalid quantity for item ${item.title}`);
    }
    const unitPaise = toPaise(item.unitPriceInr);
    const customPaise = toPaise(item.customizationFeeInr ?? 0);
    const lineBasePaise = unitPaise * item.quantity;
    const lineCustomPaise = customPaise * item.quantity;
    const lineTotalPaise = lineBasePaise + lineCustomPaise;

    itemsSubtotalPaise += lineBasePaise;
    customizationTotalPaise += lineCustomPaise;
    itemsCount += item.quantity;

    const gstRate = item.gstRatePercent ?? cfg.defaultGstPercent;
    weightedGstNumerator += lineTotalPaise * gstRate;
  }

  const grossSubtotalPaise = itemsSubtotalPaise + customizationTotalPaise;
  const grossSubtotalInr = toInr(grossSubtotalPaise);

  // Coupon discount calculation
  let discountPaise = 0;
  let appliedCouponCode: string | null = null;
  let freeShippingByCoupon = false;

  if (input.coupon) {
    const eligibility = validateCouponEligibility(input.coupon, grossSubtotalInr);
    if (eligibility.valid) {
      appliedCouponCode = input.coupon.code;
      if (input.coupon.discountType === 'percentage') {
        const rawDiscount = Math.round(
          (grossSubtotalPaise * input.coupon.discountValue) / 100
        );
        const capPaise =
          typeof input.coupon.maxDiscountInr === 'number'
            ? toPaise(input.coupon.maxDiscountInr)
            : rawDiscount;
        discountPaise = Math.min(rawDiscount, capPaise, grossSubtotalPaise);
      } else if (input.coupon.discountType === 'fixed_amount') {
        discountPaise = Math.min(
          toPaise(input.coupon.discountValue),
          grossSubtotalPaise
        );
      } else if (input.coupon.discountType === 'free_shipping') {
        freeShippingByCoupon = true;
      }
    }
  }

  const discountedSubtotalPaise = Math.max(0, grossSubtotalPaise - discountPaise);

  // Shipping calculation
  const shippingMethod: ShippingMethod = input.shippingMethod ?? 'standard';
  const freeThresholdPaise = toPaise(cfg.freeShippingThresholdInr);
  const freeShippingUnlocked =
    discountedSubtotalPaise >= freeThresholdPaise || freeShippingByCoupon;

  let shippingPaise = 0;
  if (shippingMethod === 'express') {
    shippingPaise = toPaise(cfg.expressShippingInr);
  } else if (!freeShippingUnlocked) {
    shippingPaise = toPaise(cfg.standardShippingInr);
  }

  const amountToFreeShippingPaise = freeShippingUnlocked
    ? 0
    : Math.max(0, freeThresholdPaise - discountedSubtotalPaise);

  // COD fee
  const codFeePaise =
    input.paymentMethod === 'cod' ? toPaise(cfg.codFeeInr) : 0;

  // GST calculation (CGST + SGST for intra-state, IGST for inter-state)
  const effectiveGstRate =
    grossSubtotalPaise > 0
      ? weightedGstNumerator / grossSubtotalPaise
      : cfg.defaultGstPercent;

  let taxableValuePaise: number;
  let gstTotalPaise: number;
  let totalPaise: number;

  if (cfg.pricesIncludeGst) {
    // Back-calculate GST component from GST-inclusive discounted subtotal
    taxableValuePaise = Math.round(
      (discountedSubtotalPaise * 100) / (100 + effectiveGstRate)
    );
    gstTotalPaise = discountedSubtotalPaise - taxableValuePaise;
    totalPaise = discountedSubtotalPaise + shippingPaise + codFeePaise;
  } else {
    taxableValuePaise = discountedSubtotalPaise;
    gstTotalPaise = Math.round((taxableValuePaise * effectiveGstRate) / 100);
    totalPaise =
      taxableValuePaise + gstTotalPaise + shippingPaise + codFeePaise;
  }

  const isIntraState =
    Boolean(input.destinationState) &&
    input.destinationState!.trim().toLowerCase() === cfg.storeState.toLowerCase();

  const cgstPaise = isIntraState ? Math.floor(gstTotalPaise / 2) : 0;
  const sgstPaise = isIntraState ? gstTotalPaise - cgstPaise : 0;
  const igstPaise = isIntraState ? 0 : gstTotalPaise;

  return {
    currency: 'INR',
    itemsCount,
    subtotalInr: toInr(grossSubtotalPaise),
    customizationTotalInr: toInr(customizationTotalPaise),
    discountInr: toInr(discountPaise),
    appliedCouponCode,
    shippingInr: toInr(shippingPaise),
    codFeeInr: toInr(codFeePaise),
    taxableValueInr: toInr(taxableValuePaise),
    gstTotalInr: toInr(gstTotalPaise),
    cgstInr: toInr(cgstPaise),
    sgstInr: toInr(sgstPaise),
    igstInr: toInr(igstPaise),
    totalInr: toInr(totalPaise),
    totalPaise,
    freeShippingUnlocked,
    amountToFreeShippingInr: toInr(amountToFreeShippingPaise),
  };
}

/**
 * Verifies that a payment gateway amount (in paise) matches the authoritative
 * server-calculated total within a 1-paise rounding tolerance.
 */
export function verifyPayableAmountPaise(
  expectedPaise: number,
  receivedPaise: number
): boolean {
  if (!Number.isFinite(expectedPaise) || !Number.isFinite(receivedPaise)) {
    return false;
  }
  return Math.abs(Math.round(expectedPaise) - Math.round(receivedPaise)) <= 1;
}

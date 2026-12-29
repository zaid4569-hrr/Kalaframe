/**
 * Strict Zod Validation Schemas
 *
 * Covers all storefront, customizer, checkout, payment, review, and admin APIs.
 * Enforces Indian address/pincode/phone formats, bounded numeric inputs, and
 * strict field allowlists (via .strict() or explicit object shapes).
 */

import { z } from 'zod';

// ---------------------------------------------------------------------------
// Primitive / Reusable Validators
// ---------------------------------------------------------------------------

export const uuidSchema = z.string().uuid('Invalid UUID format');

export const indianPhoneSchema = z
  .string()
  .trim()
  .regex(/^(\+91[\-\s]?)?[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number');

export const indianPincodeSchema = z
  .string()
  .trim()
  .regex(/^[1-9][0-9]{5}$/, 'Enter a valid 6-digit Indian pincode');

export const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase alphanumeric with hyphens');

export const safeTextSchema = (min = 1, max = 500) =>
  z.string().trim().min(min).max(max);

// ---------------------------------------------------------------------------
// 1. Authentication Schemas
// ---------------------------------------------------------------------------

export const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address').max(254).toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Name is too short').max(100),
  email: z.string().trim().email('Invalid email address').max(254).toLowerCase(),
  phone: indianPhoneSchema.optional(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
});

export const magicLinkSchema = z.object({
  email: z.string().trim().email('Invalid email address').max(254).toLowerCase(),
  redirectTo: z.string().trim().max(300).optional(),
});

// ---------------------------------------------------------------------------
// 2. Address Schemas
// ---------------------------------------------------------------------------

export const addressSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: indianPhoneSchema,
  addressLine1: z.string().trim().min(5, 'Address line 1 is too short').max(200),
  addressLine2: z.string().trim().max(200).optional().default(''),
  landmark: z.string().trim().max(120).optional().default(''),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pincode: indianPincodeSchema,
  country: z.literal('India').default('India'),
  label: z.enum(['home', 'work', 'other']).default('home'),
  isDefault: z.boolean().default(false),
});

export const updateAddressSchema = addressSchema.partial().extend({
  id: uuidSchema,
});

// ---------------------------------------------------------------------------
// 3. Customizer & Upload Schemas
// ---------------------------------------------------------------------------

export const customizerUploadMetaSchema = z.object({
  productId: uuidSchema,
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  fileSize: z.number().int().min(100).max(10 * 1024 * 1024), // Max 10 MB
  width: z.number().int().min(200).max(12000).optional(),
  height: z.number().int().min(200).max(12000).optional(),
});

export const customizationConfigSchema = z.object({
  productId: uuidSchema,
  variantId: uuidSchema.optional(),
  uploadedImageUrl: z.string().trim().max(1000).optional(),
  uploadedStorageKey: z.string().trim().max(500).optional(),
  frameColor: z
    .enum(['matte-black', 'walnut-wood', 'natural-oak', 'brushed-brass', 'pure-white'])
    .default('matte-black'),
  frameSize: z.enum(['8x10', '12x16', '16x20', '18x24', '24x36']).default('12x16'),
  finish: z.enum(['matte', 'glossy', 'museum-acrylic']).default('matte'),
  matBoard: z.enum(['none', 'off-white', 'charcoal']).default('off-white'),
  crop: z
    .object({
      x: z.number().min(-2000).max(2000).default(0),
      y: z.number().min(-2000).max(2000).default(0),
      zoom: z.number().min(0.5).max(4).default(1),
      rotation: z.number().min(-360).max(360).default(0),
    })
    .optional(),
  customText: z.string().trim().max(120).optional(),
  customSubtext: z.string().trim().max(120).optional(),
  fontStyle: z.enum(['modern-sans', 'editorial-serif', 'script']).optional(),
  giftWrap: z.boolean().default(false),
  giftMessage: z.string().trim().max(250).optional(),
});

// ---------------------------------------------------------------------------
// 4. Cart Schemas
// ---------------------------------------------------------------------------

export const addToCartSchema = z.object({
  productId: uuidSchema,
  variantId: uuidSchema.optional(),
  quantity: z.number().int().min(1).max(20).default(1),
  customization: customizationConfigSchema.omit({ productId: true, variantId: true }).optional(),
});

export const updateCartItemSchema = z.object({
  cartItemId: uuidSchema,
  quantity: z.number().int().min(0).max(20),
});

export const removeCartItemSchema = z.object({
  cartItemId: uuidSchema,
});

// ---------------------------------------------------------------------------
// 5. Checkout & Payment Verification Schemas
// ---------------------------------------------------------------------------

export const checkoutSchema = z
  .object({
    addressId: uuidSchema.optional(),
    shippingAddress: addressSchema.optional(),
    paymentMethod: z.enum(['razorpay', 'cod']),
    shippingMethod: z.enum(['standard', 'express']).default('standard'),
    couponCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9_-]{3,32}$/, 'Invalid coupon code format')
      .optional(),
    customerNote: z.string().trim().max(300).optional(),
    idempotencyKey: z.string().trim().min(8).max(128).optional(),
  })
  .refine((data) => Boolean(data.addressId || data.shippingAddress), {
    message: 'Either addressId or shippingAddress is required',
    path: ['addressId'],
  });

export const paymentVerificationSchema = z.object({
  orderId: uuidSchema,
  razorpay_order_id: z
    .string()
    .trim()
    .regex(/^order_[A-Za-z0-9]+$/, 'Invalid Razorpay order ID'),
  razorpay_payment_id: z
    .string()
    .trim()
    .regex(/^pay_[A-Za-z0-9]+$/, 'Invalid Razorpay payment ID'),
  razorpay_signature: z
    .string()
    .trim()
    .regex(/^[a-f0-9]{64}$/i, 'Invalid Razorpay signature format'),
});

// ---------------------------------------------------------------------------
// 6. Coupon & Review Schemas
// ---------------------------------------------------------------------------

export const applyCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9_-]{3,32}$/, 'Invalid coupon code'),
  subtotalInr: z.number().min(0).max(10_000_000).optional(),
});

export const createReviewSchema = z.object({
  productId: uuidSchema,
  orderId: uuidSchema.optional(),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(3, 'Review title is too short').max(120),
  comment: z.string().trim().min(10, 'Review must be at least 10 characters').max(2000),
  images: z.array(z.string().trim().url().max(500)).max(5).optional(),
});

// ---------------------------------------------------------------------------
// 7. Admin Schemas (Product, Order, Coupon, Settings)
// ---------------------------------------------------------------------------

export const adminProductSchema = z.object({
  title: z.string().trim().min(3).max(160),
  slug: slugSchema,
  categoryId: uuidSchema,
  shortDescription: z.string().trim().max(300).optional(),
  description: z.string().trim().min(10).max(10000),
  basePriceInr: z.number().min(1).max(500_000),
  compareAtPriceInr: z.number().min(1).max(500_000).optional().nullable(),
  sku: z.string().trim().min(2).max(64),
  stockQuantity: z.number().int().min(0).max(100_000).default(0),
  isCustomizable: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  gstRatePercent: z.number().min(0).max(28).default(18),
  hsnCode: z.string().trim().max(16).optional(),
  tags: z.array(z.string().trim().max(40)).max(20).optional(),
});

export const adminOrderStatusSchema = z.object({
  orderId: uuidSchema,
  status: z.enum([
    'pending',
    'confirmed',
    'processing',
    'printing',
    'framed',
    'shipped',
    'out_for_delivery',
    'delivered',
    'cancelled',
    'refunded',
  ]),
  trackingNumber: z.string().trim().max(100).optional(),
  courierName: z.string().trim().max(100).optional(),
  note: z.string().trim().max(500).optional(),
});

export const adminCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9_-]{3,32}$/),
  description: z.string().trim().max(200).optional(),
  discountType: z.enum(['percentage', 'fixed_amount', 'free_shipping']),
  discountValue: z.number().min(0).max(100_000),
  minOrderAmountInr: z.number().min(0).max(1_000_000).default(0),
  maxDiscountInr: z.number().min(0).max(100_000).optional().nullable(),
  usageLimit: z.number().int().min(1).max(1_000_000).optional().nullable(),
  perUserLimit: z.number().int().min(1).max(100).default(1),
  startsAt: z.string().datetime().optional().nullable(),
  expiresAt: z.string().datetime().optional().nullable(),
  isActive: z.boolean().default(true),
});

export const adminSettingsSchema = z.object({
  storeName: z.string().trim().min(2).max(100).optional(),
  supportEmail: z.string().trim().email().optional(),
  supportPhone: indianPhoneSchema.optional(),
  freeShippingThresholdInr: z.number().min(0).max(50_000).optional(),
  standardShippingInr: z.number().min(0).max(5_000).optional(),
  expressShippingInr: z.number().min(0).max(5_000).optional(),
  codFeeInr: z.number().min(0).max(1_000).optional(),
  codEnabled: z.boolean().optional(),
  defaultGstPercent: z.number().min(0).max(28).optional(),
  maintenanceMode: z.boolean().optional(),
});

// ---------------------------------------------------------------------------
// Helper: Safe Schema Parsing
// ---------------------------------------------------------------------------

export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; errors: Record<string, string[]> };

export type ParseBodyResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; issues: Record<string, string[]> };

function formatZodIssues(issues: z.ZodIssue[]): Record<string, string[]> {
  const errors: Record<string, string[]> = {};
  for (const issue of issues) {
    const key = issue.path.length > 0 ? issue.path.join('.') : '_root';
    if (!errors[key]) {
      errors[key] = [];
    }
    errors[key].push(issue.message);
  }
  return errors;
}

export function parseWithSchema<T>(
  schema: z.ZodType<T>,
  payload: unknown
): ValidationResult<T> {
  const result = schema.safeParse(payload);
  if (result.success) {
    return { success: true, data: result.data };
  }

  return { success: false, errors: formatZodIssues(result.error.issues) };
}

export function parseBody<T>(
  schema: z.ZodType<T>,
  payload: unknown
): ParseBodyResult<T> {
  const result = schema.safeParse(payload);
  if (result.success) {
    return { success: true, data: result.data };
  }

  const issues = formatZodIssues(result.error.issues);
  const firstIssue = result.error.issues[0];
  const error = firstIssue
    ? `${firstIssue.path.length > 0 ? `${firstIssue.path.join('.')}: ` : ''}${firstIssue.message}`
    : 'Invalid request payload';

  return { success: false, error, issues };
}

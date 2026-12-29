import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateOrderPricing,
  validateCouponEligibility,
  type CouponRecord,
} from '../src/lib/pricing/calculator.ts';

describe('calculateOrderPricing', () => {
  it('computes subtotal, free shipping threshold, and intra-state CGST/SGST', () => {
    const breakdown = calculateOrderPricing({
      items: [
        {
          productId: 'prod-1',
          title: 'Smoked Walnut Frame 12x16',
          quantity: 1,
          unitPriceInr: 1299,
        },
      ],
      destinationState: 'Maharashtra',
    });

    assert.equal(breakdown.currency, 'INR');
    assert.equal(breakdown.itemsCount, 1);
    assert.equal(breakdown.subtotalInr, 1299);
    assert.equal(breakdown.shippingInr, 0);
    assert.equal(breakdown.freeShippingUnlocked, true);
    assert.equal(breakdown.amountToFreeShippingInr, 0);
    assert.equal(breakdown.totalInr, 1299);
    assert.equal(breakdown.totalPaise, 129900);
    assert.ok(breakdown.cgstInr > 0);
    assert.ok(Math.abs(breakdown.cgstInr - breakdown.sgstInr) <= 0.011);
    assert.equal(
      Math.round((breakdown.cgstInr + breakdown.sgstInr) * 100),
      Math.round(breakdown.gstTotalInr * 100)
    );
    assert.equal(breakdown.igstInr, 0);
  });

  it('adds standard shipping and COD fee when below free-shipping threshold', () => {
    const breakdown = calculateOrderPricing({
      items: [
        {
          productId: 'prod-2',
          title: 'Mini Desk Frame',
          quantity: 1,
          unitPriceInr: 500,
        },
      ],
      shippingMethod: 'standard',
      paymentMethod: 'cod',
      destinationState: 'Karnataka',
    });

    assert.equal(breakdown.shippingInr, 79);
    assert.equal(breakdown.codFeeInr, 49);
    assert.equal(breakdown.freeShippingUnlocked, false);
    assert.equal(breakdown.amountToFreeShippingInr, 499);
    assert.equal(breakdown.totalInr, 628);
    assert.equal(breakdown.totalPaise, 62800);
    assert.ok(breakdown.igstInr > 0);
    assert.equal(breakdown.cgstInr, 0);
    assert.equal(breakdown.sgstInr, 0);
  });

  it('applies percentage coupon with maxDiscountInr cap', () => {
    const coupon: CouponRecord = {
      code: 'SAVE20',
      discountType: 'percentage',
      discountValue: 20,
      minOrderAmountInr: 1000,
      maxDiscountInr: 250,
      isActive: true,
    };

    const breakdown = calculateOrderPricing({
      items: [
        {
          productId: 'prod-3',
          title: 'Porsche 911 GT3 Collector Frame',
          quantity: 1,
          unitPriceInr: 2000,
        },
      ],
      coupon,
    });

    assert.equal(breakdown.discountInr, 250);
    assert.equal(breakdown.appliedCouponCode, 'SAVE20');
    assert.equal(breakdown.totalInr, 1750);
    assert.equal(breakdown.totalPaise, 175000);
  });

  it('throws on empty cart or invalid quantity', () => {
    assert.throws(
      () => calculateOrderPricing({ items: [] }),
      /empty cart/i
    );
    assert.throws(
      () =>
        calculateOrderPricing({
          items: [
            { productId: 'p1', title: 'Bad Qty', quantity: 0, unitPriceInr: 500 },
          ],
        }),
      /Invalid quantity/i
    );
  });
});

describe('validateCouponEligibility', () => {
  it('rejects inactive, expired, and below-minimum coupons', () => {
    const inactive: CouponRecord = {
      code: 'OFF',
      discountType: 'fixed_amount',
      discountValue: 100,
      minOrderAmountInr: 0,
      isActive: false,
    };
    assert.equal(validateCouponEligibility(inactive, 1000).valid, false);

    const expired: CouponRecord = {
      code: 'OLD',
      discountType: 'fixed_amount',
      discountValue: 100,
      minOrderAmountInr: 0,
      isActive: true,
      expiresAt: '2020-01-01T00:00:00.000Z',
    };
    assert.equal(
      validateCouponEligibility(expired, 1000, new Date('2025-01-01T00:00:00.000Z')).valid,
      false
    );

    const minOrder: CouponRecord = {
      code: 'MIN1500',
      discountType: 'fixed_amount',
      discountValue: 150,
      minOrderAmountInr: 1500,
      isActive: true,
    };
    assert.equal(validateCouponEligibility(minOrder, 1000).valid, false);
    assert.equal(validateCouponEligibility(minOrder, 1500).valid, true);
  });
});

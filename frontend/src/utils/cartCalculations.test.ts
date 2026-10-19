import { describe, it, expect } from 'vitest';
import {
  clampQuantity,
  generateCartItemId,
  calculateItemUnitPrice,
  calculateItemLineTotal,
  calculateCartTotals,
  formatOptionLabel,
} from './cartCalculations';
import { formatPrice, toBengaliNumber } from './formatters';
import type { CartItem, CartItemOption } from '../types';

describe('Formatters Unit Tests', () => {
  it('converts English digits to Bengali numerals correctly', () => {
    expect(toBengaliNumber(0)).toBe('০');
    expect(toBengaliNumber(1234567890)).toBe('১২৩৪৫৬৭৮৯০');
    expect(toBengaliNumber('380')).toBe('৩৮০');
  });

  it('formats BDT price with Bengali currency symbol and digits', () => {
    expect(formatPrice(0)).toBe('৳ ০');
    expect(formatPrice(380)).toBe('৳ ৩৮০');
    expect(formatPrice(1250)).toBe('৳ ১২৫০');
  });
});

describe('Cart Calculations Unit Tests', () => {
  it('clamps quantity to safe bounds [1, 50]', () => {
    expect(clampQuantity(0)).toBe(1);
    expect(clampQuantity(-5)).toBe(1);
    expect(clampQuantity(NaN)).toBe(1);
    expect(clampQuantity(3)).toBe(3);
    expect(clampQuantity(50)).toBe(50);
    expect(clampQuantity(51)).toBe(50);
    expect(clampQuantity(999)).toBe(50);
  });

  it('generates deterministic cart item IDs and groups identical options regardless of insertion order', () => {
    const optA: CartItemOption = { groupName: 'সাইজ', optionName: 'বড় প্লেট', extraPrice: 80 };
    const optB: CartItemOption = { groupName: 'ঝাল', optionName: 'বেশি ঝাল', extraPrice: 0 };

    const id1 = generateCartItemId(10, [optA, optB]);
    const id2 = generateCartItemId(10, [optB, optA]); // Reversed order
    const id3 = generateCartItemId(10, [optA]); // Different options

    expect(id1).toBe(id2); // Identical options group into the exact same line item
    expect(id1).not.toBe(id3); // Different options produce distinct line items
  });

  it('calculates item unit price and line totals correctly with customization options', () => {
    const item: CartItem = {
      id: 'test-1',
      foodId: 1,
      slug: 'kacchi',
      nameBn: 'কাচ্চি বিরিয়ানি',
      priceBdt: 380,
      quantity: 2,
      selectedOptions: [
        { groupName: 'সাইজ', optionName: 'বড় প্লেট', extraPrice: 80 },
        { groupName: 'অ্যাড-অন', optionName: 'ডিম', extraPrice: 30 },
      ],
    };

    // Unit price = 380 + 80 + 30 = 490
    expect(calculateItemUnitPrice(item)).toBe(490);
    // Line total = 490 * 2 = 980
    expect(calculateItemLineTotal(item)).toBe(980);
  });

  it('calculates complete cart totals accurately with multiple items and discounts', () => {
    const item1: CartItem = {
      id: 'item-1',
      foodId: 1,
      slug: 'kacchi',
      nameBn: 'কাচ্চি',
      priceBdt: 380,
      quantity: 2, // 380 * 2 = 760
      selectedOptions: [],
    };
    const item2: CartItem = {
      id: 'item-2',
      foodId: 2,
      slug: 'borhani',
      nameBn: 'বোরহানি',
      priceBdt: 90,
      quantity: 3, // 90 * 3 = 270
      selectedOptions: [],
    };

    const totals = calculateCartTotals([item1, item2], 50); // 50 taka fictional discount

    expect(totals.totalCount).toBe(5); // 2 + 3
    expect(totals.subtotalBdt).toBe(1030); // 760 + 270
    expect(totals.fictionalDiscountBdt).toBe(50);
    expect(totals.deliveryFeeBdt).toBe(0); // Free simulator delivery
    expect(totals.finalTotalBdt).toBe(980); // 1030 - 50
  });

  it('formats option labels with price badges cleanly in Bengali', () => {
    expect(formatOptionLabel({ groupName: 'সাইজ', optionName: 'রেগুলার', extraPrice: 0 })).toBe(
      'রেগুলার'
    );
    expect(formatOptionLabel({ groupName: 'সাইজ', optionName: 'বড় প্লেট', extraPrice: 80 })).toBe(
      'বড় প্লেট (+৳ ৮০)'
    );
    expect(formatOptionLabel({ groupName: 'সাইজ', optionName: 'হাফ প্লেট', extraPrice: -40 })).toBe(
      'হাফ প্লেট (-৳ ৪০)'
    );
  });
});

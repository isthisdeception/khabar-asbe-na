import { describe, it, expect } from 'vitest';
import {
  encodeSharedTray,
  decodeSharedTray,
  reconstructCartFromTray,
} from './sharedTray';
import type { CartItem } from '../types';
import type { FoodItem } from '../types/api';

describe('sharedTray utility', () => {
  const sampleCart: CartItem[] = [
    {
      id: '1-[]',
      foodId: 1,
      slug: 'kacchi-biryani',
      nameBn: 'কাচ্চি বিরিয়ানি',
      priceBdt: 420,
      quantity: 2,
      selectedOptions: [{ groupName: 'সাইজ', optionName: 'বড় প্লেট', extraPrice: 50 }],
    },
    {
      id: '5-[]',
      foodId: 5,
      slug: 'borhani',
      nameBn: 'বোরহানি',
      priceBdt: 90,
      quantity: 1,
      selectedOptions: [],
    },
  ];

  it('encodes cart items into safe string without personal data', () => {
    const encoded = encodeSharedTray(sampleCart);
    expect(typeof encoded).toBe('string');
    expect(encoded.length).toBeGreaterThan(10);
    // Ensure no plaintext names or phone numbers are encoded
    expect(encoded).not.toContain('কাচ্চি');
    expect(encoded).not.toContain('বোরহানি');
  });

  it('decodes a valid tray string into TrayPayloadItem array', () => {
    const encoded = encodeSharedTray(sampleCart);
    const decoded = decodeSharedTray(encoded);
    expect(decoded).not.toBeNull();
    expect(decoded?.length).toBe(2);
    expect(decoded?.[0].f).toBe(1);
    expect(decoded?.[0].q).toBe(2);
    expect(decoded?.[1].f).toBe(5);
    expect(decoded?.[1].q).toBe(1);
  });

  it('rejects malformed or corrupted strings gracefully', () => {
    expect(decodeSharedTray('invalid_string_not_base64')).toBeNull();
    expect(decodeSharedTray('')).toBeNull();
    // Valid JSON but not an array
    const notArray = encodeURIComponent(btoa(JSON.stringify({ food: 1 })));
    expect(decodeSharedTray(notArray)).toBeNull();
  });

  it('rejects foreign fields to prevent PII injection', () => {
    const withPii = encodeURIComponent(
      btoa(
        JSON.stringify([
          { f: 1, q: 2, customer_name: 'John Doe', phone: '01700000000' },
        ])
      )
    );
    expect(decodeSharedTray(withPii)).toBeNull();
  });

  it('reconstructs cart items using catalog', () => {
    const catalog: FoodItem[] = [
      {
        id: 1,
        category: 1,
        category_name_bn: 'বিরিয়ানি',
        category_slug: 'biryani',
        name_bn: 'কাচ্চি বিরিয়ানি',
        slug: 'kacchi-biryani',
        short_description_bn: 'সুস্বাদু কাচ্চি',
        price_bdt: 420,
        image_url: 'img1.jpg',
        image_alt_bn: 'কাচ্চি',
        tags: [],
        spice_level: 'medium',
        is_vegetarian: false,
        is_drink: false,
        is_featured: true,
        is_trending: true,
        is_active: true,
      },
      {
        id: 5,
        category: 2,
        category_name_bn: 'পানীয়',
        category_slug: 'drinks',
        name_bn: 'বোরহানি',
        slug: 'borhani',
        short_description_bn: 'ঠান্ডা বোরহানি',
        price_bdt: 90,
        image_url: 'img5.jpg',
        image_alt_bn: 'বোরহানি',
        tags: [],
        spice_level: 'mild',
        is_vegetarian: true,
        is_drink: true,
        is_featured: false,
        is_trending: true,
        is_active: true,
      },
    ];

    const encoded = encodeSharedTray(sampleCart);
    const decoded = decodeSharedTray(encoded)!;
    const reconstructed = reconstructCartFromTray(decoded, catalog);

    expect(reconstructed.length).toBe(2);
    expect(reconstructed[0].nameBn).toBe('কাচ্চি বিরিয়ানি');
    expect(reconstructed[0].priceBdt).toBe(420);
    expect(reconstructed[0].quantity).toBe(2);
    expect(reconstructed[0].id).toBeDefined();
    expect(reconstructed[1].nameBn).toBe('বোরহানি');
  });
});

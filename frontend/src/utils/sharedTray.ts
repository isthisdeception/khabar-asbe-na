import type { CartItem } from '../types';
import type { FoodItem } from '../types/api';
import { generateCartItemId } from './cartCalculations';

export interface TrayPayloadItem {
  f: number; // foodId
  q: number; // quantity
}

/**
 * Encode cart items into a clean, safe shareable string.
 * Strictly includes ONLY foodId and quantity.
 * NEVER includes name, phone, address, or server order codes.
 */
export function encodeSharedTray(items: CartItem[]): string {
  if (!items || items.length === 0) return '';

  const payload: TrayPayloadItem[] = items.slice(0, 20).map((item) => ({
    f: item.foodId,
    q: Math.max(1, Math.min(20, Math.floor(item.quantity))),
  }));

  try {
    const jsonStr = JSON.stringify(payload);
    // Base64 encoding safe for URLs
    const base64 = btoa(unescape(encodeURIComponent(jsonStr)));
    return encodeURIComponent(base64);
  } catch {
    return '';
  }
}

/**
 * Decode and strictly validate a shared tray payload string.
 * Rejects any malformed data, non-array, oversized arrays, or payloads containing unexpected fields.
 */
export function decodeSharedTray(rawParam: string): TrayPayloadItem[] | null {
  if (!rawParam || typeof rawParam !== 'string') return null;

  try {
    const decodedUrl = decodeURIComponent(rawParam);
    const jsonStr = decodeURIComponent(escape(atob(decodedUrl)));
    const parsed = JSON.parse(jsonStr);

    if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > 25) {
      return null;
    }

    const validated: TrayPayloadItem[] = [];

    for (const item of parsed) {
      if (typeof item !== 'object' || item === null) return null;

      // Strictly ensure only expected fields exist
      const keys = Object.keys(item);
      const allowedKeys = ['f', 'q'];
      if (keys.some((k) => !allowedKeys.includes(k))) {
        // Disallow foreign keys (protect against PII or injection)
        return null;
      }

      const foodId = Number(item.f);
      const quantity = Number(item.q);

      if (!Number.isInteger(foodId) || foodId <= 0) return null;
      if (!Number.isInteger(quantity) || quantity <= 0 || quantity > 50) return null;

      validated.push({
        f: foodId,
        q: quantity,
      });
    }

    return validated;
  } catch {
    return null;
  }
}

/**
 * Reconstruct CartItem array given valid TrayPayloadItems and a loaded catalog
 */
export function reconstructCartFromTray(
  trayItems: TrayPayloadItem[],
  catalog: FoodItem[]
): CartItem[] {
  const reconstructed: CartItem[] = [];
  const catalogMap = new Map<number, FoodItem>();
  catalog.forEach((f) => catalogMap.set(f.id, f));

  for (const item of trayItems) {
    const food = catalogMap.get(item.f);
    if (food) {
      reconstructed.push({
        id: generateCartItemId(food.id, []),
        foodId: food.id,
        slug: food.slug,
        nameBn: food.name_bn,
        priceBdt: food.price_bdt,
        quantity: item.q,
        selectedOptions: [],
        imageUrl: food.image_url,
      });
    }
  }

  return reconstructed;
}

import type { CartItem, CartItemOption } from '../types';
import { formatPrice } from './formatters';

export interface CartTotals {
  totalCount: number;
  subtotalBdt: number;
  fictionalDiscountBdt: number;
  deliveryFeeBdt: number;
  finalTotalBdt: number;
}

/**
 * Clamps a quantity to safe bounds [min, max].
 * Prevents zero, negative, or unreasonable values in the UI state.
 */
export function clampQuantity(quantity: number, min: number = 1, max: number = 50): number {
  if (isNaN(quantity) || quantity < min) return min;
  if (quantity > max) return max;
  return Math.floor(quantity);
}

/**
 * Deterministically generates a unique cart line item ID based on food ID and selected options.
 * Ensures identical customization choices are grouped into the same cart item,
 * while different customization choices form distinct lines.
 */
export function generateCartItemId(foodId: number, options: CartItemOption[] = []): string {
  const sorted = [...options].sort((a, b) => {
    const groupCompare = a.groupName.localeCompare(b.groupName);
    if (groupCompare !== 0) return groupCompare;
    return a.optionName.localeCompare(b.optionName);
  });
  return `${foodId}-${JSON.stringify(sorted)}`;
}

/**
 * Computes unit price snapshot (base price + sum of options)
 */
export function calculateItemUnitPrice(item: Pick<CartItem, 'priceBdt' | 'selectedOptions'>): number {
  const optionsExtra = (item.selectedOptions || []).reduce(
    (sum, opt) => sum + (Number(opt.extraPrice) || 0),
    0
  );
  return item.priceBdt + optionsExtra;
}

/**
 * Computes line total for a cart item (unit price * quantity)
 */
export function calculateItemLineTotal(item: Pick<CartItem, 'priceBdt' | 'selectedOptions' | 'quantity'>): number {
  const unit = calculateItemUnitPrice(item);
  const qty = clampQuantity(item.quantity);
  return unit * qty;
}

/**
 * Calculates complete cart totals including items count, subtotal, fictional discount,
 * free fictional delivery fee, and final payable amount.
 */
export function calculateCartTotals(items: CartItem[], fictionalDiscountBdt: number = 0): CartTotals {
  const totalCount = items.reduce((sum, item) => sum + clampQuantity(item.quantity), 0);
  const subtotalBdt = items.reduce((sum, item) => sum + calculateItemLineTotal(item), 0);
  const safeDiscount = Math.min(subtotalBdt, Math.max(0, fictionalDiscountBdt));
  const deliveryFeeBdt = 0; // Always 0 (ফ্রি কাল্পনিক ডেলিভারি)
  const finalTotalBdt = Math.max(0, subtotalBdt - safeDiscount + deliveryFeeBdt);

  return {
    totalCount,
    subtotalBdt,
    fictionalDiscountBdt: safeDiscount,
    deliveryFeeBdt,
    finalTotalBdt,
  };
}

/**
 * Formats a selected option with its price badge in Bengali
 * Example: "বড় প্লেট (+৳ ৮০)"
 */
export function formatOptionLabel(option: CartItemOption): string {
  if (option.extraPrice > 0) {
    return `${option.optionName} (+${formatPrice(option.extraPrice)})`;
  }
  if (option.extraPrice < 0) {
    return `${option.optionName} (-${formatPrice(Math.abs(option.extraPrice))})`;
  }
  return option.optionName;
}

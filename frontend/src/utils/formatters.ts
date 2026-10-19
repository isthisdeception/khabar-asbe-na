const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

/**
 * Converts English numbers/digits into Bengali digits.
 */
export function toBengaliNumber(value: number | string): string {
  return String(value).replace(/\d/g, (d) => BENGALI_DIGITS[parseInt(d, 10)]);
}

/**
 * Consistently formats a price in BDT with Bengali numerals.
 * Example: formatPrice(180) => "৳ ১৮০"
 */
export function formatPrice(amount: number): string {
  return `৳ ${toBengaliNumber(amount)}`;
}

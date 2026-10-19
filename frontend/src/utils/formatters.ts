const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

const BENGALI_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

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

/**
 * Formats an ISO date string into Bengali readable date.
 * Example: "2026-10-19T17:31:20Z" => "১৯ অক্টোবর, ২০২৬"
 */
export function formatBengaliDate(isoString: string): string {
  if (!isoString) return '';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    const day = toBengaliNumber(d.getDate());
    const month = BENGALI_MONTHS[d.getMonth()];
    const year = toBengaliNumber(d.getFullYear());
    return `${day} ${month}, ${year}`;
  } catch {
    return isoString;
  }
}

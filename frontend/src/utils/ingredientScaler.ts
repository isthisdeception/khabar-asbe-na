import { toBengaliNumber } from './formatters';

// Map of Bengali digits to English digits
const BN_TO_EN_DIGITS: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

/**
 * Convert Bengali digits to English decimal number
 */
export function bengaliToEnglishNumber(str: string): number | null {
  const normalized = str
    .split('')
    .map((c) => BN_TO_EN_DIGITS[c] || c)
    .join('');

  // Check fraction like "1/2" or "1/4"
  if (normalized.includes('/')) {
    const parts = normalized.split('/');
    if (parts.length === 2) {
      const num = parseFloat(parts[0].trim());
      const den = parseFloat(parts[1].trim());
      if (!isNaN(num) && !isNaN(den) && den !== 0) {
        return num / den;
      }
    }
  }

  const parsed = parseFloat(normalized);
  return isNaN(parsed) ? null : parsed;
}

/**
 * Format a scaled number back into Bengali number or fraction
 */
export function formatScaledBengaliNumber(val: number): string {
  // If very close to a standard whole number
  if (Math.abs(val - Math.round(val)) < 0.01) {
    return toBengaliNumber(Math.round(val));
  }

  // Check common fractional halves, quarters, thirds
  const integerPart = Math.floor(val);
  const fracPart = val - integerPart;

  let fracStr = '';
  if (Math.abs(fracPart - 0.5) < 0.05) {
    fracStr = '১/২';
  } else if (Math.abs(fracPart - 0.25) < 0.05) {
    fracStr = '১/৪';
  } else if (Math.abs(fracPart - 0.75) < 0.05) {
    fracStr = '৩/৪';
  } else if (Math.abs(fracPart - 0.33) < 0.05) {
    fracStr = '১/৩';
  } else if (Math.abs(fracPart - 0.67) < 0.05) {
    fracStr = '২/৩';
  }

  if (fracStr) {
    if (integerPart > 0) {
      return `${toBengaliNumber(integerPart)} ${fracStr}`;
    }
    return fracStr;
  }

  // Fallback to 1 decimal place if not a clean fraction
  const rounded = Math.round(val * 10) / 10;
  return toBengaliNumber(rounded);
}

// Regex to capture supported units in Bengali
const SUPPORTED_UNITS = [
  'কেজি',
  'গ্রাম',
  'লিটার',
  'মিলি',
  'কাপ',
  'টেবিল চামচ',
  'চা চামচ',
  'চামচ',
  'টি',
  'টা',
  'কোয়া',
  'টুকরো',
  'পিস',
  'আঁটি',
  'গোছা',
];

/**
 * Scale a single ingredient string according to serving ratio.
 * If the ingredient has an unsupported unit or cannot be safely parsed,
 * it returns the original string without making assumptions.
 */
export function scaleIngredient(
  ingredientText: string,
  baseServings: number,
  targetServings: number
): string {
  if (
    !ingredientText ||
    baseServings <= 0 ||
    targetServings <= 0 ||
    baseServings === targetServings
  ) {
    return ingredientText;
  }

  const ratio = targetServings / baseServings;

  // 1. Handle range quantity like "৪-৫টি" or "১০-১২টি"
  const rangePattern = /([০-৯0-9]+)\s*[-–—]\s*([০-৯0-9]+)\s*(টি|টা|কোয়া|টুকরো|পিস|কাপ)/;
  const rangeMatch = ingredientText.match(rangePattern);
  if (rangeMatch) {
    const minVal = bengaliToEnglishNumber(rangeMatch[1]);
    const maxVal = bengaliToEnglishNumber(rangeMatch[2]);
    const unit = rangeMatch[3];

    if (minVal !== null && maxVal !== null) {
      const scaledMin = formatScaledBengaliNumber(minVal * ratio);
      const scaledMax = formatScaledBengaliNumber(maxVal * ratio);
      return ingredientText.replace(
        rangeMatch[0],
        `${scaledMin}-${scaledMax}${unit}`
      );
    }
  }

  // 2. Handle fraction with unit like "১/২ কাপ", "১/৪ কাপ", "৩/৪ কাপ"
  const fractionPattern = /([০-৯0-9]+\/[০-৯0-9]+)\s*(কেজি|গ্রাম|লিটার|মিলি|কাপ|টেবিল চামচ|চা চামচ|চামচ)/;
  const fracMatch = ingredientText.match(fractionPattern);
  if (fracMatch) {
    const fracVal = bengaliToEnglishNumber(fracMatch[1]);
    const unit = fracMatch[2];
    if (fracVal !== null) {
      const scaledVal = formatScaledBengaliNumber(fracVal * ratio);
      return ingredientText.replace(fracMatch[0], `${scaledVal} ${unit}`);
    }
  }

  // 3. Handle mixed fraction like "১ ১/২ কাপ"
  const mixedFractionPattern = /([০-৯0-9]+)\s+([০-৯0-9]+\/[০-৯0-9]+)\s*(কেজি|গ্রাম|লিটার|মিলি|কাপ|টেবিল চামচ|চা চামচ|চামচ)/;
  const mixedMatch = ingredientText.match(mixedFractionPattern);
  if (mixedMatch) {
    const whole = bengaliToEnglishNumber(mixedMatch[1]);
    const frac = bengaliToEnglishNumber(mixedMatch[2]);
    const unit = mixedMatch[3];
    if (whole !== null && frac !== null) {
      const totalVal = whole + frac;
      const scaledVal = formatScaledBengaliNumber(totalVal * ratio);
      return ingredientText.replace(mixedMatch[0], `${scaledVal} ${unit}`);
    }
  }

  // 4. Handle standard decimal or integer with supported unit
  // e.g. "১ কেজি", "৫০০ গ্রাম", "৪টি", "২ টেবিল চামচ", "১.৫ চা চামচ"
  const unitRegex = new RegExp(
    `([০-৯0-9]+(?:\\.[০-৯0-9]+)?)\\s*(${SUPPORTED_UNITS.join('|')})`
  );
  const match = ingredientText.match(unitRegex);
  if (match) {
    const rawNum = match[1];
    const unit = match[2];
    const parsedNum = bengaliToEnglishNumber(rawNum);

    if (parsedNum !== null) {
      const scaledNum = formatScaledBengaliNumber(parsedNum * ratio);
      // Keep spacing consistent: if original had space, preserve space
      const hasSpace = match[0].includes(' ') || unit.length > 2;
      const replacement = hasSpace ? `${scaledNum} ${unit}` : `${scaledNum}${unit}`;
      return ingredientText.replace(match[0], replacement);
    }
  }

  // Unsupported or qualitative unit (e.g. "স্বাদমতো", "প্রয়োজনমতো", "হালকা")
  // Return untouched
  return ingredientText;
}

/**
 * Scale an array of ingredients
 */
export function scaleIngredientsList(
  ingredients: string[],
  baseServings: number,
  targetServings: number
): string[] {
  if (!ingredients || ingredients.length === 0) return [];
  return ingredients.map((item) =>
    scaleIngredient(item, baseServings, targetServings)
  );
}

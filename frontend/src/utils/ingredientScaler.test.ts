import { describe, it, expect } from 'vitest';
import {
  scaleIngredient,
  scaleIngredientsList,
  bengaliToEnglishNumber,
  formatScaledBengaliNumber,
} from './ingredientScaler';

describe('ingredientScaler utility', () => {
  describe('number parsing & formatting', () => {
    it('converts Bengali integer and decimal strings', () => {
      expect(bengaliToEnglishNumber('১')).toBe(1);
      expect(bengaliToEnglishNumber('৫০০')).toBe(500);
      expect(bengaliToEnglishNumber('১.৫')).toBe(1.5);
    });

    it('converts Bengali fractions', () => {
      expect(bengaliToEnglishNumber('১/২')).toBe(0.5);
      expect(bengaliToEnglishNumber('১/৪')).toBe(0.25);
      expect(bengaliToEnglishNumber('৩/৪')).toBe(0.75);
    });

    it('formats numbers back to Bengali representation', () => {
      expect(formatScaledBengaliNumber(2)).toBe('২');
      expect(formatScaledBengaliNumber(1000)).toBe('১০০০');
      expect(formatScaledBengaliNumber(0.5)).toBe('১/২');
      expect(formatScaledBengaliNumber(0.25)).toBe('১/৪');
      expect(formatScaledBengaliNumber(1.5)).toBe('১ ১/২');
    });
  });

  describe('scaleIngredient', () => {
    it('scales up integer quantities with units correctly (2x)', () => {
      const input = 'খাসির মাংস — ১ কেজি (বড় টুকরো)';
      const output = scaleIngredient(input, 5, 10);
      expect(output).toBe('খাসির মাংস — ২ কেজি (বড় টুকরো)');
    });

    it('scales grams correctly', () => {
      const input = 'বাসমতী চাল — ৫০০ গ্রাম';
      const output = scaleIngredient(input, 5, 10);
      expect(output).toBe('বাসমতী চাল — ১০০০ গ্রাম');
    });

    it('scales countable items with টি suffix', () => {
      const input = 'আলু — ৪টি (বড়, লাল রঙ দিয়ে হালকা ভাজা)';
      const output = scaleIngredient(input, 5, 10);
      expect(output).toBe('আলু — ৮টি (বড়, লাল রঙ দিয়ে হালকা ভাজা)');
    });

    it('scales fractions correctly (1/2 cup * 2 = 1 cup)', () => {
      const input = 'টক দই — ১/২ কাপ';
      const output = scaleIngredient(input, 5, 10);
      expect(output).toBe('টক দই — ১ কাপ');
    });

    it('scales down fractions correctly (1/2 cup * 0.5 = 1/4 cup)', () => {
      const input = 'ঘি — ১/২ কাপ';
      const output = scaleIngredient(input, 4, 2);
      expect(output).toBe('ঘি — ১/৪ কাপ');
    });

    it('scales tablespoon/teaspoon correctly', () => {
      const input = 'কাচ্চি বিরিয়ানি স্পেশাল মসলা — ২ টেবিল চামচ';
      const output = scaleIngredient(input, 5, 10);
      expect(output).toBe('কাচ্চি বিরিয়ানি স্পেশাল মসলা — ৪ টেবিল চামচ');
    });

    it('scales quantity ranges like ৪-৫টি', () => {
      const input = 'আলুবোখারা ও কিশমিশ — ৪-৫টি';
      const output = scaleIngredient(input, 5, 10);
      expect(output).toBe('আলুবোখারা ও কিশমিশ — ৮-১০টি');
    });

    it('preserves qualitative / unsupported units without assumption (e.g. স্বাদমতো)', () => {
      const input = 'লবণ — স্বাদমতো';
      const output = scaleIngredient(input, 5, 10);
      expect(output).toBe('লবণ — স্বাদমতো');
    });

    it('preserves text when baseServings equals targetServings', () => {
      const input = 'সরিষার তেল — ২ টেবিল চামচ';
      const output = scaleIngredient(input, 4, 4);
      expect(output).toBe('সরিষার তেল — ২ টেবিল চামচ');
    });
  });

  describe('scaleIngredientsList', () => {
    it('scales an entire list of recipe ingredients consistently', () => {
      const ingredients = [
        'খাসির মাংস — ১ কেজি',
        'বাসমতী চাল — ৫০০ গ্রাম',
        'লবণ — স্বাদমতো',
        'টক দই — ১/২ কাপ',
      ];
      const scaled = scaleIngredientsList(ingredients, 5, 10);
      expect(scaled).toEqual([
        'খাসির মাংস — ২ কেজি',
        'বাসমতী চাল — ১০০০ গ্রাম',
        'লবণ — স্বাদমতো',
        'টক দই — ১ কাপ',
      ]);
    });
  });
});

import { describe, it, expect } from 'vitest';
import {
  getPosterJoke,
  getFoodieTitle,
  formatShortOrderCode,
  generatePosterCaption,
  POSTER_JOKES,
  FOODIE_TITLES,
  POSTER_THEMES,
  HEADLINE_VARIANTS,
} from './posterExport';

describe('posterExport utilities', () => {
  describe('getPosterJoke', () => {
    it('returns a valid joke from the predefined jokes list', () => {
      const joke = getPosterJoke('KB-87AD-1179-E8D2');
      expect(POSTER_JOKES).toContain(joke);
    });

    it('is deterministic: returns the exact same joke for the same order code', () => {
      const joke1 = getPosterJoke('KB-87AD-1179-E8D2');
      const joke2 = getPosterJoke('KB-87AD-1179-E8D2');
      expect(joke1).toBe(joke2);
    });

    it('handles empty code gracefully without crashing', () => {
      const joke = getPosterJoke('');
      expect(POSTER_JOKES).toContain(joke);
    });
  });

  describe('formatShortOrderCode', () => {
    it('extracts the first two segments from standard order code', () => {
      expect(formatShortOrderCode('KB-87AD-1179-E8D2')).toBe('KB-87AD');
      expect(formatShortOrderCode('KB-FA21-9988')).toBe('KB-FA21');
    });

    it('falls back to default for empty string', () => {
      expect(formatShortOrderCode('')).toBe('KB-0000');
    });

    it('slices first 8 characters if no dashes present', () => {
      expect(formatShortOrderCode('ABCDEF123456')).toBe('ABCDEF12');
    });
  });

  describe('generatePosterCaption', () => {
    it('generates a funny Bengali caption with item, joke, code, and hashtags', () => {
      const caption = generatePosterCaption(
        'কাচ্চি বিরিয়ানি',
        'রাইডার বলছে: ভাই, আর ৫ মিনিট!',
        'KB-87AD-1179-E8D2'
      );

      expect(caption).toContain('কাচ্চি বিরিয়ানি অর্ডার করেছেন');
      expect(caption).toContain('রাইডার বলছে: ভাই, আর ৫ মিনিট!');
      expect(caption).toContain('অর্ডার #KB-87AD');
      expect(caption).toContain('কাল্পনিক অর্ডারে বাস্তব মানবিকতা');
      expect(caption).toContain('khabarasbena.site');
      expect(caption).toContain('#খাবারআসবেনা');
    });

    it('personalizes caption when customerName and foodieTitle are provided', () => {
      const caption = generatePosterCaption(
        'চিকেন চাপ',
        'রাইডার ভুল গলিতে ঢুকে পড়েছে!',
        'KB-87AD-1179-E8D2',
        'তানভীর',
        'আন্তর্জাতিক কাচ্চি গবেষক 🍛'
      );

      expect(caption).toContain('চিকেন চাপ অর্ডার করেছেন তানভীর!');
      expect(caption).toContain('উপাধি: আন্তর্জাতিক কাচ্চি গবেষক 🍛');
    });

    it('handles fallback food name if not provided', () => {
      const caption = generatePosterCaption(
        '',
        'আপনার খাবার ঢাকার জ্যামে আটকে গেছে!',
        'KB-1234'
      );
      expect(caption).toContain('খাবার অর্ডার করেছেন');
    });
  });

  describe('HEADLINE_VARIANTS', () => {
    it('contains default headline variant with Bengali punchline', () => {
      const defaultVariant = HEADLINE_VARIANTS.find((v) => v.id === 'default');
      expect(defaultVariant).toBeDefined();
      expect(defaultVariant?.line1).toBe('অর্ডার কনফার্ম!');
      expect(defaultVariant?.line2).toBe('কিন্তু খাবার আসবে না! 💀');
    });

    it('all variants have non-empty line1 and line2 in Bengali', () => {
      HEADLINE_VARIANTS.forEach((variant) => {
        expect(variant.id).toBeTruthy();
        expect(variant.label).toBeTruthy();
        expect(variant.line1.length).toBeGreaterThan(0);
        expect(variant.line2.length).toBeGreaterThan(0);
      });
    });
  });

  describe('getFoodieTitle & POSTER_THEMES', () => {
    it('deterministically assigns a foodie title from FOODIE_TITLES', () => {
      const t1 = getFoodieTitle('KB-87AD-1179-E8D2');
      const t2 = getFoodieTitle('KB-87AD-1179-E8D2');
      expect(t1).toBe(t2);
      expect(FOODIE_TITLES).toContain(t1);
    });

    it('provides 3 distinct poster themes', () => {
      expect(POSTER_THEMES.map((t) => t.id)).toEqual(['spice', 'classic', 'midnight']);
    });
  });
});

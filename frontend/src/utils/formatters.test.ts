import { describe, it, expect } from 'vitest';
import { toBengaliNumber, formatPrice, formatBengaliDate } from './formatters';

describe('formatters', () => {
  it('converts numbers to Bengali digits', () => {
    expect(toBengaliNumber(0)).toBe('০');
    expect(toBengaliNumber(12345)).toBe('১২৩৪৫');
    expect(toBengaliNumber('10')).toBe('১০');
  });

  it('formats prices with taka sign and Bengali numerals', () => {
    expect(formatPrice(180)).toBe('৳ ১৮০');
    expect(formatPrice(0)).toBe('৳ ০');
    expect(formatPrice(2500)).toBe('৳ ২৫০০');
  });

  it('formats ISO dates to Bengali dates', () => {
    expect(formatBengaliDate('2026-10-19T17:31:20Z')).toContain('অক্টোবর, ২০২৬');
    expect(formatBengaliDate('')).toBe('');
    expect(formatBengaliDate('invalid-date')).toBe('invalid-date');
  });
});

import { describe, it, expect } from 'vitest';
import {
  BANGLADESH_DISTRICTS,
  BANGLADESH_DIVISIONS,
  DISTRICT_NAMES_BN,
  getDistrictsByDivision,
} from './districts';

describe('Bangladesh Districts Utility', () => {
  it('should include all 64 districts', () => {
    expect(BANGLADESH_DISTRICTS.length).toBe(64);
    expect(DISTRICT_NAMES_BN.length).toBe(64);
  });

  it('should include all 8 divisions', () => {
    expect(BANGLADESH_DIVISIONS.length).toBe(8);
  });

  it('should correctly group all districts by division', () => {
    const grouped = getDistrictsByDivision();
    expect(Object.keys(grouped).length).toBe(8);

    let totalGrouped = 0;
    BANGLADESH_DIVISIONS.forEach((div) => {
      expect(Array.isArray(grouped[div])).toBe(true);
      expect(grouped[div].length).toBeGreaterThan(0);
      totalGrouped += grouped[div].length;
    });

    expect(totalGrouped).toBe(64);
  });

  it('should contain Dhaka in Dhaka division', () => {
    const grouped = getDistrictsByDivision();
    const dhakaDivision = grouped['ঢাকা'];
    const dhakaDistrict = dhakaDivision.find((d) => d.nameBn === 'ঢাকা');
    expect(dhakaDistrict).toBeDefined();
    expect(dhakaDistrict?.nameEn).toBe('Dhaka');
  });
});

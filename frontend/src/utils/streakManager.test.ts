import { describe, it, expect, beforeEach } from 'vitest';
import {
  getLocalStreakData,
  recordLocalOrder,
  recordActivityEngagement,
  getLocalOrderHistory,
  clearAllLocalEngagement,
  resetMemoryStorage,
  type SafeLocalOrder,
} from './streakManager';

describe('streakManager utility', () => {
  beforeEach(() => {
    resetMemoryStorage();
    clearAllLocalEngagement();
  });

  it('initializes default streak data correctly', () => {
    const data = getLocalStreakData();
    expect(data.currentStreak).toBe(1);
    expect(data.totalOrdersCount).toBe(0);
    expect(data.unlockedBadgeIds).toEqual([]);
  });

  it('records an order, unlocks first_hunger and biryani_lover badges', () => {
    const safeOrder: SafeLocalOrder = {
      orderCode: 'KB-TEST-1234-ABCD',
      createdAt: new Date().toISOString(),
      itemsSummary: 'কাচ্চি বিরিয়ানি × ১',
      itemsCount: 1,
      totalBdt: 420,
      statusDisplayBn: 'অর্ডার নিশ্চিত',
    };

    const result = recordLocalOrder(safeOrder, [
      { nameBn: 'কাচ্চি বিরিয়ানি', slug: 'kacchi-biryani', tags: ['biryani'] },
    ]);

    expect(result.streakData.totalOrdersCount).toBe(1);
    expect(result.streakData.unlockedBadgeIds).toContain('first_hunger');
    expect(result.streakData.unlockedBadgeIds).toContain('biryani_lover');

    // Safe order history must contain this order without PII
    const history = getLocalOrderHistory();
    expect(history.length).toBe(1);
    expect(history[0].orderCode).toBe('KB-TEST-1234-ABCD');
    // Ensure no name, phone, or location fields exist
    expect((history[0] as unknown as Record<string, unknown>).customer_name).toBeUndefined();
    expect((history[0] as unknown as Record<string, unknown>).customer_phone).toBeUndefined();
    expect((history[0] as unknown as Record<string, unknown>).district).toBeUndefined();
  });

  it('unlocks traffic_survivor badge upon 3 orders', () => {
    for (let i = 1; i <= 3; i++) {
      recordLocalOrder(
        {
          orderCode: `KB-TEST-000${i}`,
          createdAt: new Date().toISOString(),
          itemsSummary: 'ভাত × ১',
          itemsCount: 1,
          totalBdt: 100,
          statusDisplayBn: 'গৃহীত',
        },
        [{ nameBn: 'ভাত' }]
      );
    }

    const data = getLocalStreakData();
    expect(data.totalOrdersCount).toBe(3);
    expect(data.unlockedBadgeIds).toContain('traffic_survivor');
  });

  it('unlocks curious_chef badge upon recipe viewing', () => {
    recordActivityEngagement('recipe');
    const data = getLocalStreakData();
    expect(data.unlockedBadgeIds).toContain('curious_chef');
  });

  it('clears all local engagement and history cleanly', () => {
    recordActivityEngagement('recipe');
    clearAllLocalEngagement();
    const data = getLocalStreakData();
    expect(data.unlockedBadgeIds).toEqual([]);
    expect(getLocalOrderHistory()).toEqual([]);
  });
});

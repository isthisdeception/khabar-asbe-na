export interface SafeLocalOrder {
  orderCode: string;
  createdAt: string;
  itemsSummary: string;
  itemsCount: number;
  totalBdt: number;
  statusDisplayBn: string;
}

export interface CravingBadge {
  id: string;
  titleBn: string;
  descriptionBn: string;
  icon: string;
  unlockedAt: string | null;
}

export interface LocalStreakData {
  currentStreak: number;
  lastActiveDate: string | null;
  totalOrdersCount: number;
  unlockedBadgeIds: string[];
}

export const AVAILABLE_BADGES: Omit<CravingBadge, 'unlockedAt'>[] = [
  {
    id: 'first_hunger',
    titleBn: 'প্রথম কাল্পনিক ক্ষুধা',
    descriptionBn: 'প্রথমবারের মতো সফলভাবে কাল্পনিক খাবারের অর্ডার দিয়েছেন!',
    icon: '🍛',
  },
  {
    id: 'biryani_lover',
    titleBn: 'শাহী কাচ্চি লাভার',
    descriptionBn: 'কাচ্চি বা বিরিয়ানি অর্ডার করে নবাবী রুচির প্রমাণ দিয়েছেন।',
    icon: '👑',
  },
  {
    id: 'traffic_survivor',
    titleBn: 'বিজয় সরণি জ্যাম যোদ্ধা',
    descriptionBn: '৩টি বা তার বেশি অর্ডার করে রাইডারদের ট্রাফিক জ্যাম সহ্য করেছেন!',
    icon: '🛵',
  },
  {
    id: 'curious_chef',
    titleBn: 'রান্নার সমঝদার',
    descriptionBn: 'খাবারের বদলে ঘরেই রেসিপি লাইব্রেরি দেখে নিজে রান্নার উদ্যোগ নিয়েছেন।',
    icon: '👨‍🍳',
  },
  {
    id: 'indecisive_pro',
    titleBn: 'সিদ্ধান্তহীনতার নবাব',
    descriptionBn: 'কী খাবেন বুঝতে না পেরে “যেকোনো কিছু” কুইজ সম্পন্ন করেছেন।',
    icon: '✨',
  },
  {
    id: 'street_foodie',
    titleBn: 'ফুচকা ও চটপটি মাস্টার',
    descriptionBn: 'জিভে জল আনা স্ট্রিট ফুড বা ঝালমুড়ি অর্ডার করেছেন।',
    icon: '🥟',
  },
  {
    id: 'night_craver',
    titleBn: 'নিশাচর পেটুক',
    descriptionBn: 'গভীর রাতে (রাত ১০টা থেকে ভোর ৪টা) খাবারের তীব্র ক্ষুধা অনুভব করেছেন!',
    icon: '🌙',
  },
];

const STREAK_STORAGE_KEY = 'khabar_craving_streak_v1';
const HISTORY_STORAGE_KEY = 'khabar_order_history_v2';
const CRAVING_TAGS_KEY = 'khabar_craving_tags_v1';

// In-memory fallback if localStorage is undefined (e.g. Node/test environment)
const memoryStorage = new Map<string, string>();

function getStorageItem(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
    return memoryStorage.get(key) || null;
  } catch {
    return memoryStorage.get(key) || null;
  }
}

function setStorageItem(key: string, value: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    } else {
      memoryStorage.set(key, value);
    }
  } catch {
    memoryStorage.set(key, value);
  }
}

function removeStorageItem(key: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
    memoryStorage.delete(key);
  } catch {
    memoryStorage.delete(key);
  }
}

/**
 * Reset memory storage (useful in unit tests)
 */
export function resetMemoryStorage(): void {
  memoryStorage.clear();
}

/**
 * Get current date string formatted as YYYY-MM-DD
 */
export function getTodayDateString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Get local streak and badge data
 */
export function getLocalStreakData(): LocalStreakData {
  try {
    const raw = getStorageItem(STREAK_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        currentStreak: Number(parsed.currentStreak) || 1,
        lastActiveDate: parsed.lastActiveDate || getTodayDateString(),
        totalOrdersCount: Number(parsed.totalOrdersCount) || 0,
        unlockedBadgeIds: Array.isArray(parsed.unlockedBadgeIds)
          ? parsed.unlockedBadgeIds
          : [],
      };
    }
  } catch {
    // Ignore error
  }

  return {
    currentStreak: 1,
    lastActiveDate: getTodayDateString(),
    totalOrdersCount: 0,
    unlockedBadgeIds: [],
  };
}

/**
 * Save streak data safely
 */
export function saveLocalStreakData(data: LocalStreakData): void {
  setStorageItem(STREAK_STORAGE_KEY, JSON.stringify(data));
}

/**
 * Record a visit and update streak
 */
export function updateDailyStreak(): LocalStreakData {
  const current = getLocalStreakData();
  const today = getTodayDateString();

  if (!current.lastActiveDate) {
    current.currentStreak = 1;
    current.lastActiveDate = today;
  } else if (current.lastActiveDate !== today) {
    const lastDate = new Date(current.lastActiveDate);
    const currDate = new Date(today);
    const diffDays = Math.round(
      (currDate.getTime() - lastDate.getTime()) / (1000 * 3600 * 24)
    );

    if (diffDays === 1) {
      current.currentStreak += 1;
    } else if (diffDays > 1) {
      current.currentStreak = 1;
    }
    current.lastActiveDate = today;
  }

  saveLocalStreakData(current);
  return current;
}

/**
 * Record an order event, unlock applicable badges, and save safe order record
 */
export function recordLocalOrder(
  order: SafeLocalOrder,
  orderedItems: Array<{ nameBn: string; slug?: string; tags?: string[] }>
): { streakData: LocalStreakData; newlyUnlocked: string[] } {
  const streak = updateDailyStreak();
  streak.totalOrdersCount += 1;

  const newlyUnlocked: string[] = [];
  const currentBadges = new Set(streak.unlockedBadgeIds);

  const unlockBadge = (id: string) => {
    if (!currentBadges.has(id)) {
      currentBadges.add(id);
      newlyUnlocked.push(id);
    }
  };

  // 1. First order
  unlockBadge('first_hunger');

  // 2. Traffic survivor (3+ orders)
  if (streak.totalOrdersCount >= 3) {
    unlockBadge('traffic_survivor');
  }

  // 3. Biryani lover
  const hasBiryani = orderedItems.some(
    (i) =>
      i.nameBn.includes('কাচ্চি') ||
      i.nameBn.includes('বিরিয়ানি') ||
      (i.tags && i.tags.includes('biryani'))
  );
  if (hasBiryani) {
    unlockBadge('biryani_lover');
  }

  // 4. Street foodie
  const hasStreet = orderedItems.some(
    (i) =>
      i.nameBn.includes('ফুচকা') ||
      i.nameBn.includes('চটপটি') ||
      i.nameBn.includes('ঝালমুড়ি')
  );
  if (hasStreet) {
    unlockBadge('street_foodie');
  }

  // 5. Late night craver
  const currentHour = new Date().getHours();
  if (currentHour >= 22 || currentHour < 4) {
    unlockBadge('night_craver');
  }

  streak.unlockedBadgeIds = Array.from(currentBadges);
  saveLocalStreakData(streak);

  // Save safe order history (STRICTLY NO PII: NO NAME, NO PHONE, NO LOCATION)
  try {
    const rawHistory = getStorageItem(HISTORY_STORAGE_KEY);
    const history: SafeLocalOrder[] = rawHistory ? JSON.parse(rawHistory) : [];
    const updatedHistory = [order, ...history.filter((o) => o.orderCode !== order.orderCode)].slice(0, 50);
    setStorageItem(HISTORY_STORAGE_KEY, JSON.stringify(updatedHistory));
  } catch {
    // Ignore
  }

  // Save local craving tags for personalized recommendations
  try {
    const rawTags = getStorageItem(CRAVING_TAGS_KEY);
    const tagCounts: Record<string, number> = rawTags ? JSON.parse(rawTags) : {};
    orderedItems.forEach((item) => {
      if (item.tags) {
        item.tags.forEach((t) => {
          tagCounts[t] = (tagCounts[t] || 0) + 1;
        });
      }
    });
    setStorageItem(CRAVING_TAGS_KEY, JSON.stringify(tagCounts));
  } catch {
    // Ignore
  }

  return { streakData: streak, newlyUnlocked };
}

/**
 * Record recipe or quiz engagement to unlock badges
 */
export function recordActivityEngagement(type: 'recipe' | 'quiz'): void {
  const streak = getLocalStreakData();
  const currentBadges = new Set(streak.unlockedBadgeIds);

  if (type === 'recipe' && !currentBadges.has('curious_chef')) {
    currentBadges.add('curious_chef');
    streak.unlockedBadgeIds = Array.from(currentBadges);
    saveLocalStreakData(streak);
  } else if (type === 'quiz' && !currentBadges.has('indecisive_pro')) {
    currentBadges.add('indecisive_pro');
    streak.unlockedBadgeIds = Array.from(currentBadges);
    saveLocalStreakData(streak);
  }
}

/**
 * Get all badges merged with their local unlocked state
 */
export function getAllBadgesWithStatus(): CravingBadge[] {
  const streak = getLocalStreakData();
  const unlockedSet = new Set(streak.unlockedBadgeIds);

  return AVAILABLE_BADGES.map((b) => ({
    ...b,
    unlockedAt: unlockedSet.has(b.id) ? streak.lastActiveDate || getTodayDateString() : null,
  }));
}

/**
 * Get safe local order history
 */
export function getLocalOrderHistory(): SafeLocalOrder[] {
  try {
    const raw = getStorageItem(HISTORY_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // Ignore
  }
  return [];
}

/**
 * Clear all local order history and reset streaks
 */
export function clearAllLocalEngagement(): void {
  removeStorageItem(HISTORY_STORAGE_KEY);
  removeStorageItem(STREAK_STORAGE_KEY);
  removeStorageItem(CRAVING_TAGS_KEY);
  removeStorageItem('khabar_order_history');
}

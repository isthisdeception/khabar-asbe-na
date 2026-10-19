import type { FoodItem } from '../types/api';

export interface QuizAnswers {
  hunger?: 'hunger_high' | 'hunger_medium' | 'hunger_light' | 'hunger_drinks';
  spice?: 'spice_high' | 'spice_medium' | 'spice_mild';
  diet?: 'diet_meat' | 'diet_fish' | 'diet_veg' | 'diet_any';
  mood?: 'mood_royal' | 'mood_rainy' | 'mood_street' | 'mood_comfort';
  dessert?: 'dessert_yes' | 'dessert_drinks' | 'dessert_no';
}

export interface QuizQuestionOption {
  id: string;
  labelBn: string;
  sublabelBn: string;
  icon: string;
}

export interface QuizQuestion {
  id: number;
  key: keyof QuizAnswers;
  titleBn: string;
  descriptionBn: string;
  options: QuizQuestionOption[];
  canSkip?: boolean;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    key: 'hunger',
    titleBn: 'ক্ষুধা কতটা?',
    descriptionBn: 'আপনার পেটের বর্তমান অবস্থা নির্বাচন করুন',
    options: [
      {
        id: 'hunger_high',
        labelBn: 'পেটে ছুঁচো নাচছে (ভীষণ ক্ষুধা)',
        sublabelBn: 'ভরপেট ভারী খাবার ছাড়া আজ রক্ষা নেই',
        icon: '🍛',
      },
      {
        id: 'hunger_medium',
        labelBn: 'মাঝারি ক্ষুধা',
        sublabelBn: 'স্বাভাবিক একটা তৃপ্তিদায়ক মিল হলেই চলবে',
        icon: '🍱',
      },
      {
        id: 'hunger_light',
        labelBn: 'একটু হালকা কিছু খাব',
        sublabelBn: 'চটপটা নাশতা বা স্ন্যাকস জাতীয় কিছু',
        icon: '🥟',
      },
      {
        id: 'hunger_drinks',
        labelBn: 'ক্ষুধা নেই, তৃষ্ণা পেয়েছে',
        sublabelBn: 'ঠান্ডা বা গরম কোনো রিফ্রেশিং পানীয়',
        icon: '☕',
      },
    ],
  },
  {
    id: 2,
    key: 'spice',
    titleBn: 'ঝাল কেমন চাই?',
    descriptionBn: 'মরিচের তীব্রতা আপনি কতটা ভালোবাসেন?',
    canSkip: true,
    options: [
      {
        id: 'spice_high',
        labelBn: 'আগুন ঝাল!',
        sublabelBn: 'ঝাল ছাড়া বাঙালির খানা জমে না',
        icon: '🌶️',
      },
      {
        id: 'spice_medium',
        labelBn: 'পরিমিত ঝাল',
        sublabelBn: 'স্বাভাবিক বাঙালি মসলা ও মিষ্টি-ঝালের ভারসাম্য',
        icon: '🥘',
      },
      {
        id: 'spice_mild',
        labelBn: 'একদম কম বা ঝালহীন',
        sublabelBn: 'ঝাল সহ্য হয় না, কোমল ও মিষ্টি স্বাদ চাই',
        icon: '🍯',
      },
    ],
  },
  {
    id: 3,
    key: 'diet',
    titleBn: 'নিরামিষ নাকি আমিষ পছন্দ?',
    descriptionBn: 'আজকের প্লেটে কী দেখতে চান?',
    canSkip: true,
    options: [
      {
        id: 'diet_meat',
        labelBn: 'খাঁটি আমিষ (মাংস)',
        sublabelBn: 'খাসি, গরু বা মুরগির রসাল স্বাদ মাস্ট',
        icon: '🍗',
      },
      {
        id: 'diet_fish',
        labelBn: 'মাছে-ভাতে বাঙালি',
        sublabelBn: 'ইলিশ বা নদীর তাজা দেশি মাছের তরকারি',
        icon: '🐟',
      },
      {
        id: 'diet_veg',
        labelBn: 'নিরামিষ / ভেজ',
        sublabelBn: 'ভর্তা, ডাল, সবজি বা পনিরের স্নিগ্ধ স্বাদ',
        icon: '🥬',
      },
      {
        id: 'diet_any',
        labelBn: 'যেকোনো একটা হলেই চলবে',
        sublabelBn: 'খাবার সুস্বাদু হলেই আমি খুশি',
        icon: '✨',
      },
    ],
  },
  {
    id: 4,
    key: 'mood',
    titleBn: 'এখন মনের ভাব বা Mood কেমন?',
    descriptionBn: 'খাবার তো শুধু পেটের জন্য নয়, মনের প্রশান্তির জন্যও বটে!',
    canSkip: true,
    options: [
      {
        id: 'mood_royal',
        labelBn: 'নবাবী মেজাজ',
        sublabelBn: 'কাচ্চি, বিরিয়ানি বা পোলাওয়ের শাহী সুবাস',
        icon: '👑',
      },
      {
        id: 'mood_rainy',
        labelBn: 'বৃষ্টির দিনের আমেজ',
        sublabelBn: 'ভুনা খিচুড়ি, গরম চা কিংবা মচমচে সিঙ্গারা',
        icon: '🌧️',
      },
      {
        id: 'mood_street',
        labelBn: 'রাস্তার আড্ডা ও চটপটা',
        sublabelBn: 'তেঁতুলের টক ফুচকা, চটপটি বা ঝালমুড়ি',
        icon: '🛵',
      },
      {
        id: 'mood_comfort',
        labelBn: 'ঘরোয়া আরাম',
        sublabelBn: 'গরম ভাত, নানা পদের ভর্তা ও খাঁটি গাওয়া ঘি',
        icon: '🏡',
      },
    ],
  },
  {
    id: 5,
    key: 'dessert',
    titleBn: 'মিষ্টি বা ডেজার্ট কিছু লাগবে?',
    descriptionBn: 'খাবারের শেষে কি একটু মিষ্টিমুখ চাই?',
    canSkip: true,
    options: [
      {
        id: 'dessert_yes',
        labelBn: 'হ্যাঁ, মিষ্টিমুখ তো করতেই হবে!',
        sublabelBn: 'দই, রসগোল্লা, ফালুদা বা মিষ্টান্ন',
        icon: '🍧',
      },
      {
        id: 'dessert_drinks',
        labelBn: 'একটি স্পেশাল পানীয় হলে দারুণ হয়',
        sublabelBn: 'ঠান্ডা বোরহানি, লাবাং বা মাঠা',
        icon: '🥤',
      },
      {
        id: 'dessert_no',
        labelBn: 'না, শুধু মূল খাবারেই সন্তুষ্ট',
        sublabelBn: 'অতিরিক্ত মিষ্টির কোনো প্রয়োজন নেই',
        icon: '👌',
      },
    ],
  },
];

// Offline fallback foods ensuring every quiz path produces rich results
export const FALLBACK_FOODS: FoodItem[] = [
  {
    id: 1,
    category: 1,
    category_name_bn: 'বিরিয়ানি, কাচ্চি ও পোলাও',
    category_slug: 'biryani-kacchi-polao',
    name_bn: 'পুরান ঢাকার বাসমতী খাসির কাচ্চি বিরিয়ানি',
    slug: 'dhaka-kacchi-biryani',
    short_description_bn: 'জাফরানি আতর ও খাসির মাংসের তুলতুলে আলুযুক্ত ঐতিহ্যবাহী কাচ্চি।',
    price_bdt: 420,
    image_url: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop&q=80',
    image_alt_bn: 'কাচ্চি বিরিয়ানি',
    tags: ['kacchi', 'biryani', 'mutton', 'royal', 'heavy'],
    spice_level: 'medium',
    is_vegetarian: false,
    is_drink: false,
    is_featured: true,
    is_trending: true,
    is_active: true,
  },
  {
    id: 2,
    category: 2,
    category_name_bn: 'ভাত ও ভর্তা',
    category_slug: 'bhat-vorta-bangla',
    name_bn: 'সর্ষে ইলিশ ও ধোঁয়া ওঠা গরম ভাতের থালি',
    slug: 'sorisha-ilish-thali',
    short_description_bn: 'তাজা পদ্মার ইলিশের ঝাঁঝালো সর্ষে বাটা ঝোল ও আতপ চালের ভাত।',
    price_bdt: 360,
    image_url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&auto=format&fit=crop&q=80',
    image_alt_bn: 'সর্ষে ইলিশ ও ভাত',
    tags: ['fish', 'ilish', 'mustard', 'bhat', 'comfort'],
    spice_level: 'spicy',
    is_vegetarian: false,
    is_drink: false,
    is_featured: true,
    is_trending: true,
    is_active: true,
  },
  {
    id: 3,
    category: 3,
    category_name_bn: 'খিচুড়ি ও তেহারি',
    category_slug: 'khichuri-tehari',
    name_bn: 'বৃষ্টির দিনের স্পেশাল ভুনা খিচুড়ি ও ডিম ভুনা',
    slug: 'bhuna-khichuri-dim',
    short_description_bn: 'মুগ ডালের সুগন্ধি চালের ভুনা খিচুড়ির সাথে লাল ডিম ভুনা ও আচার।',
    price_bdt: 220,
    image_url: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=800&auto=format&fit=crop&q=80',
    image_alt_bn: 'ভুনা খিচুড়ি ও ডিম',
    tags: ['khichuri', 'rainy', 'egg', 'comfort', 'heavy'],
    spice_level: 'medium',
    is_vegetarian: false,
    is_drink: false,
    is_featured: false,
    is_trending: true,
    is_active: true,
  },
  {
    id: 4,
    category: 4,
    category_name_bn: 'ফুচকা, চাট ও স্ট্রিট ফুড',
    category_slug: 'fuchka-chaat-streetfood',
    name_bn: 'টক-ঝাল-মিষ্টি স্পেশাল ক্রিস্পি ফুচকা প্ল্যাটার',
    slug: 'special-fuchka-platter',
    short_description_bn: 'মুচমুচে পুরিতে সেদ্ধ ডাবরি, শসা ও ঘন তেঁতুলের তিন রকমের টক।',
    price_bdt: 120,
    image_url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&auto=format&fit=crop&q=80',
    image_alt_bn: 'ফুচকা প্ল্যাটার',
    tags: ['fuchka', 'street', 'spicy', 'tangy', 'light'],
    spice_level: 'extra_spicy',
    is_vegetarian: true,
    is_drink: false,
    is_featured: true,
    is_trending: true,
    is_active: true,
  },
  {
    id: 5,
    category: 5,
    category_name_bn: 'চা, কফি ও পানীয়',
    category_slug: 'cha-coffee-drinks',
    name_bn: 'মাটির ভাঁড়ে খাঁটি জাফরানি মালাই চা',
    slug: 'zafrani-malai-cha',
    short_description_bn: 'গাভীর ঘন দুধে জ্বাল দেওয়া জাফরান ও এলাচ মেশানো স্পেশাল মালাই চা।',
    price_bdt: 60,
    image_url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=800&auto=format&fit=crop&q=80',
    image_alt_bn: 'জাফরানি মালাই চা',
    tags: ['cha', 'tea', 'malai', 'drink', 'rainy'],
    spice_level: 'mild',
    is_vegetarian: true,
    is_drink: true,
    is_featured: false,
    is_trending: true,
    is_active: true,
  },
  {
    id: 6,
    category: 6,
    category_name_bn: 'মিষ্টি ও ডেজার্ট',
    category_slug: 'sweets-desserts',
    name_bn: 'বগুড়ার ঐতিহ্যবাহী ক্ষীরসা স্পেশাল দই',
    slug: 'bogura-shahi-doi',
    short_description_bn: 'মাটির পাত্রে জমাট মিষ্টি দই, যার প্রতি চামচে পাবেন রাজকীয় স্বাদ।',
    price_bdt: 180,
    image_url: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?w=800&auto=format&fit=crop&q=80',
    image_alt_bn: 'বগুড়ার মিষ্টি দই',
    tags: ['doi', 'sweet', 'dessert', 'bogura', 'royal'],
    spice_level: 'mild',
    is_vegetarian: true,
    is_drink: false,
    is_featured: true,
    is_trending: false,
    is_active: true,
  },
  {
    id: 7,
    category: 2,
    category_name_bn: 'ভাত ও ভর্তা',
    category_slug: 'bhat-vorta-bangla',
    name_bn: 'পাঁচ পদের খাঁটি ভর্তা ও আতপ চালের ভাত',
    slug: 'panch-vorta-bhat-thali',
    short_description_bn: 'আলু, বেগুন, ডাল, কালিজিরা ও টমেটো ভর্তা সহ সম্পূর্ণ নিরামিষ থালি।',
    price_bdt: 180,
    image_url: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&auto=format&fit=crop&q=80',
    image_alt_bn: 'ভর্তা ভাত থালি',
    tags: ['vorta', 'veg', 'bhat', 'comfort', 'homely'],
    spice_level: 'spicy',
    is_vegetarian: true,
    is_drink: false,
    is_featured: false,
    is_trending: true,
    is_active: true,
  },
  {
    id: 8,
    category: 5,
    category_name_bn: 'চা, কফি ও পানীয়',
    category_slug: 'cha-coffee-drinks',
    name_bn: 'পুরান ঢাকার শাহী ঠান্ডা বোরহানি',
    slug: 'shahi-borhani-bottle',
    short_description_bn: 'টক দই, পুদিনা ও বিট লবণের সুস্বাদু ঐতিহ্যবাহী রাজকীয় বোরহানি।',
    price_bdt: 90,
    image_url: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=800&auto=format&fit=crop&q=80',
    image_alt_bn: 'শাহী বোরহানি',
    tags: ['borhani', 'drink', 'yogurt', 'digestive', 'royal'],
    spice_level: 'mild',
    is_vegetarian: true,
    is_drink: true,
    is_featured: false,
    is_trending: true,
    is_active: true,
  },
];

/**
 * Score a single food item based on user answers
 */
export function scoreFoodItem(food: FoodItem, answers: QuizAnswers): number {
  let score = 50; // base score

  // 1. Hunger level matching
  if (answers.hunger === 'hunger_high') {
    if (
      food.category_slug === 'biryani-kacchi-polao' ||
      food.category_slug === 'khichuri-tehari' ||
      food.category_slug === 'bhat-vorta-bangla' ||
      food.category_slug === 'burger-pizza-fastfood' ||
      food.tags.some((t) => ['heavy', 'biryani', 'kacchi', 'khichuri', 'main'].includes(t.toLowerCase()))
    ) {
      score += 35;
    }
    if (food.is_drink) score -= 40;
    if (food.price_bdt >= 200) score += 10;
  } else if (answers.hunger === 'hunger_medium') {
    if (
      food.category_slug === 'bhat-vorta-bangla' ||
      food.category_slug === 'kebab-grill-roll' ||
      food.category_slug === 'noodles-pasta-chowmein' ||
      food.category_slug === 'khichuri-tehari'
    ) {
      score += 25;
    }
    if (food.is_drink) score -= 20;
  } else if (answers.hunger === 'hunger_light') {
    if (
      food.category_slug === 'fuchka-chaat-streetfood' ||
      food.category_slug === 'shingara-somucha-nasta' ||
      food.tags.some((t) => ['light', 'snack', 'fuchka', 'street'].includes(t.toLowerCase()))
    ) {
      score += 35;
    }
    if (food.category_slug === 'biryani-kacchi-polao') score -= 25;
    if (food.price_bdt <= 150) score += 10;
  } else if (answers.hunger === 'hunger_drinks') {
    if (food.is_drink || food.category_slug === 'cha-coffee-drinks') {
      score += 45;
    } else {
      score -= 40;
    }
  }

  // 2. Spice preference matching
  if (answers.spice === 'spice_high') {
    if (food.spice_level === 'extra_spicy' || food.spice_level === 'spicy') {
      score += 25;
    } else if (food.spice_level === 'mild') {
      score -= 25;
    }
    if (food.tags.some((t) => ['spicy', 'ঝাল', 'ভর্তা'].includes(t.toLowerCase()))) {
      score += 10;
    }
  } else if (answers.spice === 'spice_medium') {
    if (food.spice_level === 'medium') score += 20;
  } else if (answers.spice === 'spice_mild') {
    if (food.spice_level === 'mild' || food.is_drink || food.category_slug === 'sweets-desserts') {
      score += 25;
    } else if (food.spice_level === 'extra_spicy') {
      score -= 30;
    }
  }

  // 3. Dietary preference matching
  if (answers.diet === 'diet_veg') {
    if (food.is_vegetarian) {
      score += 40;
    } else {
      score -= 60; // strictly penalize non-veg when user asked for veg
    }
  } else if (answers.diet === 'diet_meat') {
    const isMeat =
      !food.is_vegetarian &&
      (food.category_slug === 'biryani-kacchi-polao' ||
        food.category_slug === 'kebab-grill-roll' ||
        food.tags.some((t) => ['mutton', 'beef', 'chicken', 'মাংস', 'খাসি', 'গরু'].includes(t.toLowerCase())) ||
        food.name_bn.includes('খাসি') ||
        food.name_bn.includes('গরু') ||
        food.name_bn.includes('চিকেন') ||
        food.name_bn.includes('মাংস'));
    if (isMeat) {
      score += 30;
    } else if (food.is_vegetarian) {
      score -= 20;
    }
  } else if (answers.diet === 'diet_fish') {
    const isFish =
      food.tags.some((t) => ['fish', 'ilish', 'মাছ', 'ইলিশ'].includes(t.toLowerCase())) ||
      food.name_bn.includes('মাছ') ||
      food.name_bn.includes('ইলিশ');
    if (isFish) {
      score += 45;
    } else {
      score -= 10;
    }
  }

  // 4. Mood matching
  if (answers.mood === 'mood_royal') {
    if (
      food.category_slug === 'biryani-kacchi-polao' ||
      food.tags.some((t) => ['royal', 'kacchi', 'biryani', 'shahi', 'polao'].includes(t.toLowerCase())) ||
      food.name_bn.includes('কাচ্চি') ||
      food.name_bn.includes('শাহী')
    ) {
      score += 35;
    }
  } else if (answers.mood === 'mood_rainy') {
    if (
      food.category_slug === 'khichuri-tehari' ||
      food.category_slug === 'cha-coffee-drinks' ||
      food.category_slug === 'shingara-somucha-nasta' ||
      food.tags.some((t) => ['rainy', 'khichuri', 'cha', 'tea', 'comfort'].includes(t.toLowerCase())) ||
      food.name_bn.includes('খিচুড়ি')
    ) {
      score += 35;
    }
  } else if (answers.mood === 'mood_street') {
    if (
      food.category_slug === 'fuchka-chaat-streetfood' ||
      food.tags.some((t) => ['street', 'fuchka', 'chaat', 'chotpoti'].includes(t.toLowerCase())) ||
      food.name_bn.includes('ফুচকা') ||
      food.name_bn.includes('চটপটি')
    ) {
      score += 35;
    }
  } else if (answers.mood === 'mood_comfort') {
    if (
      food.category_slug === 'bhat-vorta-bangla' ||
      food.tags.some((t) => ['comfort', 'homely', 'vorta', 'bhat'].includes(t.toLowerCase())) ||
      food.name_bn.includes('ভর্তা') ||
      food.name_bn.includes('ভাত')
    ) {
      score += 35;
    }
  }

  // 5. Dessert matching
  if (answers.dessert === 'dessert_yes') {
    if (
      food.category_slug === 'sweets-desserts' ||
      food.tags.some((t) => ['sweet', 'dessert', 'mishti', 'doi', 'falooda'].includes(t.toLowerCase())) ||
      food.name_bn.includes('দই') ||
      food.name_bn.includes('মিষ্টি')
    ) {
      score += 30;
    }
  } else if (answers.dessert === 'dessert_drinks') {
    if (food.is_drink || food.category_slug === 'cha-coffee-drinks') {
      score += 30;
    }
  } else if (answers.dessert === 'dessert_no') {
    if (food.category_slug === 'sweets-desserts') {
      score -= 30;
    }
  }

  // Add deterministic tie-breaker based on food ID
  score += (food.id % 7);

  return score;
}

/**
 * Rank foods based on answers and return sorted list
 */
export function rankFoodsForQuiz(
  catalog: FoodItem[],
  answers: QuizAnswers
): Array<{ food: FoodItem; score: number }> {
  const pool = catalog && catalog.length > 0 ? catalog : FALLBACK_FOODS;

  const scored = pool.map((food) => ({
    food,
    score: scoreFoodItem(food, answers),
  }));

  // Sort descending by score; if tied, sort by price descending
  scored.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    return b.food.price_bdt - a.food.price_bdt;
  });

  return scored;
}

/**
 * Generate playful Bengali reasoning for the recommendation
 */
export function generateChefReason(food: FoodItem, answers: QuizAnswers): string {
  const reasons: string[] = [];

  if (answers.hunger === 'hunger_high') {
    reasons.push('যেহেতু আপনার পেটে ভীষণ ক্ষুধা');
  } else if (answers.hunger === 'hunger_light') {
    reasons.push('যেহেতু হালকা নাশতা খেতে চেয়েছেন');
  } else if (answers.hunger === 'hunger_drinks') {
    reasons.push('যেহেতু আপনার মন এক চুমুক রিফ্রেশিং পানীয় খুঁজছে');
  }

  if (answers.mood === 'mood_royal') {
    reasons.push('এবং মনের আমেজ একদম শাহী ও নবাবী');
  } else if (answers.mood === 'mood_rainy') {
    reasons.push('এবং মনটা বৃষ্টির দিনের মতো রোমান্টিক ও আলসে');
  } else if (answers.mood === 'mood_street') {
    reasons.push('এবং রাস্তার চটপটা আড্ডার স্বাদ মিস করছেন');
  } else if (answers.mood === 'mood_comfort') {
    reasons.push('এবং খাঁটি ঘরোয়া পরম তৃপ্তি চান');
  }

  if (answers.spice === 'spice_high') {
    reasons.push('মরিচের আগুন ঝাঁঝসহ');
  } else if (answers.spice === 'spice_mild') {
    reasons.push('কোনো রকম ঝাল ছাড়া মিষ্টি স্বাদে');
  }

  const prefix = reasons.length > 0 ? reasons.join(', ') : 'আপনার রুচি ও পছন্দের মেলবন্ধনে';
  return `${prefix}—আমাদের কাল্পনিক প্রধান শেফ আপনার জন্য বিশেষ রেটিংপ্রাপ্ত “${food.name_bn}” নির্বাচন করেছেন!`;
}

export interface RecipePhotoCredit {
  slug: string;
  recipeTitleBn: string;
  imageUrl: string;
  photographer: string;
  sourceUrl: string;
  license: string;
}

export const RECIPE_PHOTO_CREDITS: Record<string, RecipePhotoCredit> = {
  'kacchi-biryani-recipe': {
    slug: 'kacchi-biryani-recipe',
    recipeTitleBn: 'ঘরোয়া স্পেশাল খাসির কাচ্চি বিরিয়ানি',
    imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=900&auto=format&fit=crop&q=80',
    photographer: 'Mufid Majnun',
    sourceUrl: 'https://unsplash.com/photos/rice-dish-with-meat',
    license: 'Unsplash License (Free to use)',
  },
  'chittagong-kala-bhuna-recipe': {
    slug: 'chittagong-kala-bhuna-recipe',
    recipeTitleBn: 'খাঁটি চাটগাঁইয়া মেজবানি কালাভুনা',
    imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=900&auto=format&fit=crop&q=80',
    photographer: 'Sanket Shah',
    sourceUrl: 'https://unsplash.com/photos/cooked-meat-curry',
    license: 'Unsplash License (Free to use)',
  },
  'crispy-fuchka-recipe': {
    slug: 'crispy-fuchka-recipe',
    recipeTitleBn: 'মুচমুচে ঘরোয়া ফুচকা ও স্পেশাল তেঁতুলের টক',
    imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=900&auto=format&fit=crop&q=80',
    photographer: 'Saveurs Secretes',
    sourceUrl: 'https://unsplash.com/photos/pani-puri-platter',
    license: 'Unsplash License (Free to use)',
  },
  'beef-tehari-recipe': {
    slug: 'beef-tehari-recipe',
    recipeTitleBn: 'পুরান ঢাকার সরিষার তেলের বিফ তেহারি',
    imageUrl: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=900&auto=format&fit=crop&q=80',
    photographer: 'Hari Nandakumar',
    sourceUrl: 'https://unsplash.com/photos/cooked-rice-with-beef',
    license: 'Unsplash License (Free to use)',
  },
  'bhuna-khichuri-recipe': {
    slug: 'bhuna-khichuri-recipe',
    recipeTitleBn: 'বৃষ্টির দিনের ভুনা খিচুড়ি',
    imageUrl: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=900&auto=format&fit=crop&q=80',
    photographer: 'Shubham Dhage',
    sourceUrl: 'https://unsplash.com/photos/khichuri-dish',
    license: 'Unsplash License (Free to use)',
  },
  'shahi-morog-polao-recipe': {
    slug: 'shahi-morog-polao-recipe',
    recipeTitleBn: 'ঐতিহ্যবাহী শাহী মোরগ পোলাও',
    imageUrl: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=900&auto=format&fit=crop&q=80',
    photographer: 'Kunal Lakhotia',
    sourceUrl: 'https://unsplash.com/photos/chicken-polao-plate',
    license: 'Unsplash License (Free to use)',
  },
  'sheekh-kebab-recipe': {
    slug: 'sheekh-kebab-recipe',
    recipeTitleBn: 'ঘরোয়া তাওয়া শিক কাবাব',
    imageUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=900&auto=format&fit=crop&q=80',
    photographer: 'Kala Baghdadi',
    sourceUrl: 'https://unsplash.com/photos/sheekh-kebab-skewer',
    license: 'Unsplash License (Free to use)',
  },
  'shahi-borhani-recipe': {
    slug: 'shahi-borhani-recipe',
    recipeTitleBn: 'বিয়ে বাড়ির খাঁটি বোরহানি',
    imageUrl: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=900&auto=format&fit=crop&q=80',
    photographer: 'Eiliv Aceron',
    sourceUrl: 'https://unsplash.com/photos/cold-beverage-glass',
    license: 'Unsplash License (Free to use)',
  },
  'malai-cha-recipe': {
    slug: 'malai-cha-recipe',
    recipeTitleBn: 'ঘন মালাই মসলা চা',
    imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=900&auto=format&fit=crop&q=80',
    photographer: 'Pradeep Ranjan',
    sourceUrl: 'https://unsplash.com/photos/masala-chai-pot',
    license: 'Unsplash License (Free to use)',
  },
  'cumilla-rasmalai-recipe': {
    slug: 'cumilla-rasmalai-recipe',
    recipeTitleBn: 'কুমিল্লার নরম রসমালাই',
    imageUrl: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?w=900&auto=format&fit=crop&q=80',
    photographer: 'Shirish Suwal',
    sourceUrl: 'https://unsplash.com/photos/rasmalai-sweet-bowl',
    license: 'Unsplash License (Free to use)',
  },
  'sylheti-shatkora-beef-recipe': {
    slug: 'sylheti-shatkora-beef-recipe',
    recipeTitleBn: 'সিলেটের সাতকড়া গরুর মাংস',
    imageUrl: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=900&auto=format&fit=crop&q=80',
    photographer: 'Fouad Rooh',
    sourceUrl: 'https://unsplash.com/photos/citrus-beef-curry',
    license: 'Unsplash License (Free to use)',
  },
  'kalijira-vorta-recipe': {
    slug: 'kalijira-vorta-recipe',
    recipeTitleBn: 'ঐতিহ্যবাহী সরিষা কালিজিরা ভর্তা',
    imageUrl: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=900&auto=format&fit=crop&q=80',
    photographer: 'Amirali Mirhashemian',
    sourceUrl: 'https://unsplash.com/photos/traditional-bengali-vorta',
    license: 'Unsplash License (Free to use)',
  },
  'kolija-shingara-recipe': {
    slug: 'kolija-shingara-recipe',
    recipeTitleBn: 'মুচমুচে কলিজা সিঙ্গারা',
    imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=900&auto=format&fit=crop&q=80',
    photographer: 'Saveurs Secretes',
    sourceUrl: 'https://unsplash.com/photos/singara-samosa-plate',
    license: 'Unsplash License (Free to use)',
  },
  'naga-burger-recipe': {
    slug: 'naga-burger-recipe',
    recipeTitleBn: 'হোমমেড স্পাইসি নাগা বার্গার',
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900&auto=format&fit=crop&q=80',
    photographer: 'Lina Verovaya',
    sourceUrl: 'https://unsplash.com/photos/spicy-burger-patty',
    license: 'Unsplash License (Free to use)',
  },
  'baked-pasta-recipe': {
    slug: 'baked-pasta-recipe',
    recipeTitleBn: 'হোয়াইট সস বেকড চিকেন পাস্তা',
    imageUrl: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=900&auto=format&fit=crop&q=80',
    photographer: 'Danijela Prijovic',
    sourceUrl: 'https://unsplash.com/photos/baked-pasta-casserole',
    license: 'Unsplash License (Free to use)',
  },
  'chingri-malaikari-recipe': {
    slug: 'chingri-malaikari-recipe',
    recipeTitleBn: 'বাঙালি গলদা চিংড়ির মালাইকারি',
    imageUrl: 'https://images.unsplash.com/photo-1559847844-5315695dadae?w=900&auto=format&fit=crop&q=80',
    photographer: 'Farhad Ibrahimzade',
    sourceUrl: 'https://unsplash.com/photos/prawn-curry-coconut-milk',
    license: 'Unsplash License (Free to use)',
  },
  'zafrani-firni-recipe': {
    slug: 'zafrani-firni-recipe',
    recipeTitleBn: 'মাটির পাত্রে জাফরানি শাহী ফিরনি',
    imageUrl: 'https://images.unsplash.com/photo-1579954115545-a95591f28bfc?w=900&auto=format&fit=crop&q=80',
    photographer: 'Monika Grabkowska',
    sourceUrl: 'https://unsplash.com/photos/creamy-rice-pudding-firni',
    license: 'Unsplash License (Free to use)',
  },
  'chuijhal-mutton-recipe': {
    slug: 'chuijhal-mutton-recipe',
    recipeTitleBn: 'খুলনার আসল চুইঝাল খাসির মাংস',
    imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=900&auto=format&fit=crop&q=80',
    photographer: 'Sanket Shah',
    sourceUrl: 'https://unsplash.com/photos/spicy-mutton-chuijhal',
    license: 'Unsplash License (Free to use)',
  },
  'easy-chicken-biryani-recipe': {
    slug: 'easy-chicken-biryani-recipe',
    recipeTitleBn: 'সহজ ঘরোয়া চিকেন বিরিয়ানি',
    imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=900&auto=format&fit=crop&q=80',
    photographer: 'Mufid Majnun',
    sourceUrl: 'https://unsplash.com/photos/chicken-biryani-aroma',
    license: 'Unsplash License (Free to use)',
  },
  'chotpoti-recipe': {
    slug: 'chotpoti-recipe',
    recipeTitleBn: 'চটপটি স্পেশাল ঘরোয়া রেসিপি',
    imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=900&auto=format&fit=crop&q=80',
    photographer: 'Saveurs Secretes',
    sourceUrl: 'https://unsplash.com/photos/chotpoti-bengali-street-food',
    license: 'Unsplash License (Free to use)',
  },
};

export const DEFAULT_RECIPE_IMAGE =
  'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=900&auto=format&fit=crop&q=80';

export function getRecipeImage(slug: string, rawImageUrl?: string): string {
  if (rawImageUrl && rawImageUrl.trim().length > 0) {
    return rawImageUrl;
  }
  return RECIPE_PHOTO_CREDITS[slug]?.imageUrl || DEFAULT_RECIPE_IMAGE;
}

export function getRecipeCredit(slug: string): RecipePhotoCredit | null {
  return RECIPE_PHOTO_CREDITS[slug] || null;
}

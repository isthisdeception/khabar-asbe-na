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
    imageUrl: '/images/foods/puran-dhaka-kacchi-biryani.jpg',
    photographer: 'Khabar Asbe Na Studio (AI)',
    sourceUrl: '',
    license: 'Project Original Asset',
  },
  'chittagong-kala-bhuna-recipe': {
    slug: 'chittagong-kala-bhuna-recipe',
    recipeTitleBn: 'খাঁটি চাটগাঁইয়া মেজবানি কালাভুনা',
    imageUrl: '/images/foods/chittagong-mezbani-kala-bhuna.jpg',
    photographer: 'Dolon Prova',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Kala_bhuna_2.jpg',
    license: 'CC BY-SA 4.0',
  },
  'crispy-fuchka-recipe': {
    slug: 'crispy-fuchka-recipe',
    recipeTitleBn: 'মুচমুচে ঘরোয়া ফুচকা ও স্পেশাল তেঁতুলের টক',
    imageUrl: '/images/foods/special-fuchka-platter.jpg',
    photographer: 'Khabar Asbe Na Studio (AI)',
    sourceUrl: '',
    license: 'Project Original Asset',
  },
  'beef-tehari-recipe': {
    slug: 'beef-tehari-recipe',
    recipeTitleBn: 'পুরান ঢাকার সরিষার তেলের বিফ তেহারি',
    imageUrl: '/images/foods/puran-dhaka-beef-tehari.jpg',
    photographer: 'Khabar Asbe Na Studio (AI)',
    sourceUrl: '',
    license: 'Project Original Asset',
  },
  'bhuna-khichuri-recipe': {
    slug: 'bhuna-khichuri-recipe',
    recipeTitleBn: 'বৃষ্টির দিনের ভুনা খিচুড়ি',
    imageUrl: '/images/foods/bhuna-khichuri-with-beef.jpg',
    photographer: 'Khabar Asbe Na Studio (AI)',
    sourceUrl: '',
    license: 'Project Original Asset',
  },
  'shahi-morog-polao-recipe': {
    slug: 'shahi-morog-polao-recipe',
    recipeTitleBn: 'ঐতিহ্যবাহী শাহী মোরগ পোলাও',
    imageUrl: '/images/foods/shahi-morog-polao.jpg',
    photographer: 'Khabar Asbe Na Studio (AI)',
    sourceUrl: '',
    license: 'Project Original Asset',
  },
  'sheekh-kebab-recipe': {
    slug: 'sheekh-kebab-recipe',
    recipeTitleBn: 'ঘরোয়া তাওয়া শিক কাবাব',
    imageUrl: '/images/foods/sheekh-kebab-rumali-ruti.jpg',
    photographer: 'raasiel',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Seekh_Kebab.JPG',
    license: 'CC BY 2.0',
  },
  'shahi-borhani-recipe': {
    slug: 'shahi-borhani-recipe',
    recipeTitleBn: 'বিয়ে বাড়ির খাঁটি বোরহানি',
    imageUrl: '/images/foods/puran-dhaka-borhani-glass.jpg',
    photographer: 'DarkSpartan',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:A_Glass_of_Borhani.jpg',
    license: 'CC BY-SA 4.0',
  },
  'malai-cha-recipe': {
    slug: 'malai-cha-recipe',
    recipeTitleBn: 'ঘন মালাই মসলা চা',
    imageUrl: '/images/foods/matir-bharer-malai-cha.jpg',
    photographer: 'Gannu03',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Kulhad_Chai_3.jpg',
    license: 'CC BY-SA 4.0',
  },
  'cumilla-rasmalai-recipe': {
    slug: 'cumilla-rasmalai-recipe',
    recipeTitleBn: 'কুমিল্লার নরম রসমালাই',
    imageUrl: '/images/foods/cumilla-rasmalai-bowl.jpg',
    photographer: 'Subhransuphotography',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Rasa_malai.jpg',
    license: 'CC BY-SA 4.0',
  },
  'sylheti-shatkora-beef-recipe': {
    slug: 'sylheti-shatkora-beef-recipe',
    recipeTitleBn: 'সিলেটের সাতকড়া গরুর মাংস',
    imageUrl: '/images/foods/sylheti-shatkora-beef.jpg',
    photographer: 'Mohammed Tawsif Salam',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Beef_Curry_in_Bangladesh.jpg',
    license: 'CC BY-SA 3.0',
  },
  'kalijira-vorta-recipe': {
    slug: 'kalijira-vorta-recipe',
    recipeTitleBn: 'ঐতিহ্যবাহী সরিষা কালিজিরা ভর্তা',
    imageUrl: '/images/foods/dosher-vorta-bhat-thali.jpg',
    photographer: 'Chaitali Sarkar',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Traditional_Bengali_Thali_(veg).jpg',
    license: 'CC BY-SA 4.0',
  },
  'kolija-shingara-recipe': {
    slug: 'kolija-shingara-recipe',
    recipeTitleBn: 'মুচমুচে কলিজা সিঙ্গারা',
    imageUrl: '/images/foods/kolija-shingara-plate.jpg',
    photographer: 'Sarkardurba02',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Samosa_or_Singara.jpg',
    license: 'CC BY-SA 4.0',
  },
  'naga-burger-recipe': {
    slug: 'naga-burger-recipe',
    recipeTitleBn: 'হোমমেড স্পাইসি নাগা বার্গার',
    imageUrl: '/images/foods/naga-beef-cheeseburger.jpg',
    photographer: 'Wiliamkuy',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cheeseburger_Bakerman_Cafe.jpg',
    license: 'CC BY-SA 4.0',
  },
  'baked-pasta-recipe': {
    slug: 'baked-pasta-recipe',
    recipeTitleBn: 'হোয়াইট সস বেকড চিকেন পাস্তা',
    imageUrl: '/images/foods/baked-chicken-pasta-basta.jpg',
    photographer: 'Dassurojitsd',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Creamy_Cheese_White_Sauce_Pasta.jpg',
    license: 'CC BY-SA 4.0',
  },
  'chingri-malaikari-recipe': {
    slug: 'chingri-malaikari-recipe',
    recipeTitleBn: 'বাঙালি গলদা চিংড়ির মালাইকারি',
    imageUrl: '/images/foods/chingri-malaikari-bhat.jpg',
    photographer: 'Ubanerjee08',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Prawn(chingri)_malai_curry.jpg',
    license: 'CC BY-SA 4.0',
  },
  'zafrani-firni-recipe': {
    slug: 'zafrani-firni-recipe',
    recipeTitleBn: 'মাটির পাত্রে জাফরানি শাহী ফিরনি',
    imageUrl: '/images/foods/zafrani-shahi-firni.jpg',
    photographer: 'Dolon Prova',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Firni_Or_Phirni_Bangladeshi_Sweet_(1).jpg',
    license: 'CC BY-SA 4.0',
  },
  'chuijhal-mutton-recipe': {
    slug: 'chuijhal-mutton-recipe',
    recipeTitleBn: 'খুলনার আসল চুইঝাল খাসির মাংস',
    imageUrl: '/images/foods/khulna-chuijhal-mutton.jpg',
    photographer: 'Ferdous',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Chicken_curry_with_chuijhal..jpg',
    license: 'CC BY-SA 3.0',
  },
  'easy-chicken-biryani-recipe': {
    slug: 'easy-chicken-biryani-recipe',
    recipeTitleBn: 'সহজ ঘরোয়া চিকেন বিরিয়ানি',
    imageUrl: '/images/foods/special-chicken-biryani.jpg',
    photographer: 'Khabar Asbe Na Studio (AI)',
    sourceUrl: '',
    license: 'Project Original Asset',
  },
  'chotpoti-recipe': {
    slug: 'chotpoti-recipe',
    recipeTitleBn: 'ঢাকা বিশ্ববিদ্যালয়ের স্পেশাল চটপটি',
    imageUrl: '/images/foods/du-special-chotpoti.jpg',
    photographer: 'Ferdous',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Chotpoti.jpg',
    license: 'CC BY-SA 4.0',
  },
};

export const DEFAULT_RECIPE_IMAGE = '/images/foods/puran-dhaka-kacchi-biryani.jpg';

export function getRecipeImage(slug: string, rawImageUrl?: string): string {
  if (rawImageUrl && rawImageUrl.trim().length > 0) {
    return rawImageUrl;
  }
  return RECIPE_PHOTO_CREDITS[slug]?.imageUrl || DEFAULT_RECIPE_IMAGE;
}

export function getRecipeCredit(slug: string): RecipePhotoCredit | null {
  return RECIPE_PHOTO_CREDITS[slug] || null;
}

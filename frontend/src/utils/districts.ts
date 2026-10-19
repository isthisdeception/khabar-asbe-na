export interface District {
  nameBn: string;
  nameEn: string;
  division: string;
}

export const BANGLADESH_DIVISIONS = [
  'ঢাকা',
  'চট্টগ্রাম',
  'রাজশাহী',
  'খুলনা',
  'বরিশাল',
  'সিলেট',
  'রংপুর',
  'ময়মনসিংহ',
] as const;

export const BANGLADESH_DISTRICTS: District[] = [
  // ঢাকা বিভাগ (১৩টি)
  { nameBn: 'ঢাকা', nameEn: 'Dhaka', division: 'ঢাকা' },
  { nameBn: 'গাজীপুর', nameEn: 'Gazipur', division: 'ঢাকা' },
  { nameBn: 'নারায়ণগঞ্জ', nameEn: 'Narayanganj', division: 'ঢাকা' },
  { nameBn: 'মানিকগঞ্জ', nameEn: 'Manikganj', division: 'ঢাকা' },
  { nameBn: 'মুন্সীগঞ্জ', nameEn: 'Munshiganj', division: 'ঢাকা' },
  { nameBn: 'নরসিংদী', nameEn: 'Narsingdi', division: 'ঢাকা' },
  { nameBn: 'টাঙ্গাইল', nameEn: 'Tangail', division: 'ঢাকা' },
  { nameBn: 'কিশোরগঞ্জ', nameEn: 'Kishoreganj', division: 'ঢাকা' },
  { nameBn: 'ফরিদপুর', nameEn: 'Faridpur', division: 'ঢাকা' },
  { nameBn: 'গোপালগঞ্জ', nameEn: 'Gopalganj', division: 'ঢাকা' },
  { nameBn: 'মাদারীপুর', nameEn: 'Madaripur', division: 'ঢাকা' },
  { nameBn: 'রাজবাড়ী', nameEn: 'Rajbari', division: 'ঢাকা' },
  { nameBn: 'শরীয়তপুর', nameEn: 'Shariatpur', division: 'ঢাকা' },

  // চট্টগ্রাম বিভাগ (১১টি)
  { nameBn: 'চট্টগ্রাম', nameEn: 'Chattogram', division: 'চট্টগ্রাম' },
  { nameBn: 'কক্সবাজার', nameEn: "Cox's Bazar", division: 'চট্টগ্রাম' },
  { nameBn: 'কুমিল্লা', nameEn: 'Cumilla', division: 'চট্টগ্রাম' },
  { nameBn: 'ফেনী', nameEn: 'Feni', division: 'চট্টগ্রাম' },
  { nameBn: 'ব্রাহ্মণবাড়িয়া', nameEn: 'Brahmanbaria', division: 'চট্টগ্রাম' },
  { nameBn: 'নোয়াখালী', nameEn: 'Noakhali', division: 'চট্টগ্রাম' },
  { nameBn: 'লক্ষ্মীপুর', nameEn: 'Lakshmipur', division: 'চট্টগ্রাম' },
  { nameBn: 'চাঁদপুর', nameEn: 'Chandpur', division: 'চট্টগ্রাম' },
  { nameBn: 'রাঙ্গামাটি', nameEn: 'Rangamati', division: 'চট্টগ্রাম' },
  { nameBn: 'খাগড়াছড়ি', nameEn: 'Khagrachhari', division: 'চট্টগ্রাম' },
  { nameBn: 'বান্দরবান', nameEn: 'Bandarban', division: 'চট্টগ্রাম' },

  // রাজশাহী বিভাগ (৮টি)
  { nameBn: 'রাজশাহী', nameEn: 'Rajshahi', division: 'রাজশাহী' },
  { nameBn: 'বগুড়া', nameEn: 'Bogura', division: 'রাজশাহী' },
  { nameBn: 'পাবনা', nameEn: 'Pabna', division: 'রাজশাহী' },
  { nameBn: 'সিরাজগঞ্জ', nameEn: 'Sirajganj', division: 'রাজশাহী' },
  { nameBn: 'নওগাঁ', nameEn: 'Naogaon', division: 'রাজশাহী' },
  { nameBn: 'নাটোর', nameEn: 'Natore', division: 'রাজশাহী' },
  { nameBn: 'চাঁপাইনবাবগঞ্জ', nameEn: 'Chapai Nawabganj', division: 'রাজশাহী' },
  { nameBn: 'জয়পুরহাট', nameEn: 'Joypurhat', division: 'রাজশাহী' },

  // খুলনা বিভাগ (১০টি)
  { nameBn: 'খুলনা', nameEn: 'Khulna', division: 'খুলনা' },
  { nameBn: 'যশোর', nameEn: 'Jashore', division: 'খুলনা' },
  { nameBn: 'বাগেরহাট', nameEn: 'Bagerhat', division: 'খুলনা' },
  { nameBn: 'সাতক্ষীরা', nameEn: 'Satkhira', division: 'খুলনা' },
  { nameBn: 'ঝিনাইদহ', nameEn: 'Jhenaidah', division: 'খুলনা' },
  { nameBn: 'কুষ্টিয়া', nameEn: 'Kushtia', division: 'খুলনা' },
  { nameBn: 'মাগুরা', nameEn: 'Magura', division: 'খুলনা' },
  { nameBn: 'মেহেরপুর', nameEn: 'Meherpur', division: 'খুলনা' },
  { nameBn: 'নড়াইল', nameEn: 'Narail', division: 'খুলনা' },
  { nameBn: 'চুয়াডাঙ্গা', nameEn: 'Chuadanga', division: 'খুলনা' },

  // বরিশাল বিভাগ (৬টি)
  { nameBn: 'বরিশাল', nameEn: 'Barishal', division: 'বরিশাল' },
  { nameBn: 'পটুয়াখালী', nameEn: 'Patuakhali', division: 'বরিশাল' },
  { nameBn: 'ভোলা', nameEn: 'Bhola', division: 'বরিশাল' },
  { nameBn: 'পিরোজপুর', nameEn: 'Pirojpur', division: 'বরিশাল' },
  { nameBn: 'বরগুনা', nameEn: 'Barguna', division: 'বরিশাল' },
  { nameBn: 'ঝালকাঠি', nameEn: 'Jhalokati', division: 'বরিশাল' },

  // সিলেট বিভাগ (৪টি)
  { nameBn: 'সিলেট', nameEn: 'Sylhet', division: 'সিলেট' },
  { nameBn: 'মৌলভীবাজার', nameEn: 'Moulvibazar', division: 'সিলেট' },
  { nameBn: 'হবিগঞ্জ', nameEn: 'Habiganj', division: 'সিলেট' },
  { nameBn: 'সুনামগঞ্জ', nameEn: 'Sunamganj', division: 'সিলেট' },

  // রংপুর বিভাগ (৮টি)
  { nameBn: 'রংপুর', nameEn: 'Rangpur', division: 'রংপুর' },
  { nameBn: 'দিনাজপুর', nameEn: 'Dinajpur', division: 'রংপুর' },
  { nameBn: 'কুড়িগ্রাম', nameEn: 'Kurigram', division: 'রংপুর' },
  { nameBn: 'গাইবান্ধা', nameEn: 'Gaibandha', division: 'রংপুর' },
  { nameBn: 'নীলফামারী', nameEn: 'Nilphamari', division: 'রংপুর' },
  { nameBn: 'পঞ্চগড়', nameEn: 'Panchagarh', division: 'রংপুর' },
  { nameBn: 'ঠাকুরগাঁও', nameEn: 'Thakurgaon', division: 'রংপুর' },
  { nameBn: 'লালমনিরহাট', nameEn: 'Lalmonirhat', division: 'রংপুর' },

  // ময়মনসিংহ বিভাগ (৪টি)
  { nameBn: 'ময়মনসিংহ', nameEn: 'Mymensingh', division: 'ময়মনসিংহ' },
  { nameBn: 'জামালপুর', nameEn: 'Jamalpur', division: 'ময়মনসিংহ' },
  { nameBn: 'নেত্রকোণা', nameEn: 'Netrokona', division: 'ময়মনসিংহ' },
  { nameBn: 'শেরপুর', nameEn: 'Sherpur', division: 'ময়মনসিংহ' },
];

export const DISTRICT_NAMES_BN = BANGLADESH_DISTRICTS.map((d) => d.nameBn);

export function getDistrictsByDivision(): Record<string, District[]> {
  const grouped: Record<string, District[]> = {};
  BANGLADESH_DIVISIONS.forEach((div) => {
    grouped[div] = BANGLADESH_DISTRICTS.filter((d) => d.division === div);
  });
  return grouped;
}

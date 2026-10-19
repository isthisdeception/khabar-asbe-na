import React, { useState } from 'react';
import {
  ChevronDown,
  HelpCircle,
  Utensils,
  CreditCard,
  UserCheck,
  Shield,
  BookOpen,
  BarChart3
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

const FAQ_DATA: FaqItem[] = [
  // ডেলিভারি ও খাবার
  {
    id: 'food-real',
    category: 'খাবার ও ডেলিভারি',
    question: 'খাবার কি আসলেই আমার বাসায় ডেলিভারি করা হবে?',
    answer: 'না! ‘খাবার আসে না’ সম্পূর্ণ একটি কাল্পনিক এবং বিনোদনমূলক ফুড-ডেলিভারি সিমুলেটর ওয়েবসাইট। এখানে কোনো বাস্তব খাবার রান্না, রেস্তোরাঁ থেকে সংগ্রহ বা হোম ডেলিভারি করা হয় না। অর্ডার সাবমিট করলে স্ক্রিনে কেবল একটি কৌতুকপূর্ণ রাইডার ট্র্যাকিং অ্যানিমেশন প্রদর্শিত হয়।',
  },
  {
    id: 'rider-tracking',
    category: 'খাবার ও ডেলিভারি',
    question: 'ট্র্যাকিং স্ক্রিনে যে রাইডার দেখাচ্ছে, তিনি কি সত্যিকারের মানুষ?',
    answer: 'না, রাইডার ও ম্যাপের পুরো দৃশ্যটি একটি অ্যানিমেটেড ডিজিটাল আর্ট। রাইডারের নাম, ছবি, ডায়ালগ (যেমন “ভাইয়া মোড়েই আছি, আর দুইটা মিনিট”) এবং ট্র্যাকিং ইভেন্টগুলো ঢাকার বাস্তব জীবন থেকে অনুপ্রাণিত নিছক রম্যরস।',
  },
  {
    id: 'rider-call',
    category: 'খাবার ও ডেলিভারি',
    question: 'রাইডার কল কি আমার আসল ফোনে রিং করবে?',
    answer: 'কখনোই না! রাইডার কল ফিচারটি ব্রাউজারের ভেতর একটি সিমুলেটেড অডিও-ভিজ্যুয়াল মডাল মাত্র। আপনার ফোনে কোনো বাস্তব কল, এসএমএস বা হোয়াটসঅ্যাপ বার্তা যাবে না। আপনি চাইলে স্ক্রিনে ‘কল বন্ধ’ বা ‘শব্দ বন্ধ’ বাটনে চাপ দিয়ে যেকোনো সময় এটি বন্ধ করতে পারেন।',
  },

  // অর্থ ও পেমেন্ট
  {
    id: 'payment-charge',
    category: 'অর্থ ও পেমেন্ট',
    question: 'আমার ব্যাংক অ্যাকাউন্ট, বিকাশ বা নগদ থেকে কি কোনো টাকা কাটা হবে?',
    answer: 'একদমই না! আমাদের সাইটে কোনো পেমেন্ট গেটওয়ে, ব্যাংক কার্ড নম্বর বা মোবাইল ব্যাংকিং পিন চাওয়ার ব্যবস্থা নেই। খাবারের জন্য প্রদর্শিত সব মূল্য সম্পূর্ণ কাল্পনিক এবং পুরো সিমুলেশন প্রক্রিয়াটি বিনামূল্যে উপভোগ করা যায়।',
  },
  {
    id: 'fake-checkout',
    category: 'অর্থ ও পেমেন্ট',
    question: 'চেকআউটে তাহলে ‘অর্ডার নিশ্চিত করুন’ বাটন কেন দেওয়া আছে?',
    answer: 'আসল ফুড ডেলিভারি অ্যাপের মতো রিয়েলিস্টিক ইউজার এক্সপেরিয়েন্স তৈরি করার জন্য চেকআউট ফ্লো রাখা হয়েছে। এটি পূরণ করে অর্ডার জমা দিলে কোনো আর্থিক লেনদেন ছাড়াই আপনাকে সরাসরি ট্র্যাকিং অভিজ্ঞতায় নিয়ে যাওয়া হয়।',
  },

  // অ্যাকাউন্ট ও লগইন
  {
    id: 'login-required',
    category: 'অ্যাকাউন্ট ও লগইন',
    question: 'সাইট ব্যবহারের জন্য কোনো অ্যাকাউন্ট বা লগইন করতে হবে?',
    answer: 'না! আমরা কোনো প্রকার ইউজার রেজিস্ট্রেশন, লগইন বা পাসওয়ার্ড ব্যবস্থাপনা রাখি না। কোনো অ্যাকাউন্ট তৈরি ছাড়াই তাৎক্ষণিকভাবে মেনু ব্রাউজ, কাস্টমাইজেশন, কার্টে খাবার যোগ এবং সিমুলেশন সম্পন্ন করা যায়।',
  },
  {
    id: 'cart-persistence',
    category: 'অ্যাকাউন্ট ও লগইন',
    question: 'লগইন না থাকলে পেজ রিলোড দিলে আমার কার্টের খাবার কি মুছে যাবে?',
    answer: 'মুছবে না। আপনার ব্রাউজারের স্থানীয় স্টোরেজে (localStorage) সুরক্ষিতভাবে কার্টের খাবার ও সাম্প্রতিক অর্ডারের সারসংক্ষেপ সংরক্ষিত থাকে, যাতে পেজ রিলোড দিলেও আপনার নির্বাচন হারিয়ে না যায়।',
  },

  // ব্যক্তিগত তথ্য ও নিরাপত্তা
  {
    id: 'why-phone-name',
    category: 'ব্যক্তিগত তথ্য ও নিরাপত্তা',
    question: 'চেকআউটে নাম, ফোন নম্বর ও এলাকা কেন চাওয়া হয়?',
    answer: 'এটি অর্ডারের বাস্তবসম্মত অনুভূতির জন্য এবং ব্যাকএন্ডে একটি একক অর্ডার রেকর্ড সংরক্ষণ করার জন্য নেওয়া হয়। অর্ডারের পূর্বে আপনার সক্রিয় সম্মতি নেওয়া বাধ্যতামূলক। সংগৃহীত তথ্য কেবল সার্ভার-সাইডে সুরক্ষিত থাকে এবং কখনোই কোনো স্প্যাম কল বা বিজ্ঞাপনের জন্য ব্যবহৃত হয় না।',
  },
  {
    id: 'privacy-leak',
    category: 'ব্যক্তিগত তথ্য ও নিরাপত্তা',
    question: 'আমার ফোন নম্বর বা নাম কি ইন্টারনেটে অন্য কেউ দেখতে পাবে?',
    answer: 'কখনোই না! আমাদের পাবলিক এপিআই, ব্রাউজার কনসোল, ইউআরএল বা পাবলিক পরিসংখ্যানের কোথাও কোনো ব্যবহারকারীর ব্যক্তিগত তথ্য প্রকাশ করা হয় না। শুধুমাত্র অনুমোদিত সাইট অ্যাডমিন ভিউ ছাড়া এটি পুরোপুরি অপ্রকাশিত থাকে।',
  },
  {
    id: 'delete-my-data',
    category: 'ব্যক্তিগত তথ্য ও নিরাপত্তা',
    question: 'আমার প্রদত্ত তথ্য কি মুছে ফেলার ব্যবস্থা আছে?',
    answer: 'হ্যাঁ। একটি নির্দিষ্ট সময় পর ট্র্যাকিং রেকর্ড স্বয়ংক্রিয়ভাবে মুছে ফেলা হয়। এছাড়া আমাদের যোগাযোগ ঠিকানায় আপনার নম্বর উল্লেখ করে বার্তা পাঠালে আমাদের ডেটাবেজ থেকে তাৎক্ষণিকভাবে তা চিরতরে মুছে দেওয়া হবে।',
  },

  // রেসিপি ও কুইজ
  {
    id: 'recipes-genuine',
    category: 'রেসিপি ও কুইজ',
    question: 'সাইটের রেসিপিগুলো কি আসলেই রান্না করা যাবে?',
    answer: 'হ্যাঁ! আমাদের রেসিপি সেকশনের ২০টি ঐতিহ্যবাহী বাংলাদেশি ও উৎসবের রেসিপি ১০০% বাস্তব ও রান্নার উপযোগী। প্রতিটি রেসিপিতে প্রয়োজনীয় উপকরণ ও ধাপভিত্তিক রান্নার পদ্ধতি সুন্দর বাংলায় দেওয়া আছে। আপনি পরিবারের সদস্য সংখ্যা অনুযায়ী উপকরণের পরিমাণও স্বয়ংক্রিয়ভাবে বাড়িয়ে বা কমিয়ে নিতে পারেন।',
  },
  {
    id: 'anything-quiz-work',
    category: 'রেসিপি ও কুইজ',
    question: '“কি খাব বুঝতে পারছি না” কুইজটি কীভাবে খাবার সুপারিশ করে?',
    answer: 'এটি কৃত্রিম বুদ্ধিমত্তা বা জটিল ট্র্যাকিং ছাড়া একটি পরিষ্কার রুল-ভিত্তিক অ্যালগরিদম। আপনার ক্ষুধা, ঝালের মাত্রা, আমিষ/নিরামিষ পছন্দ এবং মেজাজের উত্তরের ওপর ভিত্তি করে আমাদের ডেটাবেজের উপযুক্ত খাবারটি আপনার সামনে তুলে ধরে। পছন্দ না হলে সর্বোচ্চ ৩ বার নতুন খাবারের পরামর্শ দেখা যায়।',
  },

  // অ্যানালিটিক্স ও শেয়ার
  {
    id: 'public-analytics',
    category: 'পাবলিক অ্যানালিটিক্স ও ফিচার',
    question: 'হোমপেজে যে ‘আজকের খাদ্যপ্রেমীদের ইচ্ছা’ সংখ্যাটি দেখাচ্ছে, তা কী?',
    answer: 'এটি সাইটে হওয়া সফল কাল্পনিক অর্ডারের একটি সামগ্রিক ও সর্বজনীন সংখ্যা (Aggregate count)। এতে কোনো ব্যক্তির নাম, ফোন নম্বর বা এলাকা থাকে না; শুধুমাত্র সর্বমোট কটি কাল্পনিক অর্ডার হয়েছে তা প্রদর্শন করে।',
  },
  {
    id: 'share-tray-safety',
    category: 'পাবলিক অ্যানালিটিক্স ও ফিচার',
    question: 'বন্ধুদের সঙ্গে ট্রে শেয়ার করার লিংকে কি আমার কোনো ব্যক্তিগত তথ্য থাকে?',
    answer: 'একদমই না! ট্রে শেয়ারের লিংকে শুধুমাত্র আপনি কার্টে কোন কোন খাবার ও অপশন যোগ করেছেন তার আইডি থাকে। আপনার নাম, ফোন নম্বর বা ব্যক্তিগত কোনো তথ্য এই লিংকে সংযুক্ত থাকে না। লিংকটি যে কেউ খুললে তার ব্রাউজারে সেই খাবারগুলো কার্টে যুক্ত হয়ে যাবে।',
  },
];

const CATEGORIES = [
  { name: 'সব প্রশ্ন', icon: HelpCircle },
  { name: 'খাবার ও ডেলিভারি', icon: Utensils },
  { name: 'অর্থ ও পেমেন্ট', icon: CreditCard },
  { name: 'অ্যাকাউন্ট ও লগইন', icon: UserCheck },
  { name: 'ব্যক্তিগত তথ্য ও নিরাপত্তা', icon: Shield },
  { name: 'রেসিপি ও কুইজ', icon: BookOpen },
  { name: 'পাবলিক অ্যানালিটিক্স ও ফিচার', icon: BarChart3 },
];

export const FaqPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState('সব প্রশ্ন');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    'food-real': true,
    'payment-charge': true,
  });

  const toggleAccordion = (id: string) => {
    setOpenIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const filteredFaqs = selectedCategory === 'সব প্রশ্ন'
    ? FAQ_DATA
    : FAQ_DATA.filter((item) => item.category === selectedCategory);

  return (
    <div className="space-y-8 max-w-4xl mx-auto px-4 sm:px-6">
      {/* Header */}
      <div className="space-y-3">
        <Badge variant="secondary">প্রশ্ন ও উত্তর</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text">
          সাধারণ জিজ্ঞাসা (FAQ)
        </h1>
        <p className="text-base text-main-text/75 leading-relaxed max-w-2xl">
          ‘খাবার আসে না’ সম্পর্কে আপনার মনে থাকা সব প্রশ্নের সৎ, স্বচ্ছ ও বিস্তারিত উত্তর।
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isActive = selectedCategory === cat.name;
          return (
            <button
              key={cat.name}
              onClick={() => setSelectedCategory(cat.name)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-brand-primary text-white shadow-xs'
                  : 'bg-card-surface border border-border-muted text-main-text/70 hover:text-main-text hover:bg-page-bg'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>

      {/* FAQ Accordion List */}
      <div className="space-y-3">
        {filteredFaqs.map((faq) => {
          const isOpen = !!openIds[faq.id];
          return (
            <Card
              key={faq.id}
              className="overflow-hidden border border-border-muted transition-colors hover:border-brand-primary/40"
            >
              <button
                type="button"
                onClick={() => toggleAccordion(faq.id)}
                className="w-full p-5 text-left flex items-center justify-between gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
              >
                <div className="space-y-1 pr-2">
                  <span className="text-[11px] font-semibold text-brand-primary uppercase tracking-wider block">
                    {faq.category}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-main-text leading-snug">
                    {faq.question}
                  </h3>
                </div>
                <div
                  className={`w-8 h-8 rounded-full bg-page-bg border border-border-muted flex items-center justify-center shrink-0 text-main-text/70 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 bg-brand-primary/10 text-brand-primary' : ''
                  }`}
                >
                  <ChevronDown className="w-4 h-4" />
                </div>
              </button>

              {isOpen && (
                <div className="px-5 pb-5 pt-1 text-sm sm:text-base text-main-text/80 leading-relaxed border-t border-border-muted/50 bg-page-bg/30">
                  {faq.answer}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
};

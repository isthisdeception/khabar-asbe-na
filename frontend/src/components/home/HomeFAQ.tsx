import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { Badge } from '../ui/Badge';

interface FAQItem {
  question: string;
  answer: string;
}

const FAQS: FAQItem[] = [
  {
    question: 'খাবার কি আসলেই আমার দেওয়া ঠিকানায় আসবে?',
    answer:
      'না! "খাবার আসবে না" সম্পূর্ণ একটি হাস্যকৌতুকপূর্ণ ও বিনোদনমূলক ফুড সিমুলেটর প্রজেক্ট। এখানে কোনো আসল রেস্তোরাঁ, রান্নাঘর বা ডেলিভারি রাইডার নেই। আপনার অর্ডার করা খাবার কখনোই আপনার বাসায় পৌঁছাবে না!',
  },
  {
    question: 'অর্ডারের জন্য কোনো টাকা, বিকাশ বা কার্ডের তথ্য দিতে হবে?',
    answer:
      'একদমই না! এখানে কোনো পেমেন্ট গেটওয়ে নেই এবং কোনো টাকা কাটা হয় না। প্রদর্শিত কোনো কিছুর জন্যই টাকা দিতে হয় না, পুরো সিমুলেশন সম্পূর্ণ ফ্রি। আমরা কখনোই আপনার ব্যাংক বা আর্থিক তথ্য চাইব না।',
  },
  {
    question: 'আমার দেওয়া নাম ও ফোন নম্বর কি সুরক্ষিত?',
    answer:
      'হ্যাঁ, আপনার গোপনীয়তা আমাদের সর্বোচ্চ অগ্রাধিকার। প্রদত্ত নাম ও ফোন নম্বর শুধুমাত্র এই সিমুলেশনের অর্ডার কোড তৈরি ও ট্র্যাকিংয়ের জন্য সংরক্ষিত হয়। আমাদের পাবলিক API বা স্ট্যাটাসে কখনোই আপনার নাম বা ফোন নম্বর প্রকাশ করা হয় না।',
  },
  {
    question: 'এখানে প্রদর্শিত রেসিপিগুলো কি বাস্তব?',
    answer:
      'হ্যাঁ! খাবার যেহেতু বাস্তবে আসবে না, তাই ভোজনরসিক বন্ধুদের জন্য আমাদের রেসিপি সেকশনে রয়েছে আসল ও ঘরে রান্নার উপযোগী খাঁটি বাঙালি রেসিপির সংগ্রহ। যাতে আপনি নিজেই মজার খাবারটি বানিয়ে ফেলতে পারেন।',
  },
  {
    question: '“কি খাব বুঝতে পারছি না” ফিচারটি কীভাবে কাজ করে?',
    answer:
      'এটি একটি ৫-প্রশ্নের মজাদার উইজার্ড। আপনার খিদে, ঝালের পছন্দ, নিরামিষ/আমিষ এবং মেজাজ বুঝে এটি আমাদের মেনু থেকে আপনাকে মানানসই একটি খাবারের পরামর্শ দেয়। কোনো জটিল AI নেই, সম্পূর্ণ দেশি বুদ্ধিমত্তা!',
  },
  {
    question: 'রাইডার ট্র্যাকিংয়ে কী দেখতে পাব?',
    answer:
      'অর্ডার করার পর আপনি পাবেন একটি লাইভ ট্র্যাকিং পেজ। সেখানে রাইডার বিজয়নগরের জ্যামে আটকে যাওয়া, চা বিরতি নেওয়া, কিংবা গলি ভুলে যাওয়া সংক্রান্ত মজার মজার অজুহাত ও নাটকের লাইভ আপডেট দেখতে পাবেন!',
  },
];

export const HomeFAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section className="space-y-6 max-w-4xl mx-auto">
      <div className="text-center space-y-2">
        <Badge variant="primary" size="md">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>সাধারণ প্রশ্নোত্তর</span>
        </Badge>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-main-text">
          সবকিছু জানতে FAQ পড়ুন
        </h2>
        <p className="text-sm sm:text-base text-main-text/75">
          সিমুলেটর সম্পর্কে পরিদর্শকদের সাধারণ কিছু প্রশ্নের উত্তর
        </p>
      </div>

      <div className="space-y-3 pt-2">
        {FAQS.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="rounded-2xl border border-border-muted bg-card-surface overflow-hidden shadow-warm-xs transition-all duration-150"
            >
              <button
                type="button"
                onClick={() => toggle(idx)}
                className="w-full flex items-center justify-between p-4 sm:p-5 text-left font-bold text-main-text hover:text-brand-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
                aria-expanded={isOpen}
              >
                <span className="text-base sm:text-lg pr-4 font-bold">{faq.question}</span>
                <ChevronDown
                  className={`w-5 h-5 text-main-text/50 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-brand-primary' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="px-5 sm:px-6 pb-5 text-sm sm:text-base text-main-text/85 leading-relaxed border-t border-border-muted/50 pt-3.5 bg-page-bg/40">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

import React from 'react';
import { Award, Megaphone, HeartHandshake, ShieldCheck, Mail, Sparkles } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export const SponsorPage: React.FC = () => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto px-4 sm:px-6">
      {/* Header */}
      <div className="space-y-3">
        <Badge variant="accent">অংশীদারিত্ব ও সহযোগিতা</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text">
          স্পন্সরশিপ ও পার্টনারশিপ
        </h1>
        <p className="text-base text-main-text/75 leading-relaxed max-w-2xl">
          আপনার রেস্তোরাঁ, সিগনেচার ডিশ বা ভালোবাসার ব্র্যান্ডকে ‘খাবার আসবে না’ কাল্পনিক প্ল্যাটফর্মে তুলে ধরার কৌতুকপূর্ণ সুযোগ।
        </p>
      </div>

      <Card className="p-6 md:p-10 space-y-8 text-base text-main-text/85 leading-relaxed">
        {/* Intro */}
        <div className="space-y-3">
          <h2 className="text-2xl font-bold text-main-text flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-brand-primary" />
            <span>কেন স্পন্সর করবেন?</span>
          </h2>
          <p className="text-base sm:text-lg leading-relaxed">
            হাজারো খাদ্যপ্রেমী মানুষ প্রতিদিন আমাদের কাল্পনিক ফুড সিমুলেটরে নির্মল বিনোদনের জন্য আসেন। আপনার প্রিয় রেস্তোরাঁ বা বিখ্যাত কোনো বাঙালি পদকে আমাদের ক্যাটালগে একটি বিশেষ স্পনসরড কাল্পনিক ডিশ বা রাইডারের ডায়ালগে কৌতুক হিসেবে যুক্ত করার সুযোগ রয়েছে।
          </p>
        </div>

        {/* Informational Opportunities */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-5 sm:p-6 rounded-2xl bg-page-bg border border-border-muted space-y-3">
            <div className="w-12 h-12 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-main-text text-lg">ফিচারড ডিশ স্পন্সর</h3>
            <p className="text-sm sm:text-base text-main-text-muted leading-relaxed">
              হোমপেজের ‘আজকের ডিল’ অথবা ‘জনপ্রিয়’ সেকশনে আপনার বিশেষ পদের নাম, ছবি ও কাল্পনিক ব্যাজ প্রদর্শন।
            </p>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-page-bg border border-border-muted space-y-3">
            <div className="w-12 h-12 rounded-xl bg-brand-secondary/10 flex items-center justify-center text-brand-secondary">
              <Megaphone className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-main-text text-lg">রাইডার ডায়ালগ স্পন্সর</h3>
            <p className="text-sm sm:text-base text-main-text-muted leading-relaxed">
              রাইডার ট্র্যাকিং ইভেন্টে আপনার রেস্তোরাঁর অবস্থান উল্লেখ করে মজার কৌতুকপূর্ণ সংলাপ সংযোজন।
            </p>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-page-bg border border-border-muted space-y-3">
            <div className="w-12 h-12 rounded-xl bg-brand-accent/20 flex items-center justify-center text-[#8C6D1F]">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-main-text text-lg">কমিউনিটি পার্টনার</h3>
            <p className="text-sm sm:text-base text-main-text-muted leading-relaxed">
              ফুটারের পার্টনার সেকশন ও আমাদের ফুড ব্লগে খাঁটি ঢাকাই খাদ্য সংস্কৃতির গল্পে ফিচার।
            </p>
          </div>
        </div>

        {/* Disclaimer about No Ad Dashboard / No Payment Gateway */}
        <div className="p-4 sm:p-5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-sm sm:text-base text-amber-950/90 flex items-start gap-3.5 font-medium leading-relaxed">
          <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>স্বচ্ছতা বিজ্ঞপ্তি:</strong> এটি একটি তথ্যভিত্তিক পেজ। এখানে কোনো স্বয়ংক্রিয় বিজ্ঞাপন নেটওয়ার্ক, সেলফ-সার্ভ ড্যাশবোর্ড বা অনলাইন পেমেন্ট নেওয়ার ব্যবস্থা নেই। যে কোনো স্পন্সরশিপ বা কৌতুকপূর্ণ পার্টনারশিপ আলোচনা সরাসরি যোগাযোগের মাধ্যমে সম্পন্ন করা হয়।
          </div>
        </div>

        {/* CTA */}
        <div className="pt-4 border-t border-border-muted flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm sm:text-base text-main-text-muted font-medium">
            আপনার রেস্তোরাঁ বা ধারণার সাথে আমাদের যুক্ত করতে চান?
          </p>
          <Link to="/contact">
            <Button variant="primary" size="md" className="gap-2">
              <Mail className="w-4 h-4" />
              <span>যোগাযোগ পাতায় যান</span>
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
};

import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  EyeOff,
  Trash2,
  CheckCircle,
  XCircle,
  FileText,
  Mail
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto px-4 sm:px-6">
      {/* Header */}
      <div className="space-y-3">
        <Badge variant="primary">গোপনীয়তা ও ডেটা সুরক্ষা</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text">
          গোপনীয়তা নীতি (Privacy Policy)
        </h1>
        <p className="text-base text-main-text/75 leading-relaxed">
          সর্বশেষ হালনাগাদ: ১৯ অক্টোবর, ২০২৬ | আপনার তথ্যের সুরক্ষা ও স্বচ্ছতা আমাদের মূল দায়িত্ব।
        </p>
      </div>

      <Card className="p-6 md:p-10 space-y-8 text-base text-main-text/85 leading-relaxed">
        {/* Intro */}
        <div className="space-y-3">
          <p className="text-base sm:text-lg leading-relaxed">
            <strong>‘খাবার আসবে না’</strong> একটি বিনোদনমূলক কাল্পনিক ফুড-ডেলিভারি সিমুলেটর। আমরা অযাচিত বা অযৌক্তিক কোনো ডেটা সংগ্রহে বিশ্বাসী নই। আমাদের এই নীতিমালায় সুস্পষ্টভাবে উল্লেখ করা হয়েছে আমরা কোন তথ্য সংগ্রহ করি, কেন করি, তা কোথায় সংরক্ষিত থাকে এবং কীভাবে আপনি তা মুছে ফেলতে পারেন।
          </p>
        </div>

        {/* What We Collect vs Do Not Collect */}
        <div className="space-y-4 pt-2">
          <h2 className="text-xl font-bold text-main-text flex items-center gap-2">
            <FileText className="w-5 h-5 text-brand-primary" />
            <span>১. সংগৃহীত তথ্য বনাম যা আমরা কখনোই সংগ্রহ করি না</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Collected */}
            <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-3">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>চেকআউটে শুধুমাত্র সংগৃহীত ফিল্ডসমূহ:</span>
              </div>
              <ul className="text-sm sm:text-base text-emerald-950/90 space-y-2 list-disc list-inside">
                <li><strong>নাম:</strong> অর্ডারে সম্বোধনের জন্য।</li>
                <li><strong>মোবাইল নম্বর:</strong> বাংলাদেশি ফরম্যাট (০১XXXXXXXXX) যাচাইয়ের জন্য।</li>
                <li><strong>জেলা:</strong> বাংলাদেশের ৬৪ জেলার ড্রপডাউন নির্বাচন।</li>
                <li><strong>এলাকা/থানা/উপজেলা:</strong> স্থানীয় কাল্পনিক অভিজ্ঞতার জন্য।</li>
                <li><strong>ব্যবহারকারীর সক্রিয় সম্মতি:</strong> আনচেকড চেকবক্সে টিক দেওয়ার মাধ্যমে।</li>
              </ul>
            </div>

            {/* NOT Collected */}
            <div className="p-5 rounded-2xl bg-red-500/10 border border-red-500/20 space-y-3">
              <div className="flex items-center gap-2 text-red-900 font-bold text-base">
                <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>যা আমরা কখনোই সংগ্রহ করি না:</span>
              </div>
              <ul className="text-sm sm:text-base text-red-950/90 space-y-2 list-disc list-inside">
                <li>কোনো ক্রেডিট বা ডেবিট কার্ডের তথ্য বা CVV নম্বর।</li>
                <li>বিকাশ, নগদ বা রকেটের কোনো অ্যাকাউন্ট নম্বর বা গোপন পিন।</li>
                <li>আপনার রিয়েল-টাইম জিপিএস লোকেশন বা সুনির্দিষ্ট বাড়ির ঠিকানা।</li>
                <li>কোনো ইমেইল বা পাসওয়ার্ড (কারণ কোনো অ্যাকাউন্ট নেই)।</li>
                <li>বিজ্ঞাপনী ট্র্যাকিং কুকিজ বা থার্ড-পার্টি ট্র্যাকার।</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Purpose */}
        <div className="space-y-3 pt-4 border-t border-border-muted">
          <h2 className="text-xl font-bold text-main-text flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-brand-primary" />
            <span>২. তথ্য সংগ্রহের উদ্দেশ্য ও ব্যবহার</span>
          </h2>
          <p>
            সংগৃহীত তথ্য কেবলমাত্র নিম্নলিখিত সুস্পষ্ট উদ্দেশ্যে ব্যবহৃত হয়:
          </p>
          <ul className="space-y-2 text-base list-disc list-inside text-main-text/85 pl-2">
            <li>সিমুলেটেড রাইডার ট্র্যাকিং স্ক্রিনে আপনার অর্ডারটির একটি বাস্তবসম্মত অগ্রগতি ফুটিয়ে তুলতে।</li>
            <li>সার্ভারে একটি কাল্পনিক অর্ডার রেকর্ড তৈরি করে অনন্য ট্র্যাকিং কোড জেনারেট করতে।</li>
            <li>হোমপেজে শুধুমাত্র সামগ্রিক সর্বমোট সংখ্যা (Aggregate Counts) প্রদর্শন করতে (যেমন: “আজকের মোট কাল্পনিক অর্ডার”); এতে কোনো ব্যক্তিগত তথ্য থাকে না।</li>
          </ul>
          <p className="text-sm text-main-text-muted italic pt-1 font-medium">
            * আমরা আপনার মোবাইল নম্বরে কখনোই কোনো বাণিজ্যিক কল, রোবোকল বা বিজ্ঞাপনী এসএমএস পাঠাই না।
          </p>
        </div>

        {/* Data Access & Protection */}
        <div className="space-y-3 pt-4 border-t border-border-muted">
          <h2 className="text-xl font-bold text-main-text flex items-center gap-2">
            <Lock className="w-5 h-5 text-brand-primary" />
            <span>৩. তথ্যের সংরক্ষণ ও অ্যাক্সেস নিয়ন্ত্রণ</span>
          </h2>
          <p>
            আপনার প্রদত্ত তথ্য আমাদের সুরক্ষিত PostgreSQL ডাটাবেজে এনক্রিপ্টেড চ্যানেলে সংরক্ষিত হয়:
          </p>
          <div className="p-5 rounded-xl bg-page-bg border border-border-muted space-y-3 text-base text-main-text/85">
            <p className="flex items-start gap-2.5">
              <EyeOff className="w-5 h-5 text-brand-primary shrink-0 mt-1" />
              <span><strong>পাবলিক সুরক্ষাবলয়:</strong> পাবলিক ট্র্যাকিং এপিআই, নেটওয়ার্ক রেসপন্স, ইউআরএল বা ব্রাউজারের লোকাল স্টোরেজে কোনো ফোন নম্বর বা নাম প্রকাশ করা হয় না।</span>
            </p>
            <p className="flex items-start gap-2.5">
              <Lock className="w-5 h-5 text-brand-primary shrink-0 mt-1" />
              <span><strong>অ্যাডমিন সীমাবদ্ধতা:</strong> শুধুমাত্র সাইটের অনুমোদিত কর্মী বা অ্যাডমিনের নিরাপদ লগইন ড্যাশবোর্ডে অর্ডার ভেরিফিকেশনের জন্য এটি সীমিত থাকে।</span>
            </p>
          </div>
        </div>

        {/* Retention and Deletion */}
        <div className="space-y-3 pt-4 border-t border-border-muted">
          <h2 className="text-xl font-bold text-main-text flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-brand-primary" />
            <span>৪. তথ্য মুছে ফেলার অধিকার (Data Retention & Deletion)</span>
          </h2>
          <p>
            আপনার যে কোনো সময় আপনার প্রদত্ত তথ্য ডাটাবেজ থেকে চিরতরে মুছে ফেলার পূর্ণ অধিকার রয়েছে।
          </p>
          <p className="text-base text-main-text/85 leading-relaxed">
            আপনি যদি চান যে আপনার প্রদত্ত নাম ও ফোন নম্বর সংবলিত অর্ডার রেকর্ডটি ডাটাবেজ থেকে মুছে দেওয়া হোক, তবে আমাদের যোগাযোগ লিংকের মাধ্যমে আপনার ব্যবহৃত ফোন নম্বরটি উল্লেখ করে একটি বার্তা পাঠান। আমরা নিশ্চিত হয়ে আপনার সংশ্লিষ্ট ডেটা সম্পূর্ণরূপে মুছে ফেলব।
          </p>
        </div>

        {/* Contact Route */}
        <div className="pt-6 border-t border-border-muted flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm sm:text-base text-main-text-muted">
            <Mail className="w-4 h-4 text-brand-primary" />
            <span>গোপনীয়তা বিষয়ক কোনো প্রশ্ন বা ডেটা মুছে ফেলার অনুরোধের জন্য:</span>
          </div>
          <Link to="/contact">
            <Button variant="secondary" size="sm">
              যোগাযোগ পাতা দেখুন
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
};

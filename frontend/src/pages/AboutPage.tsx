import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ShieldCheck,
  UtensilsCrossed,
  Clock,
  Compass,
  AlertTriangle,
  Code2,
  Heart,
  HelpCircle
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto px-4 sm:px-6">
      {/* Header */}
      <div className="space-y-3">
        <Badge variant="primary">প্রজেক্ট পরিচিতি</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text">
          আমাদের সম্পর্কে
        </h1>
        <p className="text-base text-main-text/75 leading-relaxed">
          জানুন কেন এবং কীভাবে বাংলাদেশি ভোজনরসিকদের জন্য ‘খাবার আসবে না’ সিমুলেটর তৈরি হলো।
        </p>
      </div>

      {/* Main Content */}
      <Card className="p-6 md:p-10 space-y-8 text-base text-main-text/85 leading-relaxed">
        {/* Core Concept */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-main-text flex items-center gap-2.5">
            <UtensilsCrossed className="w-6 h-6 text-brand-primary" />
            <span>‘খাবার আসবে না’ আসলে কী?</span>
          </h2>
          <p className="text-base sm:text-lg leading-relaxed">
            <strong>‘খাবার আসবে না’</strong> হলো বাংলাদেশি ইন্টারনেট ব্যবহারকারীদের জন্য তৈরি একটি সম্পূর্ণ কাল্পনিক, কৌতুকপূর্ণ ও বিনোদনমূলক ফুড-ডেলিভারি সিমুলেটর ওয়েবসাইট।
          </p>
          <p>
            আমরা প্রায়ই ফুড অ্যাপে অর্ডার দিয়ে রাইডারের “ভাই মোড়েই আছি, আর দুই মিনিট” শুনে ঘণ্টার পর ঘণ্টা ক্ষুধা নিয়ে বসে থাকি। বৃষ্টি হলে রাইডার পাওয়া যায় না, যানজটে খাবার আটকে থাকে, কিংবা অচেনা গলির গোলকধাঁধায় রাইডার পথ হারিয়ে ফেলেন—এই চিরচেনা বাংলাদেশি অভিজ্ঞতা ও নির্মল রম্যরসকে ওয়েব প্রযুক্তির মাধ্যমে একটি সচেতন প্যারোডি ও ডিজিটাল সিমুলেশনে রূপ দেওয়া হয়েছে।
          </p>
        </div>

        {/* Clear Parody Notice */}
        <div className="p-5 sm:p-6 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2.5">
          <div className="flex items-center gap-2 text-amber-900 font-bold text-base sm:text-lg">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>সতর্কীকরণ ও প্যারোডি ঘোষণা</span>
          </div>
          <p className="text-base text-amber-950/90 leading-relaxed font-medium">
            এই ওয়েবসাইটটির সাথে ফুডপান্ডা, পাঠাও ফুড, হাংরিনাকি কিংবা বাংলাদেশের কোনো বাস্তব খাদ্য সরবরাহকারী প্রতিষ্ঠান, রেস্তোরাঁ বা কুরিয়ার সার্ভিসের কোনো আনুষ্ঠানিক সম্পর্ক নেই। এখানে প্রদর্শিত সকল খাবার, রেস্তোরাঁ, মূল্য এবং রাইডার ট্র্যাকিং ১০০% কাল্পনিক ও বিনোদনমূলক। বাস্তবে কখনোই কোনো খাবার পাঠানো হবে না এবং আপনার কাছ থেকে কোনো অর্থ গ্রহণ করা হবে না।
          </p>
        </div>

        {/* 3 Key Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
          <div className="p-5 sm:p-6 rounded-2xl bg-brand-primary-light/40 border border-brand-primary/20 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-main-text text-lg">১০০% নির্মল বিনোদন</h3>
            <p className="text-sm sm:text-base text-main-text-muted leading-relaxed">
              কারো ক্ষতি না করে খাঁটি বাংলাদেশি হিউমার, যানজটের বিড়ম্বনা এবং ভোজনপ্রেমের মেলবন্ধন।
            </p>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-brand-secondary-light/40 border border-brand-secondary/20 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-brand-secondary/10 flex items-center justify-center text-brand-secondary">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-main-text text-lg">কোনো আসল টাকা বা পেমেন্ট নয়</h3>
            <p className="text-sm sm:text-base text-main-text-muted leading-relaxed">
              কোনো ব্যাংক কার্ড, বিকাশ, নগদ বা পেমেন্ট গেটওয়ে নেই। এক পয়সাও কাটার কোনো প্রযুক্তিগত সুযোগ নেই।
            </p>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-brand-accent-light/40 border border-brand-accent/20 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-brand-accent/20 flex items-center justify-center text-[#8C6D1F]">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-main-text text-lg">খাঁটি বাঙালি রেসিপি ভাণ্ডার</h3>
            <p className="text-sm sm:text-base text-main-text-muted leading-relaxed">
              খাবার না এলেও মন খারাপের কিছু নেই—ঘরে বসেই রান্না করার জন্য দেওয়া আছে ২০টি পুঙ্খানুপুঙ্খ রেসিপি।
            </p>
          </div>
        </div>

        {/* Technology Behind the Simulator */}
        <div className="space-y-3 pt-4 border-t border-border-muted">
          <h2 className="text-xl sm:text-2xl font-bold text-main-text flex items-center gap-2.5">
            <Code2 className="w-6 h-6 text-brand-primary" />
            <span>প্রযুক্তিগত ভিত্তি</span>
          </h2>
          <p className="text-base sm:text-lg text-main-text/85 leading-relaxed">
            এটি শুধু একটি স্ট্যাটিক সাইট নয়; এটি একটি সম্পূর্ণ আধুনিক ফুল-স্ট্যাক ওয়েব আর্কিটেকচার। ব্যাকএন্ডে রয়েছে পাইথন, জ্যাঙ্গো (Django REST Framework) এবং পোস্টগ্রিসকিউএল (PostgreSQL) ডেটাবেজ। ফ্রন্টএন্ডে রিয়্যাক্ট (React), ভাইট (Vite), টাইপস্ক্রিপ্ট (TypeScript strict mode) এবং টেইলউইন্ড সিএসএস (Tailwind CSS) দিয়ে রিয়েল-টাইম ইন্টারেক্টিভ সিমুলেশন অভিজ্ঞতা প্রদান করা হয়েছে।
          </p>
        </div>

        {/* Privacy & Ethics */}
        <div className="space-y-3 pt-4 border-t border-border-muted">
          <h2 className="text-xl sm:text-2xl font-bold text-main-text flex items-center gap-2.5">
            <Heart className="w-6 h-6 text-brand-primary fill-brand-primary/20" />
            <span>আমাদের নৈতিক ও গোপনীয়তার অঙ্গীকার</span>
          </h2>
          <p className="text-base sm:text-lg text-main-text/85 leading-relaxed">
            আমরা ব্যবহারকারীর গোপনীয়তাকে সর্বোচ্চ সম্মান জানাই। চেকআউট সিমুলেশনে সংগৃহীত নাম, ফোন নম্বর ও এলাকা শুধুমাত্র অর্ডারের রিয়েলিস্টিক ট্র্যাকিং স্ক্রিন ও অভ্যন্তরীণ সামগ্রিক সংখ্যা গণনার কাজে সীমাবদ্ধ থাকে। কোনো অবস্থাতেই ব্যবহারকারীর ব্যক্তিগত তথ্য পাবলিক এপিআই বা কোনো তৃতীয় পক্ষের কাছে প্রকাশ করা হয় না।
          </p>
        </div>

        {/* Quick Links */}
        <div className="pt-6 border-t border-border-muted flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/food">
              <Button variant="primary" size="sm" className="gap-2">
                <UtensilsCrossed className="w-4 h-4" />
                <span>মেনু দেখুন</span>
              </Button>
            </Link>
            <Link to="/anything">
              <Button variant="secondary" size="sm" className="gap-2">
                <Compass className="w-4 h-4" />
                <span>কি খাব কুইজ</span>
              </Button>
            </Link>
          </div>
          <Link to="/faq">
            <Button variant="outline" size="sm" className="gap-2">
              <HelpCircle className="w-4 h-4" />
              <span>সাধারণ প্রশ্নোত্তর (FAQ)</span>
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
};

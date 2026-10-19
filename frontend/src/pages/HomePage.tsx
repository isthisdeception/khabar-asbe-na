import { Link } from 'react-router-dom';
import { Utensils, HelpCircle, Sparkles, ShieldAlert, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

export const HomePage: React.FC = () => {
  return (
    <div className="space-y-12 md:space-y-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-primary-light via-card-surface to-brand-accent-light border border-border-muted p-8 md:p-14 shadow-warm-sm">
        <div className="max-w-2xl space-y-5">
          <Badge variant="primary" size="md">
            <Sparkles className="w-4 h-4 text-brand-primary" />
            <span>১০০% বিনোদনমূলক বাংলাদেশি ফুড সিমুলেটর</span>
          </Badge>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-main-text tracking-tight leading-[1.2]">
            খাবার আসে না, <br />
            <span className="text-brand-primary">কিন্তু আনন্দ কখনো কমে না!</span>
          </h1>
          <p className="text-base sm:text-lg text-main-text/80 leading-relaxed">
            বিরিয়ানি থেকে কালাভুনা, ফুচকা থেকে চা — আপনার পছন্দের খাবারের অর্ডার দিন, কাল্পনিক রাইডারের নাটক দেখুন এবং শেষ পর্যন্ত আবিষ্কার করুন যে খাবার আসলে কোনোদিনই আসবে না!
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link to="/food">
              <Button variant="primary" size="lg" className="gap-2">
                <Utensils className="w-5 h-5" />
                <span>মেনু দেখুন</span>
              </Button>
            </Link>
            <Link to="/anything">
              <Button variant="outline" size="lg" className="gap-2">
                <HelpCircle className="w-5 h-5" />
                <span>কি খাব বুঝতে পারছি না?</span>
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <Badge variant="secondary">কাজের প্রক্রিয়া</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold text-main-text">
            কীভাবে কাজ করে “খাবার আসে না”?
          </h2>
          <p className="text-sm sm:text-base text-main-text/70">
            খুবই সহজ ৪টি ধাপে আমাদের কাল্পনিক খাদ্য উৎসব উপভোগ করুন
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card hoverable className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 text-brand-primary flex items-center justify-center font-bold text-xl">
              ১
            </div>
            <h3 className="font-bold text-lg text-main-text">খাবার বাছাই করুন</h3>
            <p className="text-sm text-main-text/75 leading-relaxed">
              কাচ্চি, ফুচকা, বার্গার কিংবা মসলা চা — তালিকা থেকে আপনার পছন্দের খাবার কার্টে যোগ করুন।
            </p>
          </Card>

          <Card hoverable className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-brand-secondary/10 text-brand-secondary flex items-center justify-center font-bold text-xl">
              ২
            </div>
            <h3 className="font-bold text-lg text-main-text">কাল্পনিক চেকআউট</h3>
            <p className="text-sm text-main-text/75 leading-relaxed">
              নাম ও জেলা দিন। কোনো টাকা কাটা হবে না, কোনো পেমেন্ট মেথড চাইবে না।
            </p>
          </Card>

          <Card hoverable className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-brand-accent/20 text-[#8C6D1F] flex items-center justify-center font-bold text-xl">
              ৩
            </div>
            <h3 className="font-bold text-lg text-main-text">রাইডার ট্র্যাকিং</h3>
            <p className="text-sm text-main-text/75 leading-relaxed">
              ম্যাপে রাইডারের ট্রাফিক জ্যাম, ভুল মোড় এবং নানান হাস্যকর অজুহাতের লাইভ আপডেট উপভোগ করুন।
            </p>
          </Card>

          <Card hoverable className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-state-error flex items-center justify-center font-bold text-xl">
              ৪
            </div>
            <h3 className="font-bold text-lg text-main-text">খাবার আসে না!</h3>
            <p className="text-sm text-main-text/75 leading-relaxed">
              শেষ পর্যন্ত রাইডার হারিয়ে যায় এবং আপনি বুঝতে পারেন খাবার আসলে আসবে না। তবে ঘরে বানানোর রেসিপি পাবেন!
            </p>
          </Card>
        </div>
      </section>

      {/* Featured Highlights */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="flex flex-col justify-between p-8 bg-gradient-to-br from-card-surface to-brand-primary/5">
          <div className="space-y-3">
            <Badge variant="accent">আজকের কাল্পনিক অফার</Badge>
            <h3 className="text-2xl font-bold text-main-text">
              বিশেষ ছাড় ও ফ্রি কাল্পনিক ডেলিভারি!
            </h3>
            <p className="text-sm sm:text-base text-main-text/75 leading-relaxed">
              আজকের অর্ডারে ১০০% ছাড়! কারণ পুরো প্ল্যাটফর্মটাই শুধুই মজার জন্য তৈরি।
            </p>
          </div>
          <div className="pt-6">
            <Link to="/food">
              <Button variant="outline" className="gap-2">
                <span>অফারগুলো দেখুন</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </Card>

        <Card className="flex flex-col justify-between p-8 bg-gradient-to-br from-card-surface to-brand-secondary/5">
          <div className="space-y-3">
            <Badge variant="secondary">বাস্তব রেসিপি সংগ্রহ</Badge>
            <h3 className="text-2xl font-bold text-main-text">
              খাবার না এলে কী করবেন? নিজে রান্না করুন!
            </h3>
            <p className="text-sm sm:text-base text-main-text/75 leading-relaxed">
              কাল্পনিক খাবারের পাশাপাশি রয়েছে আসল, ঘরে তৈরি করার মতো খাঁটি বাঙালি রেসিপির ভাণ্ডার।
            </p>
          </div>
          <div className="pt-6">
            <Link to="/recipes">
              <Button variant="secondary" className="gap-2">
                <span>রেসিপি তালিকা খুলুন</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </Card>
      </section>

      {/* Trust & Safety Warning Card */}
      <Card className="p-6 md:p-8 bg-amber-50/60 border-amber-200 flex items-start gap-4">
        <ShieldAlert className="w-7 h-7 text-amber-700 shrink-0 mt-1" />
        <div className="space-y-2">
          <h4 className="font-bold text-lg text-amber-950">
            পরিদর্শকদের প্রতি বিশেষ বিজ্ঞপ্তি
          </h4>
          <p className="text-sm text-amber-900/80 leading-relaxed">
            খাবার আসে না কোনো আসল রেস্তোরাঁ বা ডেলিভারি কোম্পানির সাথে সম্পর্কিত নয়। এটি সম্পূর্ণ একটি হাস্যকৌতুকপূর্ণ প্যারোডি ও সিমুলেশন ওয়েব অ্যাপ্লিকেশন। এখানে কোনো আসল আর্থিক লেনদেন হয় না এবং আপনার ক্রেডিট কার্ড বা পেমেন্ট সংক্রান্ত কোনো তথ্য কখনও চাওয়া হয় না।
          </p>
        </div>
      </Card>
    </div>
  );
};

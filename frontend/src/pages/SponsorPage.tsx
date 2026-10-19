import { Award, Megaphone, HeartHandshake } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export const SponsorPage: React.FC = () => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="space-y-3">
        <Badge variant="accent">অংশীদারিত্ব</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text">
          স্পন্সরশিপ ও সহযোগিতা
        </h1>
        <p className="text-base text-main-text/75 leading-relaxed">
          আপনার রেস্তোরাঁ বা ব্র্যান্ডকে ‘খাবার আসে না’ প্ল্যাটফর্মে তুলে ধরুন।
        </p>
      </div>

      <Card className="p-6 md:p-10 space-y-6 text-base text-main-text/85 leading-relaxed">
        <div className="space-y-3">
          <h2 className="text-2xl font-bold text-main-text">
            কেন স্পন্সর করবেন?
          </h2>
          <p>
            হাজারো তরুণ ও খাদ্যপ্রেমী মানুষ প্রতিদিন আমাদের কাল্পনিক ফুড সিমুলেটরে হাসাহাসি ও বিনোদনের জন্য আসেন। আপনার ব্র্যান্ড বা পছন্দের সিগনেচার পদটি আমাদের ক্যাটালগে একটি বিশেষ স্পনসরড কাল্পনিক ডিশ হিসেবে ফিচার করার সুযোগ রয়েছে।
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          <div className="p-5 rounded-2xl bg-page-bg border border-border-muted space-y-2">
            <Award className="w-6 h-6 text-brand-primary" />
            <h3 className="font-bold text-main-text">ফিচারড ডিশ স্পন্সর</h3>
            <p className="text-xs text-main-text/70 leading-relaxed">
              হোমপেজের ‘আজকের ডিল’ অথবা ‘জনপ্রিয়’ সেকশনে আপনার বিশেষ পদের নাম ও ব্যাজ।
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-page-bg border border-border-muted space-y-2">
            <Megaphone className="w-6 h-6 text-brand-secondary" />
            <h3 className="font-bold text-main-text">রাইডার ডায়ালগ স্পন্সর</h3>
            <p className="text-xs text-main-text/70 leading-relaxed">
              রাইডার ট্র্যাকিং ইভেন্টে আপনার রেস্তোরাঁর নাম উল্লেখ করে মজার কৌতুকপূর্ণ সংলাপ।
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-page-bg border border-border-muted space-y-2">
            <HeartHandshake className="w-6 h-6 text-[#8C6D1F]" />
            <h3 className="font-bold text-main-text">কমিউনিটি পার্টনার</h3>
            <p className="text-xs text-main-text/70 leading-relaxed">
              ফুটারের পার্টনার সেকশন ও আমাদের ব্লগে ব্র্যান্ড স্টোরি ফিচার।
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-border-muted flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-main-text/60">
            * এটি এমভিপিতে প্রাথমিক প্রদর্শন; কোনো স্বয়ংক্রিয় বিজ্ঞাপন নেটওয়ার্ক যুক্ত নয়।
          </p>
          <Link to="/contact">
            <Button variant="primary">যোগাযোগ করুন</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
};

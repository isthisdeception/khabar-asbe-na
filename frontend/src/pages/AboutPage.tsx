import { Sparkles, Smile, ShieldCheck } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="space-y-3">
        <Badge variant="primary">প্রজেক্ট পরিচিতি</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text">
          আমাদের সম্পর্কে
        </h1>
        <p className="text-base text-main-text/75 leading-relaxed">
          জানুন কেন এবং কীভাবে ‘খাবার আসে না’ তৈরি হলো।
        </p>
      </div>

      <Card className="p-6 md:p-10 space-y-6 text-base text-main-text/85 leading-relaxed">
        <div className="space-y-3">
          <h2 className="text-2xl font-bold text-main-text">
            ‘খাবার আসে না’ আসলে কী?
          </h2>
          <p>
            <strong>খাবার আসে না</strong> হলো বাংলাদেশি ইন্টারনেট ব্যবহারকারীদের জন্য তৈরি একটি সম্পূর্ণ কাল্পনিক, কৌতুকপূর্ণ ও বিনোদনমূলক ফুড-ডেলিভারি সিমুলেটর।
          </p>
          <p>
            আমরা প্রায়ই ফুড অ্যাপে অর্ডার দিয়ে রাইডারের “ভাই আর পাঁচ মিনিট” শুনে ঘণ্টার পর ঘণ্টা অপেক্ষা করি। সেই চিরচেনা বাংলাদেশি অভিজ্ঞতা ও হিউমারকে ফ্রন্টএন্ড এবং ব্যাকএন্ড প্রযুক্তির সংমিশ্রণে একটি ডিজিটাল আর্ট ও সিমুলেশন হিসেবে রূপ দেওয়া হয়েছে।
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          <div className="p-4 rounded-xl bg-brand-primary-light/40 border border-brand-primary/20 space-y-2">
            <Smile className="w-6 h-6 text-brand-primary" />
            <h3 className="font-bold text-main-text">১০০% নির্মল বিনোদন</h3>
            <p className="text-xs text-main-text/70 leading-relaxed">
              কারো ক্ষতি না করে খাঁটি বাংলাদেশি হিউমার ও খাদ্যপ্রীতির উদযাপন।
            </p>
          </div>

          <div className="p-4 rounded-xl bg-brand-secondary-light/40 border border-brand-secondary/20 space-y-2">
            <ShieldCheck className="w-6 h-6 text-brand-secondary" />
            <h3 className="font-bold text-main-text">কোনো আসল টাকা নয়</h3>
            <p className="text-xs text-main-text/70 leading-relaxed">
              কোনো ব্যাংক কার্ড বা পেমেন্ট গেটওয়ে নেই। এক পয়সাও কাটার সুযোগ নেই।
            </p>
          </div>

          <div className="p-4 rounded-xl bg-brand-accent-light/40 border border-brand-accent/20 space-y-2">
            <Sparkles className="w-6 h-6 text-[#8C6D1F]" />
            <h3 className="font-bold text-main-text">বাস্তব রেসিপি ভাণ্ডার</h3>
            <p className="text-xs text-main-text/70 leading-relaxed">
              কাল্পনিক খাবারের পাশাপাশি রয়েছে আসলেই ঘরে রেঁধে খাওয়ার মতো দুর্দান্ত রেসিপি।
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-4 border-t border-border-muted">
          <h2 className="text-xl font-bold text-main-text">
            আমাদের নৈতিক প্রতিশ্রুতি
          </h2>
          <p className="text-sm text-main-text/80">
            আমরা ব্যবহারকারীর গোপনীয়তাকে সর্বোচ্চ গুরুত্ব দেই। কোনো অবস্থাতেই ব্যবহারকারীর ব্যক্তিগত তথ্য বাণিজ্যিকভাবে বা জনসমক্ষে উন্মোচন করা হয় না।
          </p>
        </div>
      </Card>
    </div>
  );
};

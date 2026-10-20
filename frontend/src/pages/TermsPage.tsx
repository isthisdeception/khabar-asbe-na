import React from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  AlertOctagon,
  Coins,
  Cpu,
  Copyright,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export const TermsPage: React.FC = () => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto px-4 sm:px-6">
      {/* Header */}
      <div className="space-y-3">
        <Badge variant="secondary">শর্তাবলী ও ডিসক্লেইমার</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text">
          ব্যবহারের শর্তাবলী (Terms of Service)
        </h1>
        <p className="text-base text-main-text/75 leading-relaxed">
          সর্বশেষ হালনাগাদ: ১৯ অক্টোবর, ২০২৬ | ‘খাবার আসবে না’ সাইটটি ব্যবহারের জন্য নিচের শর্তগুলো প্রযোজ্য।
        </p>
      </div>

      <Card className="p-6 md:p-10 space-y-8 text-base text-main-text/85 leading-relaxed">
        {/* Term 1 */}
        <div className="space-y-3">
          <h2 className="text-xl font-bold text-main-text flex items-center gap-2">
            <FileText className="w-5 h-5 text-brand-primary" />
            <span>১. সিমুলেশন ও প্যারোডি ঘোষণা</span>
          </h2>
          <p>
            <strong>‘খাবার আসবে না’</strong> হলো একটি ডিজিটাল আর্ট ও সিমুলেশন প্রজেক্ট। সাইটটিতে প্রবেশ করে বা যেকোনো অ্যাকশন (যেমন খাবার সিলেক্ট, কার্টে যোগ, চেকআউট বা ট্র্যাকিং) সম্পাদন করার মাধ্যমে আপনি স্বীকার করছেন যে আপনি অবগত আছেন এটি একটি কাল্পনিক প্ল্যাটফর্ম এবং কোনো অবস্থাতেই এখানে কোনো বাস্তব বাণিজ্যিক সেবা প্রদান করা হচ্ছে না।
          </p>
        </div>

        {/* Term 2 */}
        <div className="space-y-3 pt-4 border-t border-border-muted">
          <h2 className="text-xl font-bold text-main-text flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-state-error" />
            <span>২. কোনো বাস্তব খাবার, ডেলিভারি বা আর্থিক লেনদেন নেই</span>
          </h2>
          <p>
            আমরা দ্ব্যর্থহীনভাবে ঘোষণা করছি:
          </p>
          <ul className="list-disc list-inside space-y-1.5 text-sm sm:text-base text-main-text/80 pl-2">
            <li>আমাদের কোনো নিজস্ব রেস্তোরাঁ, রান্নাঘর বা খাদ্য সরবরাহ নেটওয়ার্ক নেই।</li>
            <li>কোনো রাইডার বাস্তবে আপনার ঠিকানায় খাবার নিয়ে রওনা দেবে না।</li>
            <li>ওয়েবসাইটে কোনো প্রকার পেমেন্ট গ্রহণ বা অর্থ লেনদেনের সুবিধা রাখা হয়নি এবং রাখা হবেও না।</li>
          </ul>
        </div>

        {/* Term 3 */}
        <div className="space-y-3 pt-4 border-t border-border-muted">
          <h2 className="text-xl font-bold text-main-text flex items-center gap-2">
            <Coins className="w-5 h-5 text-brand-secondary" />
            <span>৩. কাল্পনিক মূল্য ও ডিসকাউন্ট অফার</span>
          </h2>
          <p>
            খাবারের মেনুতে প্রদর্শিত সকল টাকা (৳)-এর অংক, যেমন “৳ ১৮০” কিংবা বিশেষ ডিলের উল্টো গণনা ঘড়ি (Countdown timer), সম্পূর্ণ রূপক ও প্রতীকী। কোনো দর্শক বা ব্যবহারকারী প্রদর্শিত মূল্যের বিনিময়ে বাস্তব পণ্যের দাবি করতে পারবেন না।
          </p>
        </div>

        {/* Term 4 */}
        <div className="space-y-3 pt-4 border-t border-border-muted">
          <h2 className="text-xl font-bold text-main-text flex items-center gap-2">
            <Cpu className="w-5 h-5 text-brand-primary" />
            <span>৪. ব্রাউজার ফিচারসমূহ ও লোকাল স্টোরেজ</span>
          </h2>
          <p>
            ব্যবহারকারীর সুবিধার্থে কার্টের আইটেম, স্থানীয় স্ট্রিক ও ব্যাজ এবং সাম্প্রতিক অর্ডারের সারসংক্ষেপ ব্রাউজারের নিজস্ব <code>localStorage</code>-এ সংরক্ষিত থাকে। ব্যবহারকারী যেকোনো সময় ব্রাউজার ক্যাশ ক্লিয়ার করে অথবা সাইটের বাটন চেপে তা রিসেট করতে পারেন। শেয়ার ট্রে ফিচারটি শুধুমাত্র নিরাপদ খাদ্য আইডি বহন করে, কোনো ব্যক্তিগত তথ্য বহন করে না।
          </p>
        </div>

        {/* Term 5 */}
        <div className="space-y-3 pt-4 border-t border-border-muted">
          <h2 className="text-xl font-bold text-main-text flex items-center gap-2">
            <Copyright className="w-5 h-5 text-brand-primary" />
            <span>৫. কপিরাইট ও কনটেন্ট এট্রিবিউশন</span>
          </h2>
          <p>
            সাইটের যাবতীয় নকশা, বাংলা রম্য গল্প, কুইজের অ্যালগরিদম এবং কোড সংশ্লিষ্ট ক্রিয়েটরের কপিরাইটভুক্ত। ইন্টারফেসে ব্যবহৃত আইকনসমূহ Lucide React ওপেন সোর্স লাইসেন্স এবং রেসিপির ছবিসমূহ ক্রিয়েটিভ কমন্স/অনুমোদিত মুক্ত লাইসেন্স অনুযায়ী ব্যবহৃত হয়েছে। বিস্তারিত জানতে আমাদের ছবির কৃতজ্ঞতা পাতা দেখুন।
          </p>
        </div>

        {/* Term 6 */}
        <div className="space-y-3 pt-4 border-t border-border-muted">
          <h2 className="text-xl font-bold text-main-text flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-main-text/70" />
            <span>৬. দায়বদ্ধতার সীমাবদ্ধতা (Limitation of Liability)</span>
          </h2>
          <p className="text-base sm:text-lg text-main-text/85 leading-relaxed">
            এটি একটি উন্মুক্ত বিনোদনমূলক সিমুলেটর হওয়ায় সাইটের কৌতুক, রাইডারের কাল্পনিক সংলাপ বা ডেলিভারি বিলম্বের মজার কারণে সৃষ্ট কোনো মানসিক বিভ্রান্তির জন্য সাইট কর্তৃপক্ষ দায়ী থাকবে না। সাইটটি সুস্থ বিনোদন ও ইতিবাচক আড্ডার উদ্দেশ্যে ব্যবহার করার জন্য অনুরোধ করা হচ্ছে।
          </p>
        </div>

        {/* Bottom Actions */}
        <div className="pt-6 border-t border-border-muted flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link to="/privacy" className="text-sm sm:text-base font-bold text-brand-primary hover:underline">
            গোপনীয়তা নীতি পড়ুন →
          </Link>
          <Link to="/photo-credits">
            <Button variant="secondary" size="sm" className="gap-2">
              <span>ছবির কৃতজ্ঞতা পাতা</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
};

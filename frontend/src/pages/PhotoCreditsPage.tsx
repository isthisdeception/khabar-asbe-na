import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

export const PhotoCreditsPage: React.FC = () => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="space-y-3">
        <Badge variant="primary">স্বীকৃতি ও লাইসেন্স</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text">
          ছবির কৃতজ্ঞতা ও কপিরাইট
        </h1>
        <p className="text-base text-main-text/75 leading-relaxed">
          সাইটে ব্যবহৃত ছবি, আইকন এবং ভিজ্যুয়াল উপাদানের কপিরাইট ও লাইসেন্স বিবরণী।
        </p>
      </div>

      <Card className="p-6 md:p-10 space-y-6 text-base text-main-text/85 leading-relaxed">
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-main-text">ব্যবহৃত ভিজ্যুয়াল উপাদানসমূহ</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-page-bg border border-border-muted space-y-2">
              <span className="font-bold text-main-text block">Lucide Icons</span>
              <p className="text-xs text-main-text/70">
                ইন্টারফেসের সমস্ত আইকন ওপেন সোর্স ISC লাইসেন্সের আওতায় ‘Lucide React’ প্যাকেজ থেকে ব্যবহৃত।
              </p>
            </div>

            <div className="p-4 rounded-xl bg-page-bg border border-border-muted space-y-2">
              <span className="font-bold text-main-text block">Google Fonts</span>
              <p className="text-xs text-main-text/70">
                বাংলা ফন্ট ‘Hind Siliguri’ ও ‘Noto Sans Bengali’ ওপেন ফন্ট লাইসেন্স (OFL)-এর অধীনে ব্যবহৃত।
              </p>
            </div>

            <div className="p-4 rounded-xl bg-page-bg border border-border-muted space-y-2 sm:col-span-2">
              <span className="font-bold text-main-text block">খাবারের ছবি ও ভেক্টর ইলাস্ট্রেশন</span>
              <p className="text-xs text-main-text/70">
                খাবারের ভিজ্যুয়াল কার্ডগুলোতে কাস্টম সিএসএস গ্রেডিয়েন্ট এবং আনস্প্ল্যাশ/পেক্সেলসের ক্রিয়েটিভ কমন্স ও ফ্রি-টু-ইউজ লাইসেন্সের উপাদান ব্যবহার করা হয়েছে।
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

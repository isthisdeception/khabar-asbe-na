import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { RECIPE_PHOTO_CREDITS } from '../utils/recipeAttributions';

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

        {/* Recipe Specific Attributions */}
        <div className="space-y-4 pt-4 border-t border-border-muted/60">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-main-text">রেসিপির ছবির লাইসেন্স ও ফটোগ্রাফার স্বীকৃতি</h2>
            <span className="text-xs text-brand-primary font-bold">২০টি রেসিপি ছবি অন্তর্ভুক্ত</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {Object.values(RECIPE_PHOTO_CREDITS).map((item) => (
              <div
                key={item.slug}
                className="p-3.5 rounded-xl border border-border-muted bg-card-surface flex items-start gap-3 shadow-xs"
              >
                <img
                  src={item.imageUrl}
                  alt={item.recipeTitleBn}
                  className="w-14 h-14 rounded-lg object-cover shrink-0 bg-page-bg"
                />
                <div className="space-y-1 min-w-0">
                  <h3 className="font-bold text-main-text truncate">{item.recipeTitleBn}</h3>
                  <p className="text-main-text/60">
                    ফটোগ্রাফার: <span className="font-semibold text-main-text/80">{item.photographer}</span>
                  </p>
                  <div className="flex items-center gap-2 pt-0.5">
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-semibold text-[10px]">
                      {item.license}
                    </span>
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-primary hover:underline text-[10px] font-bold"
                    >
                      মূল উৎস
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
};

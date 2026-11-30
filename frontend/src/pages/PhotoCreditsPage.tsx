import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ExternalLink, Image as ImageIcon, CheckCircle, UtensilsCrossed } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { RECIPE_PHOTO_CREDITS } from '../utils/recipeAttributions';
import { toBengaliNumber } from '../utils/formatters';

export const PhotoCreditsPage: React.FC = () => {
  const [search, setSearch] = useState('');

  const creditsList = Object.values(RECIPE_PHOTO_CREDITS);
  const filteredCredits = creditsList.filter((item) =>
    item.recipeTitleBn.toLowerCase().includes(search.toLowerCase()) ||
    item.photographer.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-4xl mx-auto px-4 sm:px-6">
      {/* Header */}
      <div className="space-y-3">
        <Badge variant="primary">স্বীকৃতি ও লাইসেন্স</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text">
          ছবির কৃতজ্ঞতা ও কপিরাইট
        </h1>
        <p className="text-base text-main-text/75 leading-relaxed">
          ‘খাবার আসবে না’ প্ল্যাটফর্মে ব্যবহৃত আলোকচিত্র, আইকন এবং ভিজ্যুয়াল উপাদানের স্বত্ব ও উন্মুক্ত লাইসেন্স বিবরণী।
        </p>
      </div>

      <Card className="p-6 md:p-10 space-y-8 text-base text-main-text/85 leading-relaxed">
        {/* Core Assets Attributions */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-main-text flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-brand-primary" />
            <span>সিস্টেম ও ইন্টারফেস উপাদানসমূহ</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-page-bg border border-border-muted space-y-1.5">
              <span className="font-bold text-main-text block text-sm">Lucide Icons</span>
              <p className="text-xs text-main-text/70 leading-relaxed">
                ইন্টারফেসের সমস্ত আইকন ওপেন সোর্স ISC লাইসেন্সের আওতায় ‘Lucide React’ লাইব্রেরি থেকে ব্যবহৃত।
              </p>
            </div>

            <div className="p-4 rounded-xl bg-page-bg border border-border-muted space-y-1.5">
              <span className="font-bold text-main-text block text-sm">Google Fonts</span>
              <p className="text-xs text-main-text/70 leading-relaxed">
                বাংলা ফন্ট ‘Hind Siliguri’ ও ‘Noto Sans Bengali’ ওপেন ফন্ট লাইসেন্স (OFL)-এর অধীনে বিনামূল্যে ব্যবহৃত।
              </p>
            </div>

            <div className="p-4 rounded-xl bg-page-bg border border-border-muted space-y-1.5 sm:col-span-2">
              <span className="font-bold text-main-text block text-sm">খাবারের ছবি ও ডিজিটাল আর্ট</span>
              <p className="text-xs text-main-text/70 leading-relaxed">
                মেনু কার্ড ও খাবার বিবরণী পেজে ব্যবহৃত আলোকচিত্রসমূহ ক্রিয়েটিভ কমন্স (Wikimedia Commons / Openverse CC BY-SA / CC BY / CC0) উন্মুক্ত লাইসেন্সের অধীনে এবং প্ল্যাটফর্মের নিজস্ব স্টুডিও অ্যাসেট হিসেবে সংযুক্ত।
              </p>
            </div>
          </div>
        </div>

        {/* Recipe Specific Attributions */}
        <div className="space-y-5 pt-4 border-t border-border-muted">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-main-text flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-brand-primary" />
                <span>খাবারের ছবির লাইসেন্স ও ফটোগ্রাফার স্বীকৃতি</span>
              </h2>
              <p className="text-xs text-main-text/60 pt-0.5">
                প্রধান {toBengaliNumber(creditsList.length)}টি খাবারের ছবির উৎস ও কৃতজ্ঞতা তালিকা
              </p>
            </div>

            {/* Search Box */}
            <div className="relative w-full sm:w-64">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-main-text/40">
                <Search className="w-3.5 h-3.5" />
              </div>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="খাবার বা ফটোগ্রাফার খুঁজুন..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-border-muted bg-page-bg text-main-text text-xs focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {filteredCredits.map((item) => {
              const foodSlug = item.imageUrl.replace('/images/foods/', '').replace('.jpg', '');
              return (
              <div
                key={item.slug}
                className="p-3.5 rounded-xl border border-border-muted bg-card-surface flex items-start gap-3 shadow-xs hover:border-brand-primary/40 transition-colors"
              >
                <img
                  src={item.imageUrl}
                  alt={item.recipeTitleBn}
                  loading="lazy"
                  decoding="async"
                  className="w-14 h-14 rounded-lg object-cover shrink-0 bg-page-bg border border-border-muted"
                />
                <div className="space-y-1 min-w-0 flex-1">
                  <Link
                    to={`/food/${foodSlug}`}
                    className="font-bold text-main-text truncate block hover:text-brand-primary transition-colors"
                    title={item.recipeTitleBn}
                  >
                    {item.recipeTitleBn}
                  </Link>
                  <p className="text-main-text-muted text-xs">
                    ফটোগ্রাফার: <span className="font-semibold text-main-text">{item.photographer}</span>
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-semibold text-xs">
                      {item.license}
                    </span>
                    {item.sourceUrl ? (
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-brand-primary hover:underline text-xs font-bold"
                      >
                        <span>মূল উৎস</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-xs font-semibold text-main-text-muted">
                        স্টুডিও অ্যাসেট
                      </span>
                    )}
                  </div>
                </div>
              </div>
              );
            })}
          </div>

          {filteredCredits.length === 0 && (
            <div className="p-8 text-center text-xs text-main-text/60">
              কোনো ছবির তথ্য পাওয়া যায়নি।
            </div>
          )}
        </div>

        {/* Menu CTA */}
        <div className="pt-4 border-t border-border-muted flex items-center justify-between">
          <span className="text-xs text-main-text/60">
            আমাদের সুস্বাদু বাংলা খাবারের মেনু ঘুরে দেখতে চান?
          </span>
          <Link
            to="/food"
            className="inline-flex items-center gap-1 text-xs font-bold text-brand-primary hover:underline"
          >
            <UtensilsCrossed className="w-3.5 h-3.5" />
            <span>সব খাবার দেখুন</span>
          </Link>
        </div>
      </Card>
    </div>
  );
};

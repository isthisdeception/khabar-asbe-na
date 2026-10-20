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
          ‘খাবার আসে না’ প্ল্যাটফর্মে ব্যবহৃত আলোকচিত্র, আইকন এবং ভিজ্যুয়াল উপাদানের স্বত্ব ও উন্মুক্ত লাইসেন্স বিবরণী।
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
                মেনু কার্ড ও ব্যাকগ্রাউন্ড উপাদানসমূহে কাস্টম সিএসএস কালার প্যালেট এবং আনস্প্ল্যাশ (Unsplash License) প্ল্যাটফর্মের মুক্ত বাণিজ্যিক ও অ-বাণিজ্যিক লাইসেন্সের আলোকচিত্র ব্যবহৃত।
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
                <span>রেসিপির ছবির লাইসেন্স ও ফটোগ্রাফার স্বীকৃতি</span>
              </h2>
              <p className="text-xs text-main-text/60 pt-0.5">
                মোট {toBengaliNumber(creditsList.length)}টি রেসিপির ছবি অন্তর্ভুক্ত রয়েছে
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
                placeholder="রেসিপি বা ফটোগ্রাফার খুঁজুন..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-border-muted bg-page-bg text-main-text text-xs focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {filteredCredits.map((item) => (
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
                    to={`/recipes/${item.slug}`}
                    className="font-bold text-main-text truncate block hover:text-brand-primary transition-colors"
                    title={item.recipeTitleBn}
                  >
                    {item.recipeTitleBn}
                  </Link>
                  <p className="text-main-text/60 text-[11px]">
                    ফটোগ্রাফার: <span className="font-semibold text-main-text/80">{item.photographer}</span>
                  </p>
                  <div className="flex items-center justify-between pt-0.5">
                    <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 font-semibold text-[10px]">
                      {item.license}
                    </span>
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-brand-primary hover:underline text-[10px] font-bold"
                    >
                      <span>মূল উৎস</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredCredits.length === 0 && (
            <div className="p-8 text-center text-xs text-main-text/60">
              কোনো ছবির তথ্য পাওয়া যায়নি।
            </div>
          )}
        </div>

        {/* Recipes CTA */}
        <div className="pt-4 border-t border-border-muted flex items-center justify-between">
          <span className="text-xs text-main-text/60">
            রেসিপিগুলো দেখে ঘরে নিজেই রান্না করতে চান?
          </span>
          <Link
            to="/recipes"
            className="inline-flex items-center gap-1 text-xs font-bold text-brand-primary hover:underline"
          >
            <UtensilsCrossed className="w-3.5 h-3.5" />
            <span>সব রেসিপি দেখুন</span>
          </Link>
        </div>
      </Card>
    </div>
  );
};

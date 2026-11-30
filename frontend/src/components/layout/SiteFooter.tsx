import React from 'react';
import { Link } from 'react-router-dom';
import { UtensilsCrossed, Heart, Eye } from 'lucide-react';
import { toBengaliNumber } from '../../utils/formatters';

interface SiteFooterProps {
  visitorCount?: number | null;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ visitorCount }) => {
  return (
    <footer className="bg-card-surface border-t border-border-muted pt-12 pb-24 lg:pb-8 mt-auto text-main-text">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-12 border-b border-border-muted">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-brand-primary flex items-center justify-center text-white">
                <UtensilsCrossed className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-2xl text-main-text tracking-tight">
                  খাবার আসবে না
                </span>
                <span className="text-xs font-medium text-main-text-muted">
                  কাল্পনিক অর্ডারে বাস্তব মানবিকতা
                </span>
              </div>
            </Link>
            <p className="text-base text-main-text/85 leading-relaxed max-w-sm">
              বাংলাদেশি ভোজনরসিকদের জন্য একটি সম্পূর্ণ বিনোদনমূলক ফুড-ডেলিভারি সিমুলেটর। অর্ডার করুন, রাইডার ট্র্যাকিংয়ের নাটক দেখুন এবং বন্ধুদের সাথে শেয়ার করুন!
            </p>
            <div className="text-xs text-main-text-muted bg-page-bg p-3.5 rounded-xl border border-border-muted leading-relaxed">
              ⚠️ <strong>সতর্কতা:</strong> এটি সম্পূর্ণ একটি প্যারোডি/সিমুলেটর প্রজেক্ট। বাস্তবে কোনো খাবার পাঠানো হয় না এবং কোনো অর্থ লেনদেন হয় না।
            </div>
          </div>

          {/* Menu Col */}
          <div className="space-y-3">
            <h3 className="font-bold text-base uppercase tracking-wider text-main-text">
              খাবার অন্বেষণ
            </h3>
            <ul className="space-y-2.5 text-base text-main-text/85">
              <li>
                <Link to="/food" className="hover:text-brand-primary transition-colors">
                  সম্পূর্ণ মেনু
                </Link>
              </li>
              <li>
                <Link to="/leaderboard" className="hover:text-brand-primary transition-colors">
                  লাইভ বোর্ড
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-brand-primary transition-colors">
                  অর্ডার ইতিহাস
                </Link>
              </li>
            </ul>
          </div>

          {/* Company / Info Col */}
          <div className="space-y-3">
            <h3 className="font-bold text-base uppercase tracking-wider text-main-text">
              প্রজেক্ট পরিচিতি
            </h3>
            <ul className="space-y-2.5 text-base text-main-text/85">
              <li>
                <Link to="/about" className="hover:text-brand-primary transition-colors">
                  আমাদের সম্পর্কে
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-brand-primary transition-colors">
                  সাধারণ প্রশ্নোত্তর (FAQ)
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-brand-primary transition-colors">
                  গল্প ও ব্লগ
                </Link>
              </li>
              <li>
                <Link to="/sponsor" className="hover:text-brand-primary transition-colors">
                  স্পন্সরশিপ
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal / Policy Col */}
          <div className="space-y-3">
            <h3 className="font-bold text-base uppercase tracking-wider text-main-text">
              নীতি ও স্বচ্ছতা
            </h3>
            <ul className="space-y-2.5 text-base text-main-text/85">
              <li>
                <Link to="/privacy" className="hover:text-brand-primary transition-colors">
                  গোপনীয়তা নীতি
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-brand-primary transition-colors">
                  ব্যবহারের শর্তাবলী
                </Link>
              </li>
              <li>
                <Link to="/photo-credits" className="hover:text-brand-primary transition-colors">
                  ছবির কৃতজ্ঞতা
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-brand-primary transition-colors">
                  যোগাযোগ
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-main-text-muted">
          <p>© ২০২৬ খাবার আসবে না। সর্বস্বত্ব সংরক্ষিত।</p>
          <div className="flex flex-wrap items-center gap-3">
            {typeof visitorCount === 'number' && visitorCount > 0 && (
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-page-bg text-main-text font-semibold text-xs border border-border-muted"
                title="এখন পর্যন্ত ইউনিক ভিজিটর সংখ্যা"
              >
                <Eye className="w-3.5 h-3.5 text-brand-primary" />
                <span>মোট ভিজিটর: {toBengaliNumber(visitorCount)} জন</span>
              </span>
            )}
            <a
              href="https://www.facebook.com/me.assaduzzaman"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 hover:bg-blue-100 text-[#1877F2] font-semibold text-xs border border-blue-200 transition-colors"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
              <span>Creator: Assaduzzaman</span>
            </a>
            <p className="flex items-center gap-1.5">
              <span>ভালোবাসায় তৈরি</span>
              <Heart className="w-4 h-4 text-brand-primary fill-brand-primary" />
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

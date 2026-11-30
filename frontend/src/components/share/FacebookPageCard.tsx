import React from 'react';
import { ExternalLink } from 'lucide-react';

export interface FacebookPageCardProps {
  className?: string;
}

export const FacebookPageCard: React.FC<FacebookPageCardProps> = ({ className = '' }) => {
  return (
    <div
      className={`rounded-xl sm:rounded-2xl bg-gradient-to-r from-blue-600/10 via-brand-primary/10 to-indigo-600/10 border border-blue-500/20 p-3.5 sm:p-5 shadow-warm-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 ${className}`}
    >
      <div className="space-y-1 min-w-0">
        <div className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">
          <span>উদ্যোক্তা ও তহবিল সমন্বয়কারী</span>
        </div>
        <h4 className="text-sm sm:text-base md:text-lg font-black text-main-text">
          উদ্যোগে: Assaduzzaman
        </h4>
        <p className="text-[11px] sm:text-xs text-main-text-muted leading-relaxed max-w-xl">
          আপনার কাল্পনিক অর্ডারের বিপরীতে ৫ পয়সা অনুদানের নিয়মিত আপডেট দেখতে আমার ফেসবুক পেজ ফলো করতে পারেন।
        </p>
      </div>
      <a
        href="https://www.facebook.com/me.assaduzzaman"
        target="_blank"
        rel="noopener noreferrer"
        className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 sm:py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-warm-xs shrink-0 transition-transform active:scale-[0.98]"
      >
        <span>ফেসবুক পেজ</span>
        <ExternalLink className="w-3.5 h-3.5" />
      </a>
    </div>
  );
};

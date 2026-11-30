import React, { useRef, useState } from 'react';
import { Download, Share2, Check, Loader2, Heart } from 'lucide-react';
import { toPng, toBlob } from 'html-to-image';
import type { ContributionSummary } from '../../types/api';
import { formatPrice } from '../../utils/formatters';
import { Button } from '../ui/Button';
import { useToast } from '../../context/ToastContext';

export interface ContributionAchievementCardProps {
  contribution: ContributionSummary;
  className?: string;
}

export const ContributionAchievementCard: React.FC<ContributionAchievementCardProps> = ({
  contribution,
  className = '',
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const { showToast } = useToast();
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [copiedCaption, setCopiedCaption] = useState<boolean>(false);

  // Only allow generating card if status is VERIFIED
  if (contribution.status !== 'VERIFIED') {
    return null;
  }

  const supporterName = contribution.public_name?.trim() || 'একজন সহৃদয় শুভাকাঙ্ক্ষী';
  const shareText = `“আমার কাল্পনিক অর্ডার, কারও বাস্তব খাবারের জন্য অবদান!”\nআমি khabarasbena.site-এ ${formatPrice(contribution.amount_bdt)} অবদান রেখেছি।\nকাল্পনিক অর্ডারে বাস্তব মানবিকতা! 🍛❤️`;

  const handleDownload = async () => {
    if (!cardRef.current || isExporting) return;
    setIsExporting(true);

    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });

      const link = document.createElement('a');
      link.download = `khabar-asbe-na-contribution-${contribution.public_code}.png`;
      link.href = dataUrl;
      link.click();
      showToast('অবদানের অ্যাচিভমেন্ট কার্ড ডাউনলোড হয়েছে!', 'success');
    } catch {
      showToast('ছবি ডাউনলোড করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    if (!cardRef.current || isExporting) return;
    setIsExporting(true);

    try {
      if (navigator.share) {
        const blob = await toBlob(cardRef.current, { pixelRatio: 2 });
        if (blob && navigator.canShare && navigator.canShare({ files: [new File([blob], 'card.png', { type: 'image/png' })] })) {
          const file = new File([blob], `khabar-contribution-${contribution.public_code}.png`, { type: 'image/png' });
          await navigator.share({
            title: 'খাবার আসবে না — আমার যাচাইকৃত অবদান',
            text: shareText,
            files: [file],
          });
          showToast('সফলভাবে শেয়ার করা হয়েছে!', 'success');
          return;
        } else {
          await navigator.share({
            title: 'খাবার আসবে না — আমার যাচাইকৃত অবদান',
            text: shareText,
            url: window.location.origin,
          });
          showToast('শেয়ার করা হয়েছে!', 'success');
          return;
        }
      }

      // Fallback: Copy caption to clipboard
      await navigator.clipboard.writeText(shareText);
      setCopiedCaption(true);
      showToast('শেয়ার টেক্সট কপি করা হয়েছে!', 'info');
      setTimeout(() => setCopiedCaption(false), 2000);
    } catch {
      // User cancelled share
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-brand-primary fill-brand-primary/20" />
          <h4 className="font-extrabold text-base sm:text-lg text-main-text">
            আপনার অবদানের অ্যাচিভমেন্ট কার্ড
          </h4>
        </div>
        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
          যাচাইকৃত অবদান
        </span>
      </div>

      {/* Visual Achievement Card Canvas */}
      <div
        ref={cardRef}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 border-2 border-brand-primary/40 p-6 sm:p-8 shadow-warm-md text-main-text select-none"
      >
        {/* Decorative corner stamp */}
        <div className="absolute top-4 right-4 rotate-12 bg-white/90 backdrop-blur-xs border-2 border-emerald-500 text-emerald-700 font-extrabold text-[11px] px-3 py-1 rounded-xl shadow-xs flex items-center gap-1">
          <Heart className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
          <span>যাচাইকৃত</span>
        </div>

        {/* Brand header */}
        <div className="space-y-0.5 mb-6">
          <div className="font-black text-2xl sm:text-3xl tracking-tight text-main-text">
            খাবার আসবে না
          </div>
          <div className="text-xs sm:text-sm font-semibold text-brand-primary">
            কাল্পনিক অর্ডারে বাস্তব মানবিকতা
          </div>
        </div>

        {/* Big quote statement */}
        <blockquote className="my-5 text-lg sm:text-2xl font-black text-main-text leading-snug">
          “আমার কাল্পনিক অর্ডার, <br />
          <span className="text-brand-primary">কারও বাস্তব খাবারের জন্য অবদান!”</span>
        </blockquote>

        {/* Contribution Highlight Badge */}
        <div className="inline-flex items-baseline gap-2 bg-white/95 backdrop-blur-xs px-5 py-3 rounded-2xl border border-brand-primary/30 shadow-warm-xs my-3">
          <span className="text-xs sm:text-sm font-bold text-main-text/75">
            আমার যাচাইকৃত অবদান:
          </span>
          <span className="text-2xl sm:text-3xl font-black text-brand-primary">
            {formatPrice(contribution.amount_bdt)}
          </span>
        </div>

        {/* Supporter & Footer */}
        <div className="pt-6 mt-4 border-t border-brand-primary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-semibold text-main-text/75">
          <div>
            অবদানকারী: <strong className="text-main-text font-extrabold">{supporterName}</strong>
          </div>
          <div className="font-mono text-main-text-muted">
            khabarasbena.site
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Button
          variant="primary"
          size="md"
          onClick={handleDownload}
          disabled={isExporting}
          className="gap-2 shadow-warm-xs"
        >
          {isExporting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>কার্ড তৈরি হচ্ছে...</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              <span>ছবি ডাউনলোড করুন</span>
            </>
          )}
        </Button>

        <Button
          variant="outline"
          size="md"
          onClick={handleShare}
          disabled={isExporting}
          className="gap-2 bg-card-surface"
        >
          <Share2 className="w-4 h-4" />
          <span>বন্ধুদের সাথে শেয়ার করুন</span>
        </Button>

        {copiedCaption && (
          <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 animate-in fade-in">
            <Check className="w-4 h-4" />
            <span>ক্যাপশন কপি করা হয়েছে!</span>
          </span>
        )}
      </div>
    </div>
  );
};

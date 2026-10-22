import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Trophy,
  Heart,
  ShieldCheck,
  Share2,
  Utensils,
  ShoppingBag,
  Clock,
  MessageSquareQuote,
} from 'lucide-react';
import { api } from '../api/client';
import type { LeaderboardResponse, LeaderboardEntry } from '../types/api';
import { formatPrice, toBengaliNumber, formatBengaliDate } from '../utils/formatters';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { useToast } from '../context/ToastContext';

function formatRelativeBengali(isoString?: string | null): string {
  if (!isoString) return '';
  try {
    const d = new Date(isoString);
    const now = new Date();
    const diffSec = Math.floor((now.getTime() - d.getTime()) / 1000);
    if (diffSec < 60) return 'এইমাত্র';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${toBengaliNumber(diffMin)} মিনিট আগে`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${toBengaliNumber(diffHours)} ঘণ্টা আগে`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays <= 7) return `${toBengaliNumber(diffDays)} দিন আগে`;
    return formatBengaliDate(isoString);
  } catch {
    return formatBengaliDate(isoString);
  }
}

export const LeaderboardPage: React.FC = () => {
  const [sortOption, setSortOption] = useState<'highest' | 'recent'>('highest');
  const [timeframe, setTimeframe] = useState<'all' | 'month'>('all');
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const fetchLeaderboard = useCallback(
    async (selectedSort: 'highest' | 'recent', selectedTimeframe: 'all' | 'month') => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await api.getLeaderboard(selectedSort, selectedTimeframe, 'contributions');
        setData(res);
      } catch {
        setError('লিডারবোর্ড লোড করা সম্ভব হয়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchLeaderboard(sortOption, timeframe);
  }, [sortOption, timeframe, fetchLeaderboard]);

  const handleShare = async () => {
    const text =
      'খাবার আসবে না — অবদানের লিডারবোর্ড দেখুন! আপনার কাল্পনিক অর্ডার, কারও বাস্তব খাবার! 🍛❤️\nhttps://khabarasbena.com/leaderboard';
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'অবদানের লিডারবোর্ড — খাবার আসবে না',
          text,
          url: window.location.href,
        });
        showToast('লিডারবোর্ড লিঙ্ক শেয়ার করা হয়েছে!', 'success');
      } catch {
        // User dismissed
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast('লিডারবোর্ডের লিঙ্ক কপি করা হয়েছে!', 'success');
    }
  };

  const podiumEntries = data?.podium ?? [];
  const remainingEntries = data?.rankings ?? [];
  const allEntries: LeaderboardEntry[] = [...podiumEntries, ...remainingEntries];
  const totalEntries = allEntries.length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* 1. Header Section */}
      <div className="text-center space-y-3.5 max-w-2xl mx-auto">
        <Badge variant="primary" size="md">
          <Heart className="w-3.5 h-3.5 fill-brand-primary" />
          <span>খাদ্য সহায়তা তহবিল</span>
        </Badge>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-main-text tracking-tight">
          অবদানের লিডারবোর্ড
        </h1>

        <p className="text-base sm:text-lg font-bold text-brand-primary">
          আপনার কাল্পনিক অর্ডার, কারও বাস্তব খাবার!
        </p>

        <p className="text-xs sm:text-sm text-main-text-muted leading-relaxed">
          যারা কাল্পনিক অর্ডারের পাশাপাশি স্বেচ্ছায় অনুদান দিয়ে ক্ষুধার্ত মানুষের খাবারের সহায়তায় অংশ নিয়েছেন,
          তাদের আন্তরিক ধন্যবাদ ও সম্মাননা তালিকা।
        </p>
      </div>

      {/* 2. Top Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
        {/* Total Donations */}
        <div className="rounded-2xl bg-card-surface border border-border-muted p-4 sm:p-5 shadow-warm-sm flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-brand-primary/10 text-brand-primary flex items-center justify-center shrink-0">
            <Heart className="w-6 h-6 fill-brand-primary/20" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-main-text-muted">মোট সংগৃহীত অনুদান</div>
            <div className="text-xl sm:text-2xl font-black text-brand-primary truncate">
              {formatPrice(data?.total_verified_amount_bdt || 0)}
            </div>
            <div className="text-[11px] text-main-text-muted truncate">
              ১০০% অর্থ খাদ্য সহায়তায় যাবে
            </div>
          </div>
        </div>

        {/* Total Simulated Orders */}
        <div className="rounded-2xl bg-card-surface border border-border-muted p-4 sm:p-5 shadow-warm-sm flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-main-text-muted">মোট কাল্পনিক অর্ডার</div>
            <div className="text-xl sm:text-2xl font-black text-main-text truncate">
              {toBengaliNumber(data?.total_orders_count || 0)}টি
            </div>
            <div className="text-[11px] text-main-text-muted truncate">
              সিমুলেটরে প্লেস করা অর্ডার
            </div>
          </div>
        </div>
      </div>

      {/* 3. Filter Controls: Highest vs Recent Toggle & Timeframe */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
        {/* Toggle between Highest Donation vs Recent Donations */}
        <div className="inline-flex p-1.5 rounded-2xl bg-card-surface border border-border-muted shadow-2xs w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setSortOption('highest')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
              sortOption === 'highest'
                ? 'bg-brand-primary text-white shadow-xs'
                : 'text-main-text-muted hover:text-main-text'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>সর্বোচ্চ অবদান</span>
          </button>
          <button
            type="button"
            onClick={() => setSortOption('recent')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
              sortOption === 'recent'
                ? 'bg-brand-primary text-white shadow-xs'
                : 'text-main-text-muted hover:text-main-text'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>সাম্প্রতিক অবদান</span>
          </button>
        </div>

        {/* Timeframe Filter */}
        <div className="inline-flex p-1 rounded-xl bg-card-surface border border-border-muted text-xs self-center sm:self-auto">
          <button
            type="button"
            onClick={() => setTimeframe('all')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              timeframe === 'all'
                ? 'bg-main-text text-page-bg shadow-2xs'
                : 'text-main-text-muted hover:text-main-text'
            }`}
          >
            সর্বকালের
          </button>
          <button
            type="button"
            onClick={() => setTimeframe('month')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              timeframe === 'month'
                ? 'bg-main-text text-page-bg shadow-2xs'
                : 'text-main-text-muted hover:text-main-text'
            }`}
          >
            এই মাসে
          </button>
        </div>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="space-y-4">
          <LoadingSkeleton count={3} />
        </div>
      )}

      {/* Error state */}
      {!isLoading && error && (
        <ErrorState
          title="ডাটা লোড হয়নি"
          message={error}
          onRetry={() => fetchLeaderboard(sortOption, timeframe)}
        />
      )}

      {/* Empty state */}
      {!isLoading && !error && totalEntries === 0 && (
        <div className="text-center py-12 px-6 rounded-2xl bg-card-surface border border-border-muted shadow-warm-sm space-y-4 max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-600 mx-auto">
            <Trophy className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-extrabold text-main-text">
            এখনো কেউ অবদানের তালিকায় জায়গা করে নেননি। প্রথম হতে চান?
          </h3>
          <p className="text-xs sm:text-sm text-main-text-muted leading-relaxed">
            একটি কাল্পনিক অর্ডারে স্বেচ্ছায় মাত্র ১ টাকা বা নিজের ইচ্ছামতো অবদান রেখে বাস্তব খাবার সহায়তায় অংশ নিন!
          </p>
          <div className="pt-2">
            <Link to="/menu">
              <Button variant="primary" size="lg" className="gap-2 shadow-warm-xs">
                <Utensils className="w-4 h-4" />
                <span>প্রথম অবদান রাখুন</span>
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Content when data exists */}
      {!isLoading && !error && totalEntries > 0 && (
        <div className="space-y-8">
          {/* Unified Leaderboard List with Top 5 Highlighting */}
          <div className="rounded-2xl bg-card-surface border border-border-muted p-5 sm:p-6 shadow-warm-sm space-y-4">
            <div className="flex items-center justify-between border-b border-border-muted/60 pb-3">
              <h3 className="font-bold text-base sm:text-lg text-main-text">
                {sortOption === 'highest' ? 'শীর্ষ অবদানকারী তালিকা' : 'সাম্প্রতিক সকল অবদান'}
              </h3>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-page-bg border border-border-muted text-main-text-muted">
                {toBengaliNumber(allEntries.length)}টি রেকর্ড
              </span>
            </div>

            <div className="space-y-2.5">
              {allEntries.map((entry, idx) => {
                const isHighest = sortOption === 'highest';
                const isRank1 = isHighest && idx === 0;
                const isRank2 = isHighest && idx === 1;
                const isRank3 = isHighest && idx === 2;
                const isRank4 = isHighest && idx === 3;
                const isRank5 = isHighest && idx === 4;

                // Card container styling
                let cardStyle =
                  'bg-card-surface border-border-muted/60 hover:bg-page-bg/40 hover:border-border-muted';
                let rankBadgeStyle = 'bg-page-bg border-border-muted text-main-text font-bold';
                let amountStyle = 'text-brand-primary';

                if (isRank1) {
                  cardStyle =
                    'bg-gradient-to-r from-amber-500/10 via-amber-100/30 to-card-surface border-amber-400/80 shadow-warm-xs ring-1 ring-amber-400/30';
                  rankBadgeStyle =
                    'bg-amber-400 text-amber-950 border-amber-400 font-black shadow-2xs';
                  amountStyle = 'text-amber-600 sm:text-xl font-black';
                } else if (isRank2) {
                  cardStyle =
                    'bg-gradient-to-r from-slate-200/50 via-slate-100/20 to-card-surface border-slate-300 shadow-warm-xs ring-1 ring-slate-300/40';
                  rankBadgeStyle =
                    'bg-slate-200 text-slate-800 border-slate-300 font-black';
                  amountStyle = 'text-brand-primary font-black';
                } else if (isRank3) {
                  cardStyle =
                    'bg-gradient-to-r from-amber-700/10 via-amber-100/20 to-card-surface border-amber-600/30 shadow-warm-xs ring-1 ring-amber-600/20';
                  rankBadgeStyle =
                    'bg-amber-100 text-amber-900 border-amber-300 font-black';
                  amountStyle = 'text-brand-primary font-black';
                } else if (isRank4 || isRank5) {
                  cardStyle =
                    'bg-brand-primary/[0.03] border-brand-primary/25 shadow-2xs';
                  rankBadgeStyle =
                    'bg-brand-primary/10 text-brand-primary border-brand-primary/20 font-bold';
                  amountStyle = 'text-brand-primary font-black';
                }

                return (
                  <div
                    key={`${entry.rank}-${entry.display_name}-${idx}`}
                    className={`p-3.5 sm:p-4 rounded-xl border transition-all space-y-2.5 ${cardStyle}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      {/* Left: Rank & Donor Info */}
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-9 h-9 rounded-full border text-xs sm:text-sm flex items-center justify-center shrink-0 ${rankBadgeStyle}`}
                        >
                          {toBengaliNumber(entry.rank)}
                        </span>
                        <div className="min-w-0 space-y-0.5">
                          <div className="font-extrabold text-sm sm:text-base text-main-text truncate">
                            {entry.display_name}
                          </div>
                          {entry.verified_at && (
                            <div className="text-xs text-main-text-muted">
                              {formatRelativeBengali(entry.verified_at)}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right: Amount */}
                      <div className="text-right shrink-0">
                        <div className={`text-base sm:text-lg font-black ${amountStyle}`}>
                          {formatPrice(entry.total_amount_bdt)}
                        </div>
                      </div>
                    </div>

                    {/* Donor Note Display (if exists) */}
                    {entry.donor_note && (
                      <div className="ml-12 p-2.5 sm:p-3 rounded-xl bg-card-surface/90 border border-border-muted/60 text-xs sm:text-sm text-main-text/85 italic flex items-start gap-2 leading-relaxed shadow-2xs">
                        <MessageSquareQuote className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                        <span className="font-medium">“{entry.donor_note}”</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Privacy Guarantee & Share Footer */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-page-bg/70 border border-border-muted text-xs leading-relaxed">
            <div className="flex items-center gap-2 text-main-text/80">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                <strong>গোপনীয়তার অঙ্গীকার:</strong> কোনো ব্যক্তিগত ফোন নম্বর বা সংবেদনশীল লেনদেন তথ্য
                পাবলিকলি প্রকাশ করা হয় না।
              </span>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleShare}
              className="gap-2 bg-card-surface shrink-0"
            >
              <Share2 className="w-4 h-4" />
              <span>লিডারবোর্ড শেয়ার করুন</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

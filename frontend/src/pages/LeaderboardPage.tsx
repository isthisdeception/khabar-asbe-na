import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  ShieldCheck,
  Share2,
  Utensils,
  ShoppingBag,
  Clock,
  MessageSquareQuote,
  RefreshCw,
  ExternalLink,
  User,
  UserCheck,
  Trophy,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { api } from '../api/client';
import type { LeaderboardResponse, LeaderboardEntry } from '../types/api';
import { toBengaliNumber, formatBengaliDate } from '../utils/formatters';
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
  const [sortOption, setSortOption] = useState<'recent' | 'highest'>('recent');
  const [timeframe, setTimeframe] = useState<'all' | 'month'>('all');
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const fetchLeaderboard = useCallback(
    async (selectedSort: 'recent' | 'highest', selectedTimeframe: 'all' | 'month', showRefreshToast = false) => {
      if (showRefreshToast) setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);

      try {
        const res = await api.getLeaderboard(selectedSort, selectedTimeframe, 'contributions');
        setData(res);
        if (showRefreshToast) {
          showToast('লিডারবোর্ড সফলভাবে আপডেট করা হয়েছে!', 'success');
        }
      } catch {
        setError('লিডারবোর্ড লোড করা সম্ভব হয়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    fetchLeaderboard(sortOption, timeframe);
  }, [sortOption, timeframe, fetchLeaderboard]);

  const handleManualRefresh = () => {
    fetchLeaderboard(sortOption, timeframe, true);
  };

  const handleShare = async () => {
    const text =
      'খাবার আসবে না — অর্ডার ও অনুদানের লাইভ বোর্ড! আপনার প্রতিটি কাল্পনিক অর্ডারে ৫ পয়সা খাদ্য সহায়তায় জমা হয়! 🍛❤️\nhttps://khabarasbena.com/leaderboard';
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'অর্ডার ও অনুদানের লাইভ বোর্ড — খাবার আসবে না',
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

  const PAGE_SIZE = 20;
  const [currentPage, setCurrentPage] = useState<number>(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [sortOption, timeframe]);

  const podiumEntries = data?.podium ?? [];
  const remainingEntries = data?.rankings ?? [];
  const allEntries: LeaderboardEntry[] = [...podiumEntries, ...remainingEntries];
  const totalEntries = allEntries.length;

  const totalPages = Math.max(1, Math.ceil(totalEntries / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedEntries = allEntries.slice(startIndex, startIndex + PAGE_SIZE);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    const element = document.getElementById('leaderboard-orders-list');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const totalOrders = data?.total_orders_count || 0;
  const totalDonationBdt = (data?.total_donation_amount_bdt || 0).toFixed(2);
  const totalCreditedOrders = data?.total_credited_orders_count || 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* 1. Header Section */}
      <div className="text-center space-y-3.5 max-w-2xl mx-auto">
        <Badge variant="primary" size="md">
          <Heart className="w-3.5 h-3.5 fill-brand-primary" />
          <span>খাদ্য সহায়তা তহবিল লাইভ ফিড</span>
        </Badge>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-main-text tracking-tight">
          অর্ডার ও অনুদানের লাইভ বোর্ড
        </h1>

        <p className="text-base sm:text-lg font-bold text-brand-primary">
          আপনার প্রতিটি কাল্পনিক অর্ডারে আমাদের পক্ষ থেকে ৫ পয়সা দান!
        </p>

        <p className="text-xs sm:text-sm text-main-text-muted leading-relaxed">
          খাবার যথারীতি আসবে না, কিন্তু আপনার প্রতিটি ইউনিক ফান অর্ডারের জন্য অসহায় ক্ষুধার্ত মানুষের খাদ্য তহবিলে
          উদ্যোক্তার পক্ষ থেকে বাস্তব অনুদান যুক্ত হচ্ছে।
        </p>
      </div>

      {/* 2. Top Summary Stat Cards: Total Orders, Unique Eligible Orders & Total Donation */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
        {/* Card 1: Total Orders Count */}
        <div className="rounded-2xl bg-card-surface border border-border-muted p-4 sm:p-5 shadow-warm-sm flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-main-text-muted">মোট কাল্পনিক অর্ডার</div>
            <div className="text-xl sm:text-2xl font-black text-main-text truncate">
              {toBengaliNumber(totalOrders)}টি
            </div>
            <div className="text-[11px] text-main-text-muted truncate">
              সব ভিজিটরের প্লেস করা মোট অর্ডার
            </div>
          </div>
        </div>

        {/* Card 2: Unique Eligible Orders Count */}
        <div className="rounded-2xl bg-card-surface border border-border-muted p-4 sm:p-5 shadow-warm-sm flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
            <UserCheck className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-main-text-muted">ইউনিক অনুদানযোগ্য অর্ডার</div>
            <div className="text-xl sm:text-2xl font-black text-blue-600 truncate">
              {toBengaliNumber(totalCreditedOrders)}টি
            </div>
            <div className="text-[11px] text-blue-700/80 font-medium truncate">
              স্প্যামমুক্ত প্রতিটি ইউনিক ব্যক্তি
            </div>
          </div>
        </div>

        {/* Card 3: Total Donations Amount */}
        <div className="rounded-2xl bg-card-surface border border-border-muted p-4 sm:p-5 shadow-warm-sm flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
            <Heart className="w-6 h-6 fill-emerald-500/20" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-main-text-muted">তহবিলে মোট অনুদান</div>
            <div className="text-xl sm:text-2xl font-black text-emerald-600 truncate">
              ৳{toBengaliNumber(totalDonationBdt)}
            </div>
            <div className="text-[11px] text-emerald-700 font-semibold truncate">
              {toBengaliNumber(totalCreditedOrders)} ইউনিক × ০.০৫ ৳
            </div>
          </div>
        </div>
      </div>

      {/* 2.1 Transparency & Calculation Formula Banner */}
      <div className="rounded-2xl bg-page-bg/90 border border-border-muted p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <div className="font-extrabold text-main-text text-xs sm:text-sm flex items-center gap-2">
              <span>হিসাবের শতভাগ স্বচ্ছতা ও স্প্যাম সুরক্ষা নীতিমালা</span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                ১০০% উন্মুক্ত হিসাব
              </span>
            </div>
            <p className="text-main-text-muted leading-relaxed max-w-2xl">
              যে কেউ যতবার খুশি ফান অর্ডার করতে পারেন—সবগুলোই <strong>মোট কাল্পনিক অর্ডার</strong> হিসেবে কাউন্ট হবে। তবে তহবিল যেন স্প্যাম বা কোনো বটের কারণে অপচয় না হয়, তাই উদ্যোক্তার অর্থ থেকে খাদ্য তহবিলে শুধুমাত্র প্রতিটি <strong>ইউনিক অর্ডারের জন্য ০.০৫ ৳</strong> অনুদান যোগ হয় (<span className="font-mono text-emerald-700 font-bold">{toBengaliNumber(totalCreditedOrders)} ইউনিক অর্ডার × ০.০৫ ৳ = ৳{toBengaliNumber(totalDonationBdt)}</span>)।
            </p>
          </div>
        </div>
        <a
          href="https://www.facebook.com/me.assaduzzaman"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-card-surface hover:bg-page-bg border border-border-muted text-xs font-bold text-main-text shrink-0 shadow-2xs hover:shadow-xs transition-all"
        >
          <span>খাবার বিতরণের লাইভ আপডেট</span>
          <ExternalLink className="w-3.5 h-3.5 text-main-text-muted" />
        </a>
      </div>

      {/* 3. Filter Controls & Live Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
        {/* Toggle between Recent Orders vs Highest Orders */}
        <div className="inline-flex p-1.5 rounded-2xl bg-card-surface border border-border-muted shadow-2xs w-full sm:w-auto">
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
            <span>সর্বশেষ অর্ডারসমূহ</span>
          </button>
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
            <span>শীর্ষ ফান অর্ডার</span>
          </button>
        </div>

        {/* Right Action Buttons: Refresh & Share */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={isRefreshing || isLoading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-card-surface border border-border-muted text-xs font-bold text-main-text-muted hover:text-main-text transition-colors disabled:opacity-50"
            title="লাইভ রিফ্রেশ করুন"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-brand-primary' : ''}`} />
            <span>রিফ্রেশ</span>
          </button>

          {/* Timeframe Filter */}
          <div className="inline-flex p-1 rounded-xl bg-card-surface border border-border-muted text-xs">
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
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-extrabold text-main-text">
            এখনো কোনো অর্ডার রেকর্ড হয়নি। প্রথম হতে চান?
          </h3>
          <p className="text-xs sm:text-sm text-main-text-muted leading-relaxed">
            একটি কাল্পনিক খাবার অর্ডার করুন! আপনার অর্ডারের জন্য আমাদের পক্ষ থেকে ৫ পয়সা দান ফান্ডে জমা হবে।
          </p>
          <div className="pt-2">
            <Link to="/menu">
              <Button variant="primary" size="lg" className="gap-2 shadow-warm-xs">
                <Utensils className="w-4 h-4" />
                <span>প্রথম অর্ডার প্লেস করুন</span>
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Content when data exists */}
      {!isLoading && !error && totalEntries > 0 && (
        <div className="space-y-8">
          {/* Order & Donation Cards List */}
          <div
            id="leaderboard-orders-list"
            className="rounded-2xl bg-card-surface border border-border-muted p-5 sm:p-6 shadow-warm-sm space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border-muted/60 pb-3">
              <div>
                <h3 className="font-bold text-base sm:text-lg text-main-text">
                  {sortOption === 'recent' ? 'সর্বশেষ অর্ডার ও অনুদানের লাইভ ফিড' : 'শীর্ষ ফান অর্ডার তালিকা'}
                </h3>
                <p className="text-xs text-main-text-muted mt-0.5">
                  সর্বশেষ কে অর্ডার করেছেন এবং তার অর্ডারে অনুদান জমা হয়েছে কি না তা নিচে দেখুন
                </p>
              </div>
              <div className="flex items-center gap-2 self-start sm:self-center">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-page-bg border border-border-muted text-main-text-muted shrink-0">
                  {totalPages > 1
                    ? `পৃষ্ঠা ${toBengaliNumber(safePage)} / ${toBengaliNumber(totalPages)} (মোট ${toBengaliNumber(totalEntries)}টি)`
                    : `${toBengaliNumber(totalEntries)}টি অর্ডার`}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              {paginatedEntries.map((entry, idx) => {
                const isRecent = sortOption === 'recent';

                return (
                  <div
                    key={`${entry.rank}-${entry.display_name}-${startIndex + idx}`}
                    className="p-4 sm:p-4.5 rounded-xl border border-border-muted/70 bg-card-surface hover:bg-page-bg/40 hover:border-border-muted transition-all space-y-2.5 shadow-2xs"
                  >
                    {/* Header: Name on Left, Time on Right */}
                    <div className="flex items-center justify-between gap-3">
                      {/* Left: Avatar & Name */}
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-brand-primary/10 text-brand-primary border border-brand-primary/20 flex items-center justify-center shrink-0">
                          {isRecent ? (
                            <User className="w-4 h-4" />
                          ) : (
                            <span className="text-xs font-black">{toBengaliNumber(entry.rank)}</span>
                          )}
                        </div>

                        <div className="font-extrabold text-sm sm:text-base text-main-text truncate">
                          {entry.display_name}
                        </div>
                      </div>

                      {/* Right: Time (কতক্ষণ আগে) */}
                      {entry.verified_at && (
                        <div className="text-xs text-main-text-muted font-medium flex items-center gap-1.5 shrink-0">
                          <Clock className="w-3.5 h-3.5 text-main-text-muted/70" />
                          <span>{formatRelativeBengali(entry.verified_at)}</span>
                        </div>
                      )}
                    </div>

                    {/* Customer Note / মনের কথা (if provided) */}
                    {entry.donor_note && (
                      <div className="sm:ml-12 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs sm:text-sm text-main-text italic flex items-start gap-2.5 leading-relaxed shadow-2xs">
                        <MessageSquareQuote className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                        <span className="font-medium">“{entry.donor_note}”</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Pagination Controls (shown when totalEntries > PAGE_SIZE) */}
            {totalPages > 1 && (
              <div className="pt-4 border-t border-border-muted/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <div className="text-main-text-muted text-xs">
                  দেখানো হচ্ছে {toBengaliNumber(startIndex + 1)} থেকে{' '}
                  {toBengaliNumber(Math.min(startIndex + PAGE_SIZE, totalEntries))} (মোট{' '}
                  {toBengaliNumber(totalEntries)}টি অর্ডারের মধ্যে)
                </div>

                <div className="flex items-center gap-1.5 flex-wrap justify-center">
                  {/* Previous Button */}
                  <button
                    type="button"
                    onClick={() => handlePageChange(safePage - 1)}
                    disabled={safePage === 1}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-border-muted bg-card-surface hover:bg-page-bg disabled:opacity-40 disabled:cursor-not-allowed font-bold text-main-text transition-all"
                    aria-label="পূর্ববর্তী পৃষ্ঠা"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>পূর্ববর্তী</span>
                  </button>

                  {/* Page Number Buttons */}
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
                    // Smart windowing if totalPages > 7
                    if (
                      totalPages > 7 &&
                      pageNum !== 1 &&
                      pageNum !== totalPages &&
                      Math.abs(pageNum - safePage) > 1
                    ) {
                      if (pageNum === 2 || pageNum === totalPages - 1) {
                        return (
                          <span key={`ellipsis-${pageNum}`} className="px-1 text-main-text-muted">
                            ...
                          </span>
                        );
                      }
                      return null;
                    }

                    const isCurrent = pageNum === safePage;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => handlePageChange(pageNum)}
                        className={`w-8 h-8 rounded-xl text-xs font-bold transition-all ${
                          isCurrent
                            ? 'bg-brand-primary text-white shadow-xs'
                            : 'bg-card-surface border border-border-muted text-main-text hover:bg-page-bg'
                        }`}
                      >
                        {toBengaliNumber(pageNum)}
                      </button>
                    );
                  })}

                  {/* Next Button */}
                  <button
                    type="button"
                    onClick={() => handlePageChange(safePage + 1)}
                    disabled={safePage === totalPages}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-border-muted bg-card-surface hover:bg-page-bg disabled:opacity-40 disabled:cursor-not-allowed font-bold text-main-text transition-all"
                    aria-label="পরবর্তী পৃষ্ঠা"
                  >
                    <span>পরবর্তী</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Assaduzzaman Creator & Facebook Follow Banner */}
          <div className="rounded-2xl bg-gradient-to-r from-blue-600/10 via-brand-primary/10 to-indigo-600/10 border border-blue-500/20 p-5 sm:p-6 shadow-warm-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">
                <span>উদ্যোক্তা ও তহবিল সমন্বয়কারী</span>
              </div>
              <h4 className="text-base sm:text-lg font-black text-main-text">
                উদ্যোগে: Assaduzzaman
              </h4>
              <p className="text-xs text-main-text-muted leading-relaxed max-w-xl">
                আপনার কাল্পনিক অর্ডারের বিপরীতে ৫ পয়সা অনুদানের নিয়মিত আপডেট, স্বচ্ছ রিপোর্ট ও খাবার বিতরণের ভিডিও দেখতে
                আমার ফেসবুক প্রোফাইলে ফলো করতে পারেন।
              </p>
            </div>
            <a
              href="https://www.facebook.com/me.assaduzzaman"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-warm-xs shrink-0 transition-transform hover:scale-[1.02]"
            >
              <span>ফেসবুক প্রোফাইল</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          {/* Privacy Guarantee & Share Footer */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-page-bg/70 border border-border-muted text-xs leading-relaxed">
            <div className="flex items-center gap-2 text-main-text/80">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                <strong>স্বচ্ছতার অঙ্গীকার:</strong> কোনো ব্যক্তিগত তথ্য বা ফোন নম্বর সংগ্রহ করা হয় না। প্রতিটি অর্ডারের বিপরীতে
                ৫ পয়সা স্বয়ংক্রিয়ভাবে অনুদান তহবিলে গণনা করা হয়।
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

import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Heart,
  ShieldCheck,
  Utensils,
  ShoppingBag,
  Clock,
  MessageSquareQuote,
  RefreshCw,
  ExternalLink,
  User,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  MapPin,
  TrendingUp,
  HeartHandshake,
  Receipt,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../api/client';
import type { LeaderboardResponse, LeaderboardEntry, TransparencyStats } from '../types/api';
import { toBengaliNumber, formatBengaliDate, formatPrice } from '../utils/formatters';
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
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get('tab') === 'transparency' ? 'transparency' : 'feed') as
    | 'feed'
    | 'transparency';

  const [leaderboardData, setLeaderboardData] = useState<LeaderboardResponse | null>(null);
  const [transparencyStats, setTransparencyStats] = useState<TransparencyStats | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const handleTabChange = (newTab: 'feed' | 'transparency') => {
    if (newTab === 'transparency') {
      setSearchParams({ tab: 'transparency' });
    } else {
      setSearchParams({});
    }
  };

  const fetchData = useCallback(
    async (showRefreshToast = false) => {
      if (showRefreshToast) setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);

      try {
        const [lbRes, transRes] = await Promise.all([
          api.getLeaderboard('recent', 'all', 'contributions'),
          api.getTransparencyData().catch(() => null),
        ]);
        setLeaderboardData(lbRes);
        if (transRes) setTransparencyStats(transRes);

        if (showRefreshToast) {
          showToast('লাইভ বোর্ড সফলভাবে আপডেট করা হয়েছে!', 'success');
        }
      } catch {
        setError('ডাটা লোড করা সম্ভব হয়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleManualRefresh = () => {
    fetchData(true);
  };

  // Pagination for live orders feed
  const PAGE_SIZE = 20;
  const [currentPage, setCurrentPage] = useState<number>(1);

  const podiumEntries = leaderboardData?.podium ?? [];
  const remainingEntries = leaderboardData?.rankings ?? [];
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

  const totalOrders = leaderboardData?.total_orders_count || 0;
  const totalDonationBdt = (leaderboardData?.total_donation_amount_bdt || 0).toFixed(2);
  const totalCreditedOrders = leaderboardData?.total_credited_orders_count || 0;
  const totalDonatedBdt = transparencyStats?.total_donated_bdt || 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* 1. Header Section */}
      <div className="text-center space-y-3.5 max-w-2xl mx-auto">
        <Badge variant="primary" size="md">
          <Heart className="w-3.5 h-3.5 fill-brand-primary" />
          <span>খাদ্য সহায়তা তহবিল ও স্বচ্ছতা বোর্ড</span>
        </Badge>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-main-text tracking-tight">
          অর্ডার ও অনুদানের স্বচ্ছ লাইভ বোর্ড
        </h1>

        <p className="text-base sm:text-lg font-bold text-brand-primary">
          আপনার প্রতিটি কাল্পনিক অর্ডারে আমাদের পক্ষ থেকে ৫ পয়সা দান!
        </p>

        <p className="text-xs sm:text-sm text-main-text-muted leading-relaxed">
          খাবার যথারীতি আসবে না, কিন্তু আপনার প্রতিটি ইউনিক ফান অর্ডারের বিপরীতে অসহায় মানুষের খাদ্য তহবিলে
          উদ্যোক্তার পক্ষ থেকে বাস্তব অর্থ জমা হচ্ছে এবং এর পুঙ্খানুপুঙ্খ হিসাব সবার জন্য উন্মুক্ত।
        </p>
      </div>

      {/* 2. Top Summary Stat Cards: 4 Key Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Total Orders Count */}
        <div className="rounded-2xl bg-card-surface border border-border-muted p-4 sm:p-5 shadow-warm-sm flex items-center gap-3">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] sm:text-xs font-semibold text-main-text-muted truncate">
              মোট কাল্পনিক অর্ডার
            </div>
            <div className="text-lg sm:text-xl font-black text-main-text truncate">
              {toBengaliNumber(totalOrders)}টি
            </div>
          </div>
        </div>

        {/* Card 2: Unique Eligible Orders Count */}
        <div className="rounded-2xl bg-card-surface border border-border-muted p-4 sm:p-5 shadow-warm-sm flex items-center gap-3">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] sm:text-xs font-semibold text-main-text-muted truncate">
              ইউনিক দানযোগ্য
            </div>
            <div className="text-lg sm:text-xl font-black text-blue-600 truncate">
              {toBengaliNumber(totalCreditedOrders)}টি
            </div>
          </div>
        </div>

        {/* Card 3: Total Fund Raised */}
        <div className="rounded-2xl bg-card-surface border border-border-muted p-4 sm:p-5 shadow-warm-sm flex items-center gap-3">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
            <Heart className="w-5 h-5 fill-emerald-500/20" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] sm:text-xs font-semibold text-main-text-muted truncate">
              তহবিলে জমাকৃত
            </div>
            <div className="text-lg sm:text-xl font-black text-emerald-600 truncate">
              ৳{toBengaliNumber(totalDonationBdt)}
            </div>
          </div>
        </div>

        {/* Card 4: Total Food Donated */}
        <div className="rounded-2xl bg-card-surface border border-border-muted p-4 sm:p-5 shadow-warm-sm flex items-center gap-3">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center shrink-0">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] sm:text-xs font-semibold text-main-text-muted truncate">
              বাস্তবে বিতরণকৃত
            </div>
            <div className="text-lg sm:text-xl font-black text-rose-600 truncate">
              {formatPrice(totalDonatedBdt)}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Navigation Sub-Tabs Switcher */}
      <div className="flex items-center justify-center pt-1">
        <div className="inline-flex p-1.5 rounded-2xl bg-card-surface border border-border-muted shadow-warm-xs gap-1.5 max-w-full overflow-x-auto">
          <button
            type="button"
            onClick={() => handleTabChange('feed')}
            className={`flex items-center gap-2 px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              activeTab === 'feed'
                ? 'bg-brand-primary text-white shadow-xs'
                : 'text-main-text-muted hover:text-main-text hover:bg-page-bg'
            }`}
          >
            <Utensils className="w-4 h-4" />
            <span>লাইভ অর্ডার ফিড</span>
            <span
              className={`text-[10px] sm:text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                activeTab === 'feed'
                  ? 'bg-white/20 text-white'
                  : 'bg-page-bg border border-border-muted text-main-text-muted'
              }`}
            >
              {toBengaliNumber(totalEntries)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('transparency')}
            className={`flex items-center gap-2 px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              activeTab === 'transparency'
                ? 'bg-brand-primary text-white shadow-xs'
                : 'text-main-text-muted hover:text-main-text hover:bg-page-bg'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>খাদ্য বিতরণের হিসাব ও স্বচ্ছতা</span>
            <span
              className={`text-[10px] sm:text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                activeTab === 'transparency'
                  ? 'bg-white/20 text-white'
                  : 'bg-page-bg border border-border-muted text-main-text-muted'
              }`}
            >
              {toBengaliNumber(transparencyStats?.donations?.length ?? 0)}
            </span>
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
          onRetry={() => fetchData(false)}
        />
      )}

      {/* Loaded Content */}
      {!isLoading && !error && (
        <>
          {/* ========================================================================= */}
          {/* TAB 1: LIVE ORDERS FEED                                                  */}
          {/* ========================================================================= */}
          {activeTab === 'feed' && (
            <div className="space-y-6">
              {/* Spam Policy Banner */}
              <div className="rounded-2xl bg-page-bg/90 border border-border-muted p-4 sm:p-5 flex items-start gap-3 text-xs">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <div className="font-extrabold text-main-text text-xs sm:text-sm">
                    স্প্যাম সুরক্ষা ও দান নীতিমালা
                  </div>
                  <p className="text-main-text-muted leading-relaxed">
                    যে কেউ যতবার খুশি ফান অর্ডার করতে পারেন—সবগুলোই <strong>মোট কাল্পনিক অর্ডার</strong> হিসেবে কাউন্ট হবে। তবে তহবিল যেন স্প্যাম বা কোনো বটের কারণে অপচয় না হয়, তাই তহবিলে শুধুমাত্র প্রতিটি <strong>ইউনিক অর্ডারের জন্য ০.০৫ ৳</strong> অনুদান যোগ করা হবে ইনশাআল্লাহ।
                  </p>
                </div>
              </div>

              {/* Live Refresh Action */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-base sm:text-lg text-main-text">
                    সর্বশেষ অর্ডার ও অনুদানের লাইভ ফিড
                  </h3>
                  <p className="text-xs text-main-text-muted mt-0.5">
                    সাম্প্রতিক কোন জেলা থেকে কে অর্ডার করেছেন এবং তাদের মনের কথা নিচে দেখুন
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleManualRefresh}
                  disabled={isRefreshing || isLoading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-card-surface border border-border-muted text-xs font-bold text-main-text-muted hover:text-main-text hover:border-border-muted shadow-2xs hover:shadow-xs transition-all disabled:opacity-50 shrink-0"
                  title="লাইভ রিফ্রেশ করুন"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-brand-primary' : ''}`}
                  />
                  <span>রিফ্রেশ</span>
                </button>
              </div>

              {/* Empty state if no orders */}
              {totalEntries === 0 ? (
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
                    <Link to="/food">
                      <Button variant="primary" size="lg" className="gap-2 shadow-warm-xs">
                        <Utensils className="w-4 h-4" />
                        <span>প্রথম অর্ডার প্লেস করুন</span>
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : (
                /* Orders List */
                <div
                  id="leaderboard-orders-list"
                  className="rounded-2xl bg-card-surface border border-border-muted p-4 sm:p-6 shadow-warm-sm space-y-4"
                >
                  <div className="space-y-3">
                    {paginatedEntries.map((entry, idx) => (
                      <div
                        key={`${entry.rank}-${entry.display_name}-${startIndex + idx}`}
                        className="p-3.5 sm:p-4 rounded-xl border border-border-muted/70 bg-card-surface hover:bg-page-bg/40 hover:border-border-muted transition-all space-y-2 shadow-2xs"
                      >
                        {/* Header: Name on Left, Time on Right */}
                        <div className="flex items-center justify-between gap-3">
                          {/* Left: Avatar & Name */}
                          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-brand-primary/10 text-brand-primary border border-brand-primary/20 flex items-center justify-center shrink-0">
                              <User className="w-4 h-4" />
                            </div>

                            <div className="flex items-center gap-2 flex-wrap min-w-0">
                              <div className="font-extrabold text-xs sm:text-sm text-main-text truncate">
                                {entry.display_name}
                              </div>
                              {entry.district && (
                                <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold text-main-text-muted px-2 py-0.5 rounded-md bg-page-bg border border-border-muted/70 shrink-0">
                                  <MapPin className="w-2.5 h-2.5 text-brand-primary" />
                                  <span>{entry.district}</span>
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Right: Time (কতক্ষণ আগে) */}
                          {entry.verified_at && (
                            <div className="text-[11px] sm:text-xs text-main-text-muted font-medium flex items-center gap-1 shrink-0">
                              <Clock className="w-3 h-3 text-main-text-muted/70" />
                              <span>{formatRelativeBengali(entry.verified_at)}</span>
                            </div>
                          )}
                        </div>

                        {/* Customer Note / মনের কথা (if provided) */}
                        {entry.donor_note && (
                          <div className="sm:ml-11 p-2.5 sm:p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs sm:text-sm text-main-text italic flex items-start gap-2 leading-relaxed shadow-2xs">
                            <MessageSquareQuote className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-brand-primary shrink-0 mt-0.5" />
                            <span className="font-medium">“{entry.donor_note}”</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Pagination Controls */}
                  {totalPages > 1 && (
                    <div className="pt-4 border-t border-border-muted/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                      <div className="text-main-text-muted text-[11px] sm:text-xs">
                        দেখানো হচ্ছে {toBengaliNumber(startIndex + 1)} থেকে{' '}
                        {toBengaliNumber(Math.min(startIndex + PAGE_SIZE, totalEntries))} (মোট{' '}
                        {toBengaliNumber(totalEntries)}টি অর্ডারের মধ্যে)
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap justify-center">
                        <button
                          type="button"
                          onClick={() => handlePageChange(safePage - 1)}
                          disabled={safePage === 1}
                          className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl border border-border-muted bg-card-surface hover:bg-page-bg disabled:opacity-40 disabled:cursor-not-allowed font-bold text-main-text transition-all"
                          aria-label="পূর্ববর্তী পৃষ্ঠা"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                          <span>পূর্ববর্তী</span>
                        </button>

                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
                          if (
                            totalPages > 7 &&
                            pageNum !== 1 &&
                            pageNum !== totalPages &&
                            Math.abs(pageNum - safePage) > 1
                          ) {
                            if (pageNum === 2 || pageNum === totalPages - 1) {
                              return (
                                <span
                                  key={`ellipsis-${pageNum}`}
                                  className="px-1 text-main-text-muted"
                                >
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
                              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl text-xs font-bold transition-all ${
                                isCurrent
                                  ? 'bg-brand-primary text-white shadow-xs'
                                  : 'bg-card-surface border border-border-muted text-main-text hover:bg-page-bg'
                              }`}
                            >
                              {toBengaliNumber(pageNum)}
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          onClick={() => handlePageChange(safePage + 1)}
                          disabled={safePage === totalPages}
                          className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl border border-border-muted bg-card-surface hover:bg-page-bg disabled:opacity-40 disabled:cursor-not-allowed font-bold text-main-text transition-all"
                          aria-label="পরবর্তী পৃষ্ঠা"
                        >
                          <span>পরবর্তী</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 2: TRANSPARENCY & DISTRIBUTION AUDIT                                 */}
          {/* ========================================================================= */}
          {activeTab === 'transparency' && (
            <div className="space-y-8">
              {/* 3 Metrics Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                {/* Card 1: মোট সংগৃহীত / তহবিল */}
                <div className="rounded-2xl bg-card-surface border-2 border-brand-primary/20 p-5 sm:p-6 shadow-warm-sm space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary mb-2">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-main-text-muted uppercase tracking-wider block">
                    মোট সংগৃহীত তহবিল
                  </span>
                  <div className="text-2xl sm:text-3xl font-black text-main-text">
                    ৳{toBengaliNumber(totalDonationBdt)}
                  </div>
                  <p className="text-[11px] text-main-text-muted">
                    {toBengaliNumber(totalCreditedOrders)}টি ইউনিক অর্ডারের বিপরীতে উদ্যোক্তার দান
                  </p>
                </div>

                {/* Card 2: বাস্তবে দান করা হয়েছে */}
                <div className="rounded-2xl bg-card-surface border-2 border-emerald-500/20 p-5 sm:p-6 shadow-warm-sm space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 mb-2">
                    <HeartHandshake className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-main-text-muted uppercase tracking-wider block">
                    বাস্তবে দান করা হয়েছে
                  </span>
                  <div className="text-2xl sm:text-3xl font-black text-emerald-700">
                    {formatPrice(totalDonatedBdt)}
                  </div>
                  <p className="text-[11px] text-emerald-800/80">
                    প্রমাণপত্রসহ প্রকাশিত মোট বিতরণকৃত খাবার
                  </p>
                </div>

                {/* Card 3: এখনো বিতরণ বাকি */}
                <div className="rounded-2xl bg-card-surface border-2 border-amber-500/20 p-5 sm:p-6 shadow-warm-sm space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600 mb-2">
                    <Clock className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-main-text-muted uppercase tracking-wider block">
                    পরবর্তী বিতরণের জন্য জমা
                  </span>
                  <div className="text-2xl sm:text-3xl font-black text-amber-700">
                    {formatPrice(
                      Math.max(
                        0,
                        (leaderboardData?.total_donation_amount_bdt || 0) - totalDonatedBdt
                      )
                    )}
                  </div>
                  <p className="text-[11px] text-amber-800/80">
                    পরবর্তী খাদ্য বিতরণ কর্মসূচির জন্য সংরক্ষিত তহবিল
                  </p>
                </div>
              </div>

              {/* Transparency Principles Banner */}
              <div className="rounded-2xl bg-page-bg/80 border border-border-muted p-5 sm:p-7 space-y-4">
                <h3 className="font-extrabold text-base sm:text-lg text-main-text flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>আমাদের স্বচ্ছতা ও জবাবদিহিতা নীতিমালা</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs sm:text-sm text-main-text/85 leading-relaxed">
                  <div className="p-3.5 sm:p-4 rounded-xl bg-card-surface border border-border-muted/60 space-y-1">
                    <strong className="text-main-text block font-bold">
                      ১. শতভাগ অর্থ কেবল মানুষের খাদ্যে:
                    </strong>
                    <span>
                      প্রজেক্টের কোনো পরিচালন ব্যয় বা ফি এর সাথে যুক্ত নয়। জমাকৃত তহবিলের প্রতিটি পয়সা সরাসরি ক্ষুধার্ত মানুষের খাবারের জন্য ব্যয় হয়।
                    </span>
                  </div>
                  <div className="p-3.5 sm:p-4 rounded-xl bg-card-surface border border-border-muted/60 space-y-1">
                    <strong className="text-main-text block font-bold">
                      ২. কোনো কাল্পনিক গণনা নয়:
                    </strong>
                    <span>
                      শুধুমাত্র স্প্যামমুক্ত ও ইউনিক অর্ডারের বিপরীতে উদ্যোক্তার নিজের পকেট থেকে ঘোষিত ৫ পয়সা ফান্ডে নিশ্চিতভাবে যোগ হয়।
                    </span>
                  </div>
                  <div className="p-3.5 sm:p-4 rounded-xl bg-card-surface border border-border-muted/60 space-y-1">
                    <strong className="text-main-text block font-bold">
                      ৩. জনসম্মুখে উন্মুক্ত ভাউচার ও রসিদ:
                    </strong>
                    <span>
                      প্রতিটি খাদ্য বিতরণ কর্মসূচির ক্যাশ মেমো, রসিদ এবং ফটো/ভিডিও সর্বসাধারণের যাচাইয়ের জন্য উন্মুক্ত রাখা হয়।
                    </span>
                  </div>
                  <div className="p-3.5 sm:p-4 rounded-xl bg-card-surface border border-border-muted/60 space-y-1">
                    <strong className="text-main-text block font-bold">
                      ৪. সামাজিক যোগাযোগ মাধ্যমে লাইভ আপডেট:
                    </strong>
                    <span>
                      তহবিল বিতরণ কার্যক্রমের সব আপডেট উদ্যোক্তার ব্যক্তিগত প্রোফাইল থেকে নিয়মিত প্রকাশ করা হয়।
                    </span>
                  </div>
                </div>
              </div>

              {/* Published Donation Records Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-border-muted pb-3">
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-main-text">
                      প্রকৃত খাদ্য বিতরণ ইতিহাস
                    </h2>
                    <p className="text-xs text-main-text-muted mt-0.5">
                      বাস্তবে যে অর্থ অভাবী মানুষের খাবারের পেছনে ব্যয় করা হয়েছে
                    </p>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-800 border border-emerald-500/20">
                    {toBengaliNumber(transparencyStats?.donations?.length ?? 0)}টি কর্মসূচি
                  </span>
                </div>

                {!transparencyStats || transparencyStats.donations.length === 0 ? (
                  <div className="text-center py-10 px-6 rounded-2xl bg-card-surface border border-border-muted shadow-warm-xs space-y-2.5 max-w-md mx-auto">
                    <Receipt className="w-10 h-10 text-main-text/30 mx-auto" />
                    <h3 className="font-extrabold text-sm sm:text-base text-main-text">
                      এখনো কোনো অর্থ দানের হিসাব প্রকাশ করা হয়নি।
                    </h3>
                    <p className="text-xs text-main-text-muted leading-relaxed">
                      সংগৃহীত তহবিল দিয়ে প্রথম খাদ্য বিতরণ কর্মসূচি সম্পন্ন হওয়া মাত্রই রশিদ, ক্যাশ মেমো ও বিবরণ এখানে হালনাগাদ করা হবে।
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {transparencyStats.donations.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl bg-card-surface border border-border-muted p-4 sm:p-5 shadow-warm-xs flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-brand-primary/30 transition-all"
                      >
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-main-text-muted bg-page-bg px-2.5 py-0.5 rounded-lg border border-border-muted">
                              {item.donation_date}
                            </span>
                            <span className="text-xs sm:text-sm font-extrabold text-main-text truncate">
                              {item.recipient_organization_bn}
                            </span>
                          </div>
                          <h4 className="text-sm sm:text-base font-black text-main-text">
                            {item.purpose_bn}
                          </h4>
                          {item.description_bn && (
                            <p className="text-xs sm:text-sm text-main-text/75 leading-relaxed">
                              {item.description_bn}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center md:flex-col items-end justify-between md:justify-center gap-2 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-border-muted/50">
                          <div className="text-lg sm:text-xl font-black text-emerald-700">
                            {formatPrice(item.amount_bdt)}
                          </div>
                          {item.evidence_url && (
                            <a
                              href={item.evidence_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-primary hover:underline bg-brand-primary/10 px-3 py-1.5 rounded-xl transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>প্রমাণ দেখুন</span>
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Assaduzzaman Creator & Facebook Follow Banner */}
          <div className="rounded-2xl bg-gradient-to-r from-blue-600/10 via-brand-primary/10 to-indigo-600/10 border border-blue-500/20 p-4 sm:p-6 shadow-warm-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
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
              className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-warm-xs shrink-0 transition-transform hover:scale-[1.02]"
            >
              <span>ফেসবুক প্রোফাইল</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </>
      )}
    </div>
  );
};

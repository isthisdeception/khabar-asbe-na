import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Trophy,
  Medal,
  Award,
  Crown,
  Heart,
  ShieldCheck,
  Share2,
  Utensils,
  Flame,
} from 'lucide-react';
import { api } from '../api/client';
import type { LeaderboardResponse } from '../types/api';
import { formatPrice, toBengaliNumber } from '../utils/formatters';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { useToast } from '../context/ToastContext';

export const LeaderboardPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'orders' | 'contributions'>('orders');
  const [timeframe, setTimeframe] = useState<'all' | 'month'>('all');
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const fetchLeaderboard = useCallback(
    async (selectedTab: 'orders' | 'contributions', selectedTimeframe: 'all' | 'month') => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await api.getLeaderboard(selectedTimeframe, selectedTab);
        setData(res);
      } catch {
        setError('লিডারবোর্ড ডাটা লোড করা সম্ভব হয়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchLeaderboard(activeTab, timeframe);
  }, [activeTab, timeframe, fetchLeaderboard]);

  const handleShare = async () => {
    const text =
      activeTab === 'orders'
        ? 'খাবার আসবে না — সবচেয়ে বেশি কাল্পনিক অর্ডারের লিডারবোর্ড দেখুন! 🍛\nhttps://khabarasbena.com/leaderboard'
        : 'খাবার আসবে না — অবদানের লিডারবোর্ড দেখুন! আপনার কাল্পনিক অর্ডার, কারও বাস্তব খাবার! 🍛❤️\nhttps://khabarasbena.com/leaderboard';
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

  const totalEntries = data?.total_count ?? data?.total_contributors ?? 0;
  const podiumEntries = data?.podium ?? [];
  const remainingEntries = data?.rankings ?? [];

  // Podium positions: 1st in center, 2nd on left, 3rd on right
  const first = podiumEntries[0] || null;
  const second = podiumEntries[1] || null;
  const third = podiumEntries[2] || null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Header section */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <Badge variant="primary" size="md">
          {activeTab === 'orders' ? (
            <>
              <Flame className="w-3.5 h-3.5 text-brand-primary" />
              <span>কাল্পনিক অর্ডারের ঝড়</span>
            </>
          ) : (
            <>
              <Heart className="w-3.5 h-3.5 fill-brand-primary" />
              <span>শীর্ষ মানবহিতৈষী অবদানকারী</span>
            </>
          )}
        </Badge>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-main-text tracking-tight">
          অবদানের লিডারবোর্ড
        </h1>

        <p className="text-base sm:text-lg font-bold text-brand-primary">
          আপনার কাল্পনিক অর্ডার, কারও বাস্তব খাবার!
        </p>

        <p className="text-xs sm:text-sm text-main-text/75 leading-relaxed">
          {activeTab === 'orders'
            ? 'সবচেয়ে বেশি কাল্পনিক অর্ডার করে যারা অনন্ত ধৈর্যের পরীক্ষা দিচ্ছেন, তাদের র‍্যাঙ্কিং! অর্ডারে কোনো নাম না দিলে স্বয়ংক্রিয় মজাদার ছদ্মনাম তৈরি হয়।'
            : 'যাচাইকৃত অবদানের মাধ্যমে যারা মানুষের খাবার জোগাতে ভূমিকা রাখছেন, তাদের সম্মাননা তালিকা। সম্পূর্ণ অর্থ মানুষের খাদ্য সহায়তায় ব্যবহৃত হয়।'}
        </p>

        {/* Primary View Switch Tabs: 1. সবচেয়ে বেশি অর্ডার | 2. শীর্ষ অবদানকারী */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <div className="inline-flex p-1.5 rounded-2xl bg-card-surface border-2 border-border-muted shadow-warm-xs">
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
                activeTab === 'orders'
                  ? 'bg-brand-primary text-white shadow-xs'
                  : 'text-main-text/75 hover:text-main-text'
              }`}
            >
              <Flame className="w-4 h-4" />
              <span>সবচেয়ে বেশি অর্ডার</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('contributions')}
              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
                activeTab === 'contributions'
                  ? 'bg-brand-primary text-white shadow-xs'
                  : 'text-main-text/75 hover:text-main-text'
              }`}
            >
              <Heart className="w-4 h-4" />
              <span>শীর্ষ অবদানকারী</span>
            </button>
          </div>

          {/* Timeframe switch: সর্বকালের | এই মাসে */}
          <div className="inline-flex p-1 rounded-xl bg-card-surface border border-border-muted text-xs">
            <button
              type="button"
              onClick={() => setTimeframe('all')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                timeframe === 'all'
                  ? 'bg-main-text text-page-bg shadow-2xs'
                  : 'text-main-text/70 hover:text-main-text'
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
                  : 'text-main-text/70 hover:text-main-text'
              }`}
            >
              এই মাসে
            </button>
          </div>
        </div>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="space-y-6">
          <LoadingSkeleton count={3} />
        </div>
      )}

      {/* Error state */}
      {!isLoading && error && (
        <ErrorState
          title="ডাটা লোড হয়নি"
          message={error}
          onRetry={() => fetchLeaderboard(activeTab, timeframe)}
        />
      )}

      {/* Empty state */}
      {!isLoading && !error && totalEntries === 0 && (
        <div className="text-center py-12 px-6 rounded-3xl bg-card-surface border border-border-muted shadow-warm-sm space-y-4 max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-600 mx-auto">
            <Trophy className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-black text-main-text">
            {activeTab === 'orders'
              ? 'এখনো কেউ অর্ডারের তালিকায় জায়গা করে নেননি। প্রথম হতে চান?'
              : 'এখনো কেউ অবদানের তালিকায় জায়গা করে নেননি। প্রথম হতে চান?'}
          </h3>
          <p className="text-xs sm:text-sm text-main-text-muted leading-relaxed">
            {activeTab === 'orders'
              ? 'একটি দ্রুত কাল্পনিক অর্ডার সম্পন্ন করুন এবং আপনার স্বয়ংক্রিয় মজাদার টাইটেলসহ লিডারবোর্ডের শীর্ষে উঠে আসুন!'
              : 'একটি কাল্পনিক অর্ডারে স্বেচ্ছায় মাত্র ১ টাকা বা নিজের ইচ্ছামতো অবদান রেখে বাস্তব খাবার সহায়তায় অংশ নিন!'}
          </p>
          <div className="pt-2">
            <Link to="/food">
              <Button variant="primary" size="lg" className="gap-2 shadow-warm-xs">
                <Utensils className="w-4 h-4" />
                <span>প্রথম অর্ডার দিন</span>
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Content when data exists */}
      {!isLoading && !error && totalEntries > 0 && (
        <div className="space-y-10">
          {/* Top-3 Podium */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end pt-4">
            {/* 2nd Place Podium (Silver) */}
            {second && (
              <div className="order-2 sm:order-1 rounded-3xl bg-card-surface border-2 border-slate-300 p-5 sm:p-6 text-center shadow-warm-sm space-y-3 relative group hover:border-slate-400 transition-all">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-300 flex items-center justify-center text-slate-700 mx-auto shadow-xs">
                  <Medal className="w-6 h-6 text-slate-500" />
                </div>
                <span className="inline-block px-3 py-0.5 rounded-full bg-slate-100 text-slate-800 text-xs font-black">
                  ২য় স্থান
                </span>
                <div className="font-extrabold text-base sm:text-lg text-main-text truncate">
                  {second.display_name}
                </div>
                <div className="text-2xl font-black text-brand-primary">
                  {activeTab === 'orders'
                    ? `${toBengaliNumber(second.order_count || 0)}টি অর্ডার`
                    : formatPrice(second.total_amount_bdt)}
                </div>
                <div className="text-xs text-main-text-muted">
                  {activeTab === 'orders'
                    ? 'কাল্পনিক অর্ডার রেকর্ড'
                    : `${toBengaliNumber(second.contribution_count)}টি যাচাইকৃত অর্ডার`}
                </div>
              </div>
            )}

            {/* 1st Place Podium (Gold & Trophy) */}
            {first && (
              <div className="order-1 sm:order-2 rounded-3xl bg-gradient-to-b from-amber-50 to-card-surface border-2 border-amber-400 p-6 sm:p-8 text-center shadow-warm-md space-y-3.5 relative scale-102 sm:scale-105 z-10">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-amber-400 text-amber-950 px-3.5 py-1 rounded-full text-xs font-black flex items-center gap-1 shadow-xs">
                  <Crown className="w-3.5 h-3.5 fill-amber-950" />
                  <span>শীর্ষস্থান</span>
                </div>

                <div className="w-14 h-14 rounded-2xl bg-amber-400/20 border border-amber-400 flex items-center justify-center text-amber-700 mx-auto shadow-xs mt-2">
                  <Trophy className="w-8 h-8 text-amber-600" />
                </div>
                <span className="inline-block px-3 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-black">
                  ১ম স্থান
                </span>
                <div className="font-black text-lg sm:text-xl text-main-text truncate">
                  {first.display_name}
                </div>
                <div className="text-3xl font-black text-brand-primary">
                  {activeTab === 'orders'
                    ? `${toBengaliNumber(first.order_count || 0)}টি অর্ডার`
                    : formatPrice(first.total_amount_bdt)}
                </div>
                <div className="text-xs font-semibold text-main-text-muted">
                  {activeTab === 'orders'
                    ? 'সর্বোচ্চ কাল্পনিক অর্ডারকারী'
                    : `${toBengaliNumber(first.contribution_count)}টি যাচাইকৃত অর্ডার`}
                </div>
              </div>
            )}

            {/* 3rd Place Podium (Bronze) */}
            {third && (
              <div className="order-3 sm:order-3 rounded-3xl bg-card-surface border-2 border-amber-600/30 p-5 sm:p-6 text-center shadow-warm-sm space-y-3 relative group hover:border-amber-600/50 transition-all">
                <div className="w-12 h-12 rounded-2xl bg-amber-100/60 border border-amber-600/30 flex items-center justify-center text-amber-800 mx-auto shadow-xs">
                  <Award className="w-6 h-6 text-amber-700" />
                </div>
                <span className="inline-block px-3 py-0.5 rounded-full bg-amber-100/80 text-amber-900 text-xs font-black">
                  ৩য় স্থান
                </span>
                <div className="font-extrabold text-base sm:text-lg text-main-text truncate">
                  {third.display_name}
                </div>
                <div className="text-2xl font-black text-brand-primary">
                  {activeTab === 'orders'
                    ? `${toBengaliNumber(third.order_count || 0)}টি অর্ডার`
                    : formatPrice(third.total_amount_bdt)}
                </div>
                <div className="text-xs text-main-text-muted">
                  {activeTab === 'orders'
                    ? 'কাল্পনিক অর্ডার রেকর্ড'
                    : `${toBengaliNumber(third.contribution_count)}টি যাচাইকৃত অর্ডার`}
                </div>
              </div>
            )}
          </div>

          {/* Remaining Rankings List (Rank 4 and onwards) */}
          {remainingEntries.length > 0 && (
            <div className="rounded-3xl bg-card-surface border border-border-muted p-5 sm:p-7 shadow-warm-xs space-y-4">
              <h3 className="font-extrabold text-base sm:text-lg text-main-text border-b border-border-muted pb-3">
                {activeTab === 'orders' ? 'পরবর্তী অর্ডারকারীরা' : 'অন্যান্য শীর্ষ অবদানকারীরা'}
              </h3>

              <div className="divide-y divide-border-muted/50">
                {remainingEntries.map((entry) => (
                  <div
                    key={entry.rank}
                    className="flex items-center justify-between py-3.5 px-2 hover:bg-page-bg/50 rounded-xl transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="w-8 h-8 rounded-xl bg-page-bg font-extrabold text-sm text-main-text/75 flex items-center justify-center shrink-0">
                        {toBengaliNumber(entry.rank)}
                      </span>
                      <div className="min-w-0">
                        <div className="font-bold text-sm sm:text-base text-main-text truncate">
                          {entry.display_name}
                        </div>
                        <div className="text-[11px] text-main-text-muted">
                          {activeTab === 'orders'
                            ? 'কাল্পনিক খাদক'
                            : `${toBengaliNumber(entry.contribution_count)}টি অর্ডার`}
                        </div>
                      </div>
                    </div>

                    <div className="text-base sm:text-lg font-black text-brand-primary shrink-0">
                      {activeTab === 'orders'
                        ? `${toBengaliNumber(entry.order_count || 0)}টি অর্ডার`
                        : formatPrice(entry.total_amount_bdt)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Share & Privacy Footer */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-page-bg/70 border border-border-muted text-xs leading-relaxed">
            <div className="flex items-center gap-2 text-main-text/80">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                <strong>গোপনীয়তার নিশ্চয়তা:</strong> কোনো ব্যক্তিগত নাম, ফোন নম্বর বা লেনদেন তথ্য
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

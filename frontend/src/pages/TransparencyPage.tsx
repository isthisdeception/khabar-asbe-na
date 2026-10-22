import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  TrendingUp,
  HeartHandshake,
  Clock,
  ExternalLink,
  Receipt,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../api/client';
import type { TransparencyStats } from '../types/api';
import { formatPrice, toBengaliNumber } from '../utils/formatters';
import { Badge } from '../components/ui/Badge';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { ErrorState } from '../components/ui/ErrorState';

export const TransparencyPage: React.FC = () => {
  const [stats, setStats] = useState<TransparencyStats | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.getTransparencyData();
      setStats(res);
    } catch {
      setError('স্বচ্ছতা ড্যাশবোর্ডের ডাটা লোড করা সম্ভব হয়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      {/* Page Header */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <Badge variant="primary" size="md">
          <ShieldCheck className="w-3.5 h-3.5 text-brand-primary" />
          <span>১০০% শতভাগ স্বচ্ছতা</span>
        </Badge>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-main-text tracking-tight">
          খাবার দানের হিসাব ও স্বচ্ছতা
        </h1>

        <p className="text-sm sm:text-base text-main-text/80 leading-relaxed">
          খাবার আসবে না ওয়েবসাইটে সংগৃহীত প্রতিটি পয়সার পুঙ্খানুপুঙ্খ হিসাব সর্বসাধারণের জন্য উন্মুক্ত। আমাদের নীতি: <strong>জিরো প্ল্যাটফর্ম ফি, শতভাগ খাবার বিতরণ।</strong>
        </p>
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
          onRetry={fetchStats}
        />
      )}

      {/* Loaded Content */}
      {!isLoading && !error && stats && (
        <div className="space-y-12">
          {/* 3 Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            {/* Card 1: মোট সংগৃহীত */}
            <div className="rounded-3xl bg-card-surface border-2 border-brand-primary/20 p-6 shadow-warm-sm space-y-2 relative overflow-hidden">
              <div className="w-10 h-10 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary mb-3">
                <TrendingUp className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-main-text-muted uppercase tracking-wider block">
                মোট সংগৃহীত
              </span>
              <div className="text-3xl sm:text-4xl font-black text-main-text">
                {formatPrice(stats.total_collected_bdt)}
              </div>
              <p className="text-[11px] text-main-text-muted">
                {toBengaliNumber(stats.total_verified_contributions_count)}টি যাচাইকৃত অবদানের মোট যোগফল
              </p>
            </div>

            {/* Card 2: বাস্তবে দান করা হয়েছে */}
            <div className="rounded-3xl bg-card-surface border-2 border-emerald-500/20 p-6 shadow-warm-sm space-y-2 relative overflow-hidden">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 mb-3">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-main-text-muted uppercase tracking-wider block">
                বাস্তবে দান করা হয়েছে
              </span>
              <div className="text-3xl sm:text-4xl font-black text-emerald-700">
                {formatPrice(stats.total_donated_bdt)}
              </div>
              <p className="text-[11px] text-emerald-800/80">
                প্রমাণপত্রসহ প্রকাশিত মোট বিতরণকৃত খাবার
              </p>
            </div>

            {/* Card 3: এখনো দান করা বাকি */}
            <div className="rounded-3xl bg-card-surface border-2 border-amber-500/20 p-6 shadow-warm-sm space-y-2 relative overflow-hidden">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-600 mb-3">
                <Clock className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-main-text-muted uppercase tracking-wider block">
                এখনো দান করা বাকি
              </span>
              <div className="text-3xl sm:text-4xl font-black text-amber-700">
                {formatPrice(stats.remaining_to_donate_bdt)}
              </div>
              <p className="text-[11px] text-amber-800/80">
                পরবর্তী খাদ্য বিতরণ কর্মসূচির জন্য সংরক্ষিত তহবিল
              </p>
            </div>
          </div>

          {/* Transparency Principles Banner */}
          <div className="rounded-3xl bg-page-bg/70 border border-border-muted p-6 sm:p-8 space-y-4">
            <h3 className="font-extrabold text-lg sm:text-xl text-main-text flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>আমাদের স্বচ্ছতা ও জবাবদিহিতা নীতিমালা</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-main-text/85 leading-relaxed">
              <div className="p-4 rounded-2xl bg-card-surface border border-border-muted/60 space-y-1">
                <strong className="text-main-text block font-bold">১. শতভাগ অর্থ কেবল মানুষের খাদ্যে:</strong>
                <span>প্রজেক্টটি কোনো পরিচালন ব্যয় বা নিজস্ব লাভের জন্য অবদানের টাকা থেকে কোনো কমিশন কাটে না।</span>
              </div>
              <div className="p-4 rounded-2xl bg-card-surface border border-border-muted/60 space-y-1">
                <strong className="text-main-text block font-bold">২. কোনো কাল্পনিক গণনা নয়:</strong>
                <span>শুধুমাত্র ব্যাংক বা এমএফএস অ্যাকাউন্টে প্রাপ্ত ও নিশ্চিত হওয়া টাকাই সংগৃহীত হিসাবে ওঠে।</span>
              </div>
              <div className="p-4 rounded-2xl bg-card-surface border border-border-muted/60 space-y-1">
                <strong className="text-main-text block font-bold">৩. পৃথক স্পন্সরশিপ হিসাব:</strong>
                <span>ভবিষ্যতে কোনো স্পন্সর এলে তাদের রাজস্ব সম্পূর্ণ আলাদা ট্র্যাকিংয়ে থাকবে, অনুদানের সাথে মেশানো হবে না।</span>
              </div>
              <div className="p-4 rounded-2xl bg-card-surface border border-border-muted/60 space-y-1">
                <strong className="text-main-text block font-bold">৪. উন্মুক্ত প্রমাণপত্র ও ভাউচার:</strong>
                <span>প্রতিটি বিতরণ কর্মসূচির ভাউচার, ক্যাশ মেমো এবং কার্যক্রমের বিবরণ সর্বসাধারণের দেখার জন্য উন্মুক্ত থাকে।</span>
              </div>
            </div>
          </div>

          {/* Published Donation Records Section */}
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-border-muted pb-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-main-text">
                  প্রকৃত খাদ্য বিতরণ ইতিহাস
                </h2>
                <p className="text-xs sm:text-sm text-main-text-muted mt-0.5">
                  বাস্তবে যে অর্থ অভাবী মানুষের খাবারের পেছনে ব্যয় করা হয়েছে
                </p>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-800 border border-emerald-500/20">
                {toBengaliNumber(stats.donations.length)}টি কর্মসূচি
              </span>
            </div>

            {stats.donations.length === 0 ? (
              <div className="text-center py-12 px-6 rounded-3xl bg-card-surface border border-border-muted shadow-warm-xs space-y-3 max-w-md mx-auto">
                <Receipt className="w-12 h-12 text-main-text/30 mx-auto" />
                <h3 className="font-extrabold text-base text-main-text">
                  এখনো কোনো অর্থ দানের হিসাব প্রকাশ করা হয়নি।
                </h3>
                <p className="text-xs text-main-text-muted leading-relaxed">
                  সংগৃহীত তহবিল দিয়ে প্রথম বিতরণ সম্পন্ন হওয়া মাত্রই রশিদ ও বিস্তারিত বিবরণ এখানে হালনাগাদ করা হবে।
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {stats.donations.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-3xl bg-card-surface border border-border-muted p-5 sm:p-6 shadow-warm-xs flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-brand-primary/30 transition-all"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-main-text-muted bg-page-bg px-2.5 py-0.5 rounded-lg border border-border-muted">
                          {item.donation_date}
                        </span>
                        <span className="text-sm font-extrabold text-main-text truncate">
                          {item.recipient_organization_bn}
                        </span>
                      </div>
                      <h4 className="text-base sm:text-lg font-black text-main-text">
                        {item.purpose_bn}
                      </h4>
                      {item.description_bn && (
                        <p className="text-xs sm:text-sm text-main-text/75 leading-relaxed">
                          {item.description_bn}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center md:flex-col items-end justify-between md:justify-center gap-2 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-border-muted/50">
                      <div className="text-xl sm:text-2xl font-black text-emerald-700">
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
    </div>
  );
};

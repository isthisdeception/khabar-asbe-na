import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, HeartHandshake, TrendingUp, Clock, ArrowRight } from 'lucide-react';
import { api } from '../../api/client';
import type { TransparencyStats } from '../../types/api';
import { formatPrice } from '../../utils/formatters';
import { Button } from '../ui/Button';

export const HomeTransparencySection: React.FC = () => {
  const [stats, setStats] = useState<TransparencyStats | null>(null);

  useEffect(() => {
    let isMounted = true;
    api
      .getTransparencyData()
      .then((res) => {
        if (isMounted) setStats(res);
      })
      .catch(() => {
        // Handled silently on home section
      });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="rounded-3xl bg-card-surface border-2 border-brand-primary/20 p-6 sm:p-10 shadow-warm-sm space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border-muted/70 pb-6">
        <div className="space-y-1.5 max-w-xl">
          <div className="flex items-center gap-2 text-brand-primary font-bold text-xs uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>শতভাগ স্বচ্ছতার অঙ্গীকার</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-main-text tracking-tight">
            দানের স্বচ্ছতা ড্যাশবোর্ড
          </h2>
          <p className="text-sm text-main-text/75 leading-relaxed">
            খাবার আসবে না একটি বিনোদনমূলক সিমুলেটর হলেও, অনুদানের পুরো অর্থ প্রকৃত মানুষের খাবার বিতরণে কাজে লাগানো হয়।
          </p>
        </div>

        <Link to="/leaderboard?tab=transparency" className="shrink-0">
          <Button variant="outline" size="md" className="gap-2 bg-card-surface shadow-2xs">
            <span>বিস্তারিত স্বচ্ছতার হিসাব দেখুন</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* মোট সংগৃহীত */}
        <div className="p-5 rounded-2xl bg-page-bg/70 border border-border-muted space-y-1">
          <div className="flex items-center gap-2 text-brand-primary text-xs font-bold uppercase tracking-wider mb-2">
            <TrendingUp className="w-4 h-4" />
            <span>মোট সংগৃহীত</span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-main-text">
            {formatPrice(stats?.total_collected_bdt ?? 0)}
          </div>
          <p className="text-[11px] text-main-text-muted">
            যাচাইকৃত ব্যবহারকারী অনুদানের মোট পরিমাণ
          </p>
        </div>

        {/* বাস্তবে দান করা হয়েছে */}
        <div className="p-5 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-1">
          <div className="flex items-center gap-2 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-2">
            <HeartHandshake className="w-4 h-4" />
            <span>বাস্তবে দান করা হয়েছে</span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-700">
            {formatPrice(stats?.total_donated_bdt ?? 0)}
          </div>
          <p className="text-[11px] text-emerald-800/80">
            প্রমাণ ও ভাউচারসহ বিতরণকৃত খাবারের অর্থ
          </p>
        </div>

        {/* এখনো দান করা বাকি */}
        <div className="p-5 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-1">
          <div className="flex items-center gap-2 text-amber-700 text-xs font-bold uppercase tracking-wider mb-2">
            <Clock className="w-4 h-4" />
            <span>এখনো দান করা বাকি</span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-700">
            {formatPrice(stats?.remaining_to_donate_bdt ?? 0)}
          </div>
          <p className="text-[11px] text-amber-800/80">
            পরবর্তী খাদ্য বিতরণের জন্য প্রস্তুত তহবিল
          </p>
        </div>
      </div>
    </section>
  );
};

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import {
  Copy,
  Check,
  PhoneCall,
  Utensils,
  BookOpen,
  FastForward,
  RotateCcw,
  Play,
  Pause,
  Heart,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

import { api, ApiError } from '../api/client';
import type { OrderStatusResponse, RiderJokeItem, ContributionSummary } from '../types/api';
import { toBengaliNumber } from '../utils/formatters';
import { getPosterJoke } from '../utils/posterExport';
import { Button } from '../components/ui/Button';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { OrderShareSection } from '../components/share/OrderShareSection';
import { RiderCallModal } from '../components/tracking/RiderCallModal';
import { PaymentInstructionsPanel } from '../components/contribution/PaymentInstructionsPanel';
import { ContributionAchievementCard } from '../components/contribution/ContributionAchievementCard';

const TRACKING_STEPS = [
  {
    key: 'created',
    title: 'অর্ডার নিশ্চিত হয়েছে',
    subtitle: 'রান্নাঘরে তোড়জোড় শুরু হয়েছে',
    delay: '০ মিনিট',
    mapLocation: 'কাচ্চির রেস্তোরাঁ ও রান্নাঘর',
    progress: 15,
  },
  {
    key: 'kitchen_preparing',
    title: 'রান্নাঘরে কল্পনা চলছে',
    subtitle: 'শেফ কাচ্চির হাঁড়িতে জাফরানি আতর ছিটিয়ে দিচ্ছেন',
    delay: '১০ মিনিট',
    mapLocation: 'রেস্তোরাঁর আউটলেট কাউন্টার',
    progress: 35,
  },
  {
    key: 'rider_assigned',
    title: 'রাইডার প্যাকেট নিয়ে রওয়ানা দিয়েছে',
    subtitle: 'বাইক স্টার্ট হয়েছে, বাতাস কেটে ছুটে চলছে',
    delay: '২০ মিনিট',
    mapLocation: 'মহাখালী ফ্লাইওভার সংলগ্ন পথ',
    progress: 60,
  },
  {
    key: 'rider_stuck',
    title: 'যানজটে আটকে — চায়ের দোকানে বিরতি',
    subtitle: 'বিজয় সরণির সিগন্যালে রাইডার মামার সাথে আড্ডা দিচ্ছেন',
    delay: '৩৫ মিনিট',
    mapLocation: 'বিজয় সরণি মোড় — চায়ের টং দোকান',
    progress: 80,
  },
  {
    key: 'punchline_revealed',
    title: 'খাবার আসবে না!',
    subtitle: 'রাইডার নিখোঁজ এবং আপনি নিশ্চিত হলেন বাস্তবে খাবার আসবে না!',
    delay: 'অনন্তকাল',
    mapLocation: 'ডেলিভারি এরিনা — কোনো খাবার আসবে না',
    progress: 100,
  },
];

export const TrackOrderPage: React.FC = () => {
  const { orderCode } = useParams<{ orderCode: string }>();
  const location = useLocation();
  const locationState = location.state as {
    justOrdered?: boolean;
    contribution?: ContributionSummary;
    customerName?: string;
    isDonationEligible?: boolean;
    donationAmount?: number;
    donationMessage?: string;
  } | null;
  const justOrdered = locationState?.justOrdered;

  const storedCustomerName =
    locationState?.customerName ||
    (() => {
      try {
        return sessionStorage.getItem('last_customer_name') || '';
      } catch {
        return '';
      }
    })();

  const [orderStatus, setOrderStatus] = useState<OrderStatusResponse | null>(null);
  const [contribution, setContribution] = useState<ContributionSummary | null>(
    locationState?.contribution || null
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);


  // Simulation timeline state
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(true);
  const [isCallModalOpen, setIsCallModalOpen] = useState<boolean>(false);
  const [hasCopiedCode, setHasCopiedCode] = useState<boolean>(false);

  // Fetch status from backend on mount
  const fetchStatus = useCallback(async () => {
    if (!orderCode) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.getOrderStatus(orderCode);
      setOrderStatus(data);
      if (data.contribution) {
        setContribution(data.contribution);
      }

      const foundIdx = TRACKING_STEPS.findIndex((s) => s.key === data.status);
      if (foundIdx >= 0) {
        setActiveStepIndex(foundIdx);
        // If loaded already at punchline, don't auto play
        if (foundIdx >= TRACKING_STEPS.length - 1) {
          setIsAutoPlaying(false);
        }
      }
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 404
          ? 'এই কোডের কোনো অর্ডার পাওয়া যায়নি।'
          : 'অর্ডারের ট্র্যাকিং তথ্য লোড করতে সমস্যা হয়েছে।'
      );
    } finally {
      setIsLoading(false);
    }
  }, [orderCode]);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  // Auto-advance delivery drama every 4 seconds until the punchline
  useEffect(() => {
    if (!isAutoPlaying) return;
    if (activeStepIndex >= TRACKING_STEPS.length - 1) {
      setIsAutoPlaying(false);
      return;
    }

    const timer = setTimeout(() => {
      setActiveStepIndex((prev) => {
        if (prev >= TRACKING_STEPS.length - 1) return prev;
        const next = prev + 1;
        if (orderCode && TRACKING_STEPS[next]) {
          api.updateOrderStatus(orderCode, TRACKING_STEPS[next].key).catch(() => {});
        }
        if (next >= TRACKING_STEPS.length - 1) {
          setIsAutoPlaying(false);
        }
        return next;
      });
    }, 4000);

    return () => clearTimeout(timer);
  }, [isAutoPlaying, activeStepIndex, orderCode]);

  const currentStep = TRACKING_STEPS[activeStepIndex] || TRACKING_STEPS[0];
  const isFinalPunchline = activeStepIndex === TRACKING_STEPS.length - 1;

  // Deterministic joke for this order
  const currentJokeDialogue = useMemo(() => {
    if (orderStatus?.rider_jokes && orderStatus.rider_jokes.length > 0) {
      const matching = orderStatus.rider_jokes.find(
        (j: RiderJokeItem) => j.event_type === 'traffic' || j.event_type === 'tea_break'
      );
      if (matching?.dialogue_bn) return matching.dialogue_bn;
    }
    return orderCode ? getPosterJoke(orderCode) : 'রাইডার রওনা দিয়েছেন... কল্পনায়! 💀';
  }, [orderStatus, orderCode]);

  const handleCopyCode = () => {
    if (orderCode) {
      navigator.clipboard.writeText(orderCode);
      setHasCopiedCode(true);
      setTimeout(() => setHasCopiedCode(false), 2000);
    }
  };

  const handleStepSelect = (idx: number) => {
    setActiveStepIndex(idx);
    setIsAutoPlaying(false);
    if (orderCode && TRACKING_STEPS[idx]) {
      api.updateOrderStatus(orderCode, TRACKING_STEPS[idx].key).catch(() => {});
    }
  };

  const handleNextStep = () => {
    if (activeStepIndex < TRACKING_STEPS.length - 1) {
      const next = activeStepIndex + 1;
      setActiveStepIndex(next);
      if (orderCode && TRACKING_STEPS[next]) {
        api.updateOrderStatus(orderCode, TRACKING_STEPS[next].key).catch(() => {});
      }
      if (next >= TRACKING_STEPS.length - 1) {
        setIsAutoPlaying(false);
      }
    }
  };

  const handleResetSimulation = () => {
    setActiveStepIndex(0);
    setIsAutoPlaying(true);
    if (orderCode) {
      api.updateOrderStatus(orderCode, TRACKING_STEPS[0].key).catch(() => {});
    }
  };

  const toggleAutoPlay = () => {
    if (isFinalPunchline) {
      handleResetSimulation();
    } else {
      setIsAutoPlaying((prev) => !prev);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto py-12 space-y-6">
        <LoadingSkeleton count={3} />
      </div>
    );
  }

  if (error || !orderStatus) {
    return (
      <div className="max-w-2xl mx-auto py-16 space-y-4">
        <ErrorState
          title="অর্ডারটি খুঁজে পাওয়া যায়নি"
          message={error || 'প্রদত্ত ট্র্যাকিং কোডের কোনো অর্ডার সিস্টেমে নেই।'}
          onRetry={fetchStatus}
        />
        <div className="text-center pt-2">
          <Link to="/food">
            <Button variant="primary">খাবারের মেনু দেখুন</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Safe verified contribution check (never claim verified unless backed by confirmed status)
  const isContributionVerified = contribution?.status === 'VERIFIED';

  return (
    <div className="max-w-3xl mx-auto pb-16 space-y-6">
      {/* ============================================================== */}
      {/* 1. COMPACT ORDER SUCCESS HEADER                                */}
      {/* ============================================================== */}
      <section className="text-center space-y-2.5 pt-2">
        {/* Compact confirmation pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 text-xs font-bold shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
          <span>অর্ডার কনফার্মড! 🎉</span>
        </div>

        {/* Main Header & Subtitle */}
        <h1 className="text-2xl sm:text-4xl font-extrabold text-main-text tracking-tight">
          অর্ডার আপনার, হতাশা আমাদের!
        </h1>
        <p className="text-sm sm:text-base text-main-text/85 max-w-xl mx-auto leading-relaxed font-medium">
          প্রতিটি ইউনিক অর্ডারে সুবিধাবঞ্চিত মানুষের খাদ্য তহবিলে জমা হচ্ছে <strong className="text-brand-primary font-bold">০.০৫ টাকা</strong>!
        </p>

        {/* Unobtrusive Reference Line with Copy */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-card-surface border border-border-muted shadow-2xs">
            <span className="text-main-text-muted">অর্ডার কোড:</span>
            <span className="font-mono font-bold text-main-text">
              {orderStatus.public_order_code}
            </span>
            <button
              type="button"
              onClick={handleCopyCode}
              className="p-0.5 text-main-text-muted hover:text-brand-primary transition-colors focus-visible:outline-none"
              title="অর্ডার কোড কপি করুন"
              aria-label="অর্ডার কোড কপি করুন"
            >
              {hasCopiedCode ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* CREATOR DONATION & FACEBOOK FOLLOWER BANNER                    */}
      {/* ============================================================== */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-card-surface via-card-surface/95 to-brand-primary/[0.05] border border-brand-primary/20 p-5 sm:p-7 shadow-warm-md text-left transition-all backdrop-blur-xs">
        {/* Ambient decorative glowing orbs */}
        <div className="absolute -top-12 -right-12 w-44 h-44 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-44 h-44 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6">
          {/* Main Info */}
          <div className="space-y-3.5 flex-1 min-w-0">
            {/* Top Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold shadow-2xs">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                </span>
                <Heart className="w-3.5 h-3.5 fill-current" />
                <span>স্বচ্ছ মানবিক উদ্যোগ</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-semibold">
                <Sparkles className="w-3 h-3" />
                <span>কাল্পনিক অর্ডার • বাস্তব প্রভাব</span>
              </span>
            </div>

            {/* Headline with Highlighting */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-baseline gap-2">
                <h3 className="font-extrabold text-base sm:text-xl text-main-text leading-snug">
                  প্রতিটি ইউনিক অর্ডারে তহবিলে জমা হচ্ছে
                </h3>
                <span className="inline-flex items-baseline px-2.5 py-0.5 rounded-lg bg-brand-primary/10 text-brand-primary border border-brand-primary/20 font-black text-base sm:text-lg shadow-2xs">
                  ০.০৫ ৳ <span className="text-xs font-semibold ml-1 text-main-text-muted">(৫ পয়সা)</span>
                </span>
              </div>
              <p className="text-xs sm:text-sm text-main-text-muted leading-relaxed">
                আপনার প্রতিটি কাল্পনিক অর্ডারের বিপরীতে উদ্যোক্তার নিজস্ব অর্থ থেকে এই অনুদান সুবিধাবঞ্চিত মানুষের খাদ্য তহবিলে জমা হচ্ছে।
              </p>
            </div>

            {/* Trust & Transparency Badges */}
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-page-bg/80 border border-border-muted/80 text-xs text-main-text/90 font-medium shadow-2xs">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>উদ্যোক্তার নিজস্ব অর্থায়ন</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-page-bg/80 border border-border-muted/80 text-xs text-main-text/90 font-medium shadow-2xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                <span>লাইভ বিতরণ ভিডিও ও স্বচ্ছ হিসাব</span>
              </div>
            </div>
          </div>

          {/* Facebook CTA Card Area */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-center gap-3 shrink-0 lg:border-l lg:border-border-muted/80 lg:pl-6 pt-2 lg:pt-0">
            <div className="text-left sm:text-left lg:text-right">
              <span className="text-[11px] font-bold uppercase tracking-wider text-main-text-muted block">
                লাইভ আপডেট ও ভিডিও দেখতে
              </span>
              <span className="text-xs font-semibold text-main-text">
                উদ্যোগে: <strong className="text-brand-primary font-bold">Assaduzzaman</strong>
              </span>
            </div>

            <a
              href="https://www.facebook.com/me.assaduzzaman"
              target="_blank"
              rel="noopener noreferrer"
              className="group/fb inline-flex items-center justify-center gap-2.5 px-5 py-2.5 sm:py-3 rounded-2xl bg-gradient-to-r from-[#1877F2] to-[#0D65D9] hover:from-[#166fe5] hover:to-[#0b58be] text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-xl hover:shadow-[#1877F2]/25 transition-all duration-200 active:scale-[0.98] shrink-0"
            >
              <div className="w-5 h-5 rounded-md bg-white/20 flex items-center justify-center group-hover/fb:scale-110 transition-transform">
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </div>
              <span>ফেসবুক পেজ ফলো করুন</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80 group-hover/fb:opacity-100 group-hover/fb:translate-x-0.5 transition-all" />
            </a>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 2. THE MAIN ATTRACTION: LARGE SHAREABLE ORDER POSTER            */}
      {/* ============================================================== */}
      <section id="order-share-poster" className="pt-2">
        <OrderShareSection
          orderCode={orderStatus.public_order_code}
          items={orderStatus.items}
          totalBdt={orderStatus.display_total_bdt}
          riderJoke={currentJokeDialogue}
          pseudonym={storedCustomerName || orderStatus.pseudonym}
          contributionAmount={contribution?.amount_bdt}
          verifiedContributionAmount={isContributionVerified ? contribution.amount_bdt : undefined}
          autoDownload={Boolean(justOrdered)}
        />
      </section>

      {/* ============================================================== */}
      {/* 3. ডেলিভারির কাল্পনিক গল্প (সম্পূর্ণ উন্মুক্ত ও ইন্টারঅ্যাক্টিভ) */}
      {/* ============================================================== */}
      <section className="rounded-3xl bg-card-surface border border-border-muted shadow-warm-xs overflow-hidden p-5 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border-muted/50">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">🛵</span>
            <h2 className="font-extrabold text-base sm:text-lg text-main-text">
              ডেলিভারির কাল্পনিক গল্প
            </h2>
          </div>

          {/* Live Drama / Auto-play status pill */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleAutoPlay}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all ${
                isAutoPlaying
                  ? 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/30'
                  : 'bg-page-bg text-main-text-muted border border-border-muted hover:text-main-text'
              }`}
            >
              {isAutoPlaying ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  <span>লাইভ ড্রামা চলছে</span>
                  <Pause className="w-3 h-3 ml-1 opacity-70" />
                </>
              ) : isFinalPunchline ? (
                <>
                  <span>ড্রামা সমাপ্ত</span>
                  <RotateCcw className="w-3 h-3 ml-1 text-brand-primary" />
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 text-brand-primary" />
                  <span>অটো-প্লে চালু করুন</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Rider Identity, Progress Bar & Quick Actions */}
        <div className="space-y-3 p-4 sm:p-5 rounded-2xl bg-page-bg border border-border-muted">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-brand-primary text-white flex items-center justify-center text-2xl shadow-xs shrink-0">
                🛵
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-extrabold text-main-text">
                    রফিক ভাই (বাঙালি জ্যাম যোদ্ধা)
                  </span>
                  <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded-md">
                    ★ ৪.৯
                  </span>
                </div>
                <div className="text-xs text-main-text-muted flex items-center gap-1.5">
                  <span>বর্তমান অবস্থা:</span>
                  <strong className={isFinalPunchline ? 'text-rose-600 font-extrabold' : 'text-brand-primary font-bold'}>
                    {currentStep.title}
                  </strong>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsCallModalOpen(true)}
                className="gap-1.5 text-xs bg-card-surface border-brand-primary/40 text-brand-primary hover:bg-brand-primary hover:text-white"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>রাইডারকে কল দিন</span>
              </Button>

              {!isFinalPunchline ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleNextStep}
                  className="gap-1 text-xs"
                >
                  <span>পরবর্তী নাটক</span>
                  <FastForward className="w-3.5 h-3.5" />
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleResetSimulation}
                  className="gap-1 text-xs bg-amber-600 hover:bg-amber-700 text-white"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>পুনরায় শুরু</span>
                </Button>
              )}
            </div>
          </div>

          {/* Smooth Progress Indicator Bar */}
          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between text-[11px] font-semibold text-main-text-muted">
              <span>অগ্রগতি: {toBengaliNumber(currentStep.progress)}%</span>
              <span>{isFinalPunchline ? '⚠️ অনন্তকালের প্রতীক্ষা' : currentStep.mapLocation}</span>
            </div>
            <div className="w-full bg-border-muted/70 h-2 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-700 ease-out ${
                  isFinalPunchline
                    ? 'bg-gradient-to-r from-brand-primary via-amber-500 to-rose-600'
                    : 'bg-gradient-to-r from-brand-primary to-amber-500'
                }`}
                style={{ width: `${currentStep.progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* 5-Step Interactive Clickable Timeline */}
        <div className="space-y-2 pt-1">
          <p className="text-[11px] font-bold text-main-text-muted uppercase tracking-wider mb-2">
            👇 যেকোনো ধাপে ক্লিক করে গল্পের অবস্থা দেখুন:
          </p>
          {TRACKING_STEPS.map((step, idx) => {
            const isCompleted = idx < activeStepIndex;
            const isCurrent = idx === activeStepIndex;
            const isLast = idx === TRACKING_STEPS.length - 1;

            return (
              <div
                key={step.key}
                role="button"
                tabIndex={0}
                onClick={() => handleStepSelect(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleStepSelect(idx);
                  }
                }}
                className={`w-full flex items-start gap-3.5 p-3 sm:p-3.5 rounded-2xl transition-all cursor-pointer text-left border ${
                  isCurrent
                    ? isLast
                      ? 'bg-rose-500/10 border-rose-500/40 shadow-xs ring-2 ring-rose-500/20'
                      : 'bg-brand-primary/10 border-brand-primary/40 shadow-xs ring-2 ring-brand-primary/20'
                    : isCompleted
                    ? 'bg-page-bg/40 hover:bg-page-bg border-border-muted/60 opacity-90'
                    : 'bg-page-bg/20 hover:bg-page-bg/70 border-transparent hover:border-border-muted/50 opacity-60 hover:opacity-100'
                }`}
              >
                <div className="flex flex-col items-center shrink-0">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      isCompleted
                        ? 'bg-emerald-600 text-white'
                        : isCurrent
                        ? isLast
                          ? 'bg-rose-600 text-white animate-bounce'
                          : 'bg-brand-primary text-white ring-4 ring-brand-primary/20'
                        : 'bg-border-muted/80 text-main-text/60'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      toBengaliNumber(idx + 1)
                    )}
                  </div>
                </div>

                <div className="flex-1 space-y-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4
                        className={`text-xs sm:text-sm font-extrabold ${
                          isCurrent
                            ? isLast
                              ? 'text-rose-600'
                              : 'text-brand-primary'
                            : isCompleted
                            ? 'text-main-text'
                            : 'text-main-text/70'
                        }`}
                      >
                        {step.title}
                      </h4>
                      {isCurrent && (
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                          isLast
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-brand-primary/15 text-brand-primary'
                        }`}>
                          বর্তমান ধাপ
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-bold text-main-text-muted shrink-0">
                      {step.delay}
                    </span>
                  </div>
                  <p className="text-xs text-main-text-muted leading-relaxed">
                    {step.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Links at the bottom of delivery story */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/recipes">
            <Button variant="outline" size="sm" className="gap-1.5 bg-card-surface text-xs">
              <BookOpen className="w-4 h-4" />
              <span>খাঁটি রেসিপি দেখুন</span>
            </Button>
          </Link>
          <Link to="/food">
            <Button variant="primary" size="sm" className="gap-1.5 text-xs">
              <Utensils className="w-4 h-4" />
              <span>নতুন অর্ডার দিন</span>
            </Button>
          </Link>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 4. পেমেন্ট ও লেনদেনের তথ্য (সবার নিচে)                            */}
      {/* ============================================================== */}
      {contribution && (
        <section className="space-y-4 pt-2">
          <PaymentInstructionsPanel
            contribution={contribution}
            onContributionUpdated={(updated) => setContribution(updated)}
          />
          {contribution.status === 'VERIFIED' && (
            <ContributionAchievementCard contribution={contribution} />
          )}
        </section>
      )}

      {/* Simulated Rider Incoming / Active Call Modal */}
      <RiderCallModal
        isOpen={isCallModalOpen}
        onClose={() => setIsCallModalOpen(false)}
        dialogueText={currentJokeDialogue}
        riderName="রফিক ভাই (বাঙালি জ্যাম যোদ্ধা)"
      />
    </div>
  );
};

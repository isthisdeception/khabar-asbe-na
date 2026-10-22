import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  Utensils,
  PhoneCall,
  ShieldAlert,
  Copy,
  Check,
  FastForward,
  RotateCcw,
} from 'lucide-react';

import { api, ApiError } from '../api/client';
import type { OrderStatusResponse, RiderJokeItem } from '../types/api';
import { formatPrice, toBengaliNumber } from '../utils/formatters';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { RiderMapIllustration } from '../components/tracking/RiderMapIllustration';
import { RiderCallModal } from '../components/tracking/RiderCallModal';
import { OrderShareSection } from '../components/share/OrderShareSection';
import { PaymentInstructionsPanel } from '../components/contribution/PaymentInstructionsPanel';
import { ContributionAchievementCard } from '../components/contribution/ContributionAchievementCard';
import type { ContributionSummary } from '../types/api';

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
  const locationState = location.state as { justOrdered?: boolean; contribution?: ContributionSummary } | null;
  const justOrdered = locationState?.justOrdered;

  const [orderStatus, setOrderStatus] = useState<OrderStatusResponse | null>(null);
  const [contribution, setContribution] = useState<ContributionSummary | null>(
    locationState?.contribution || null
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Simulation step state (0 to 4)
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [isCallModalOpen, setIsCallModalOpen] = useState<boolean>(false);
  const [hasCopiedCode, setHasCopiedCode] = useState<boolean>(false);
  const [autoAdvance, setAutoAdvance] = useState<boolean>(true);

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

      // Determine initial step from backend status if present
      const foundIdx = TRACKING_STEPS.findIndex((s) => s.key === data.status);
      if (foundIdx >= 0) {
        setActiveStepIndex(foundIdx);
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

  // Deterministic automatic timeline progression
  useEffect(() => {
    if (!autoAdvance || activeStepIndex >= TRACKING_STEPS.length - 1) return;

    // Advance timeline every 6 seconds
    const interval = setInterval(() => {
      setActiveStepIndex((prev) => {
        const next = prev + 1;
        // When reaching rider_stuck (step 3), automatically show call prompt modal
        if (next === 3) {
          setIsCallModalOpen(true);
        }
        return next;
      });
    }, 6000);

    return () => clearInterval(interval);
  }, [autoAdvance, activeStepIndex]);

  const currentStep = TRACKING_STEPS[activeStepIndex] || TRACKING_STEPS[0];
  const isFinalPunchline = activeStepIndex === TRACKING_STEPS.length - 1;

  // Selected rider joke dialogue
  const currentJokeDialogue = useMemo(() => {
    if (orderStatus?.rider_jokes && orderStatus.rider_jokes.length > 0) {
      // Pick a joke matching current stage
      const matching = orderStatus.rider_jokes.find(
        (j: RiderJokeItem) => j.event_type === 'traffic' || j.event_type === 'tea_break'
      );
      return matching?.dialogue_bn;
    }
    return undefined;
  }, [orderStatus]);

  const handleCopyCode = () => {
    if (orderCode) {
      navigator.clipboard.writeText(orderCode);
      setHasCopiedCode(true);
      setTimeout(() => setHasCopiedCode(false), 2000);
    }
  };

  const handleNextStep = () => {
    if (activeStepIndex < TRACKING_STEPS.length - 1) {
      const next = activeStepIndex + 1;
      setActiveStepIndex(next);
      if (next === 3) {
        setIsCallModalOpen(true);
      }
    }
  };

  const handleResetSimulation = () => {
    setActiveStepIndex(0);
    setAutoAdvance(true);
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto py-12 space-y-6">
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

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-16">
      {/* 1. Header & Live Indicator */}
      <div className="text-center space-y-3">
        <div className="flex items-center justify-center gap-2">
          <Badge variant="primary" size="md">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping mr-1 motion-reduce:animate-none" />
            <span>লাইভ রাইডার ট্র্যাকিং সিমুলেটর</span>
          </Badge>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold text-main-text tracking-tight">
          কোথায় আপনার খাবার?
        </h1>

        {/* Just Ordered Celebration Notice with brand punchline */}
        {justOrdered && (
          <div className="bg-gradient-to-r from-amber-500/15 via-brand-primary/10 to-amber-500/15 border-2 border-brand-primary/30 text-main-text rounded-3xl p-5 sm:p-6 text-center space-y-3 shadow-warm-xs">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>অর্ডার কনফার্ম! কিন্তু খাবার আসবে না! 💀</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-main-text">
              আপনার খাবার রওনা দিয়েছে… কল্পনায়! 😭
            </h2>
            <p className="text-xs sm:text-sm text-main-text/75 max-w-md mx-auto leading-relaxed">
              বাস্তবে কোনো খাবার ডেলিভারি হবে না। বন্ধুদের সাথে এই কৌতুক শেয়ার করতে নিচের পোস্টারটি দেখুন বা ডাউনলোড করুন!
            </p>
            <div className="pt-1">
              <a
                href="#order-share-poster"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-primary text-white text-xs sm:text-sm font-extrabold hover:bg-brand-primary/90 transition-all shadow-warm-xs"
              >
                <span>শেয়ারেবল পোস্টার দেখুন ও ডাউনলোড করুন ↓</span>
              </a>
            </div>
          </div>
        )}

        {/* Public Order Code Badge with Copy & Share CTA */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <div className="inline-flex items-center gap-2 bg-card-surface border border-border-muted px-4 py-2 rounded-2xl shadow-xs">
            <span className="text-xs text-main-text/60 font-semibold">অর্ডার কোড:</span>
            <span className="font-mono font-extrabold text-sm sm:text-base text-brand-primary">
              {orderStatus.public_order_code}
            </span>
            <button
              type="button"
              onClick={handleCopyCode}
              className="p-1 text-main-text/50 hover:text-brand-primary transition-colors focus-visible:outline-none"
              title="কোড কপি করুন"
              aria-label="অর্ডার কোড কপি করুন"
            >
              {hasCopiedCode ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>

          <a
            href="#order-share-poster"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:from-amber-500/30 hover:to-orange-500/30 text-amber-950 border border-amber-300 text-xs font-black transition-all active:scale-95 shadow-2xs"
          >
            <span>🖼️ অর্ডার পোস্টার (১০৮০×১৩৫০ PNG)</span>
          </a>
        </div>
      </div>

      {/* Contribution Panel (Send Money / Status / Achievement Card) */}
      {contribution && (
        <section className="space-y-6">
          <PaymentInstructionsPanel
            contribution={contribution}
            onContributionUpdated={(updated) => setContribution(updated)}
          />

          {contribution.status === 'VERIFIED' && (
            <ContributionAchievementCard contribution={contribution} />
          )}
        </section>
      )}

      {/* 2. Stylized Route Map Illustration */}
      <RiderMapIllustration
        progressPercent={currentStep.progress}
        isPunchline={isFinalPunchline}
        statusNote={currentStep.mapLocation}
      />

      {/* 3. Rider Profile & Fast Controls Card */}
      <div className="rounded-3xl bg-card-surface border border-border-muted p-5 sm:p-7 shadow-warm-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border-muted/60">
          {/* Rider Avatar & Info */}
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-primary to-brand-primary-hover text-white flex items-center justify-center text-2xl shadow-warm-xs">
              🛵
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base sm:text-lg text-main-text">
                  রফিক ভাই
                </h3>
                <span className="px-2.5 py-0.5 rounded-lg bg-amber-100 text-amber-900 text-xs font-bold border border-amber-200">
                  ★ ৪.৯
                </span>
              </div>
              <p className="text-xs sm:text-sm text-main-text-muted mt-0.5 font-medium">
                যানবাহন: লাল ডিসকভার বাইক • অজুহাতে সেরা জ্যাম যোদ্ধা
              </p>
            </div>
          </div>

          {/* Call Rider Simulated Button */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsCallModalOpen(true)}
              className="gap-2 bg-card-surface border-brand-primary/40 text-brand-primary hover:bg-brand-primary/10 shadow-xs"
            >
              <PhoneCall className="w-4 h-4" />
              <span>রাইডারকে কল দিন (সিমুলেশন)</span>
            </Button>
          </div>
        </div>

        {/* Step Controller (Fast forward / manual test controls) */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-main-text/75 pt-1">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-brand-primary" />
            <span>
              বর্তমান পর্ব: <strong>{currentStep.title}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleNextStep}
              disabled={isFinalPunchline}
              className="inline-flex items-center gap-1 font-bold text-brand-primary hover:underline disabled:opacity-30 disabled:no-underline"
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>পরবর্তী নাটক দেখুন</span>
            </button>

            {isFinalPunchline && (
              <button
                type="button"
                onClick={handleResetSimulation}
                className="inline-flex items-center gap-1 font-bold text-amber-800 hover:underline ml-2"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>পুনরায় শুরু করুন</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4. Timeline Events Progression */}
      <Card className="p-6 sm:p-8 space-y-6">
        <h3 className="font-extrabold text-lg text-main-text">
          ডেলিভারি ট্র্যাকিং টাইমলাইন
        </h3>

        <div className="space-y-6">
          {TRACKING_STEPS.map((step, idx) => {
            const isCompleted = idx < activeStepIndex;
            const isCurrent = idx === activeStepIndex;

            return (
              <div key={step.key} className="flex items-start gap-4">
                {/* Status Dot / Number */}
                <div className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                      isCompleted
                        ? 'bg-emerald-600 text-white ring-4 ring-emerald-100'
                        : isCurrent
                        ? idx === TRACKING_STEPS.length - 1
                          ? 'bg-rose-600 text-white ring-4 ring-rose-100'
                          : 'bg-brand-primary text-white ring-4 ring-brand-primary/20 animate-pulse motion-reduce:animate-none'
                        : 'bg-border-muted/70 text-main-text/50'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      toBengaliNumber(idx + 1)
                    )}
                  </div>

                  {idx < TRACKING_STEPS.length - 1 && (
                    <div
                      className={`w-0.5 h-10 my-1 transition-colors duration-500 ${
                        idx < activeStepIndex ? 'bg-emerald-500' : 'bg-border-muted'
                      }`}
                    />
                  )}
                </div>

                {/* Step Text */}
                <div className="flex-1 pt-0.5 space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h4
                      className={`text-sm sm:text-base font-extrabold ${
                        isCurrent
                          ? idx === TRACKING_STEPS.length - 1
                            ? 'text-rose-600'
                            : 'text-brand-primary'
                          : isCompleted
                          ? 'text-main-text'
                          : 'text-main-text/50'
                      }`}
                    >
                      {step.title}
                    </h4>
                    <span className="text-xs font-semibold text-main-text/50 shrink-0">
                      {step.delay}
                    </span>
                  </div>
                  <p
                    className={`text-xs sm:text-sm ${
                      isCurrent || isCompleted
                        ? 'text-main-text/80'
                        : 'text-main-text/40'
                    }`}
                  >
                    {step.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* 5. Final Punchline Card (Revealed at step 4) */}
      {isFinalPunchline && (
        <Card className="p-6 sm:p-10 bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 border-2 border-amber-300 text-center space-y-5 animate-in zoom-in-95 duration-300 shadow-warm-md">
          <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto text-3xl shadow-inner">
            <AlertTriangle className="w-8 h-8 text-amber-800" />
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl sm:text-3xl font-black text-amber-950 tracking-tight">
              খাবার আসবে না! কিন্তু আসল ক্ষুধা তো মেটেনি?
            </h3>
            <p className="text-sm sm:text-base text-amber-900/85 max-w-lg mx-auto leading-relaxed">
              যেমনটা আমরা শুরু থেকেই বলেছিলাম—এটি একটি সম্পূর্ণ বিনোদনমূলক প্যারোডি সিমুলেটর! আপনি কোনো টাকা দেননি, তাই বাস্তবে খাবারও আসেনি। তবে খাঁটি স্বাদের খাবারের ক্ষুধা মেটাতে আমাদের রেসিপি দেখে নিজেই রান্না করে ফেলুন!
            </p>
          </div>

          <div className="flex flex-wrap justify-center items-center gap-3 pt-3">
            <Link to="/recipes">
              <Button variant="primary" size="lg" className="gap-2 shadow-warm-sm">
                <BookOpen className="w-5 h-5" />
                <span>বাঙালি রেসিপি দেখুন</span>
              </Button>
            </Link>

            <Link to="/food">
              <Button variant="outline" size="lg" className="gap-2 bg-card-surface shadow-xs">
                <Utensils className="w-5 h-5" />
                <span>আবার নতুন অর্ডার দিন</span>
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {/* 6. Shareable Social Media Order Poster (1080x1350 PNG) */}
      <section id="order-share-poster" className="scroll-mt-20">
        <OrderShareSection
          orderCode={orderStatus.public_order_code}
          items={orderStatus.items}
          totalBdt={orderStatus.display_total_bdt}
          riderJoke={currentJokeDialogue}
          autoDownload={Boolean(justOrdered)}
        />
      </section>

      {/* 7. Order Snapshot Summary Card (No Customer PII) */}
      <div className="rounded-3xl bg-card-surface border border-border-muted p-6 sm:p-7 shadow-warm-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-border-muted/60">
          <h3 className="font-extrabold text-base text-main-text">
            অর্ডারের সারাংশ
          </h3>
          <span className="text-xs font-mono font-bold text-brand-primary">
            {orderStatus.public_order_code}
          </span>
        </div>

        <div className="space-y-2 text-xs sm:text-sm">
          {orderStatus.items.map((item, i) => (
            <div key={i} className="flex justify-between items-center py-1.5 border-b border-border-muted/40 last:border-none">
              <div>
                <span className="font-bold text-main-text">{item.food_name_bn}</span>
                <span className="text-main-text/60 ml-2">× {toBengaliNumber(item.quantity)}</span>
              </div>
              <span className="font-extrabold text-main-text">
                {formatPrice(item.line_total_bdt)}
              </span>
            </div>
          ))}

          <div className="pt-2 flex justify-between items-baseline font-extrabold text-sm sm:text-base border-t border-border-muted/60">
            <span>সর্বমোট মূল্য:</span>
            <span className="text-brand-primary text-xl font-black">
              {formatPrice(orderStatus.display_total_bdt)}
            </span>
          </div>
        </div>

        {/* Fictional simulator notice */}
        <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900/80 flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>
            {orderStatus.disclaimer_bn ||
              'এটি একটি বিনোদনমূলক ফুড সিমুলেটর। বাস্তবে কোনো খাবার আসবে না।'}
          </span>
        </div>
      </div>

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

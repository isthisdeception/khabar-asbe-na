import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  PhoneCall,
  Utensils,
  BookOpen,
  FastForward,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';

import { api, ApiError } from '../api/client';
import type { OrderStatusResponse, RiderJokeItem, ContributionSummary } from '../types/api';
import { formatPrice, toBengaliNumber } from '../utils/formatters';
import { getPosterJoke } from '../utils/posterExport';
import { Button } from '../components/ui/Button';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { OrderShareSection } from '../components/share/OrderShareSection';
import { RiderMapIllustration } from '../components/tracking/RiderMapIllustration';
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

  // Compact Collapsible Sections (all collapsed by default to keep page short & focused)
  const [showOrderDetails, setShowOrderDetails] = useState<boolean>(false);
  const [showDeliveryStory, setShowDeliveryStory] = useState<boolean>(false);

  // Simulation timeline state
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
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
  const isContributionPending =
    contribution &&
    (contribution.status === 'AWAITING_PAYMENT' ||
      contribution.status === 'PENDING_VERIFICATION');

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
        <p className="text-sm sm:text-base text-main-text/80 max-w-lg mx-auto leading-relaxed font-medium">
          এবার বন্ধুরাও দেখুক আপনার কাল্পনিক অর্ডার।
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

          {/* Short Funny Status Pill */}
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-rose-500/10 text-rose-700 font-semibold border border-rose-500/20">
            <span>রাইডার রওনা দিয়েছেন... কল্পনায়! 💀</span>
          </span>
        </div>

        {/* Separate Contribution Verification Status (Keeping fictional order & real donation separate) */}
        {isContributionPending && (
          <div className="max-w-md mx-auto p-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium flex items-center justify-center gap-2 shadow-2xs">
            <Clock className="w-4 h-4 text-amber-700 shrink-0" />
            <span>আপনার অবদানের লেনদেন যাচাইয়ের অপেক্ষায় রয়েছে।</span>
          </div>
        )}

        {isContributionVerified && (
          <div className="max-w-md mx-auto p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center justify-center gap-2 shadow-2xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              আপনার ৳{toBengaliNumber(contribution.amount_bdt)} অবদান সফলভাবে যাচাই হয়েছে। মানবিক কাজে সহায়তার জন্য ধন্যবাদ! 💚
            </span>
          </div>
        )}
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
      {/* 3. COLLAPSIBLE ACCORDION: অর্ডারের বিস্তারিত দেখুন              */}
      {/* ============================================================== */}
      <div className="rounded-3xl bg-card-surface border border-border-muted shadow-warm-xs overflow-hidden">
        <button
          type="button"
          onClick={() => setShowOrderDetails((prev) => !prev)}
          className="w-full flex items-center justify-between p-4 sm:p-5 text-left font-extrabold text-sm sm:text-base text-main-text hover:bg-page-bg/50 transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <Utensils className="w-4 h-4 text-brand-primary" />
            <span>অর্ডারের বিস্তারিত দেখুন</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-lg bg-page-bg border border-border-muted text-main-text/70">
              {toBengaliNumber(orderStatus.items.length)}টি আইটেম
            </span>
          </div>
          {showOrderDetails ? (
            <ChevronUp className="w-5 h-5 text-main-text-muted" />
          ) : (
            <ChevronDown className="w-5 h-5 text-main-text-muted" />
          )}
        </button>

        {showOrderDetails && (
          <div className="p-4 sm:p-6 pt-0 space-y-4 border-t border-border-muted/50">
            {/* Items Breakdown */}
            <div className="space-y-2 pt-3 text-xs sm:text-sm">
              {orderStatus.items.map((item, i) => (
                <div
                  key={i}
                  className="flex justify-between items-center py-2 border-b border-border-muted/40 last:border-none"
                >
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
                <span>সর্বমোট কাল্পনিক মূল্য:</span>
                <span className="text-brand-primary text-xl font-black">
                  {formatPrice(orderStatus.display_total_bdt)}
                </span>
              </div>
            </div>

            {/* Zero-taka Parody Notice */}
            <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900/80 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                এটি একটি সম্পূর্ণ বিনোদনমূলক সিমুলেটর। কোনো টাকা কাটা হয়নি এবং বাস্তবে খাবারও আসবে না।
              </span>
            </div>

            {/* Contribution Panel inside accordion if exists */}
            {contribution && (
              <div className="pt-2 space-y-4 border-t border-border-muted/60">
                <PaymentInstructionsPanel
                  contribution={contribution}
                  onContributionUpdated={(updated) => setContribution(updated)}
                />
                {contribution.status === 'VERIFIED' && (
                  <ContributionAchievementCard contribution={contribution} />
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* 4. COLLAPSIBLE ACCORDION: ডেলিভারির কাল্পনিক গল্প দেখুন         */}
      {/* ============================================================== */}
      <div className="rounded-3xl bg-card-surface border border-border-muted shadow-warm-xs overflow-hidden">
        <button
          type="button"
          onClick={() => setShowDeliveryStory((prev) => !prev)}
          className="w-full flex items-center justify-between p-4 sm:p-5 text-left font-extrabold text-sm sm:text-base text-main-text hover:bg-page-bg/50 transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <span className="text-base">🛵</span>
            <span>ডেলিভারির কাল্পনিক গল্প দেখুন</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-lg bg-page-bg border border-border-muted text-main-text/70">
              ৫টি পর্ব
            </span>
          </div>
          {showDeliveryStory ? (
            <ChevronUp className="w-5 h-5 text-main-text-muted" />
          ) : (
            <ChevronDown className="w-5 h-5 text-main-text-muted" />
          )}
        </button>

        {showDeliveryStory && (
          <div className="p-4 sm:p-6 pt-0 space-y-6 border-t border-border-muted/50">
            {/* Route Map Illustration */}
            <div className="pt-3">
              <RiderMapIllustration
                progressPercent={currentStep.progress}
                isPunchline={isFinalPunchline}
                statusNote={currentStep.mapLocation}
              />
            </div>

            {/* Rider Identity & Call Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-page-bg border border-border-muted">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-primary text-white flex items-center justify-center text-lg shadow-xs">
                  🛵
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-main-text">
                    <span>রফিক ভাই (বাঙালি জ্যাম যোদ্ধা)</span>
                    <span className="text-[10px] text-amber-700 bg-amber-100 px-1 rounded">
                      ★ ৪.৯
                    </span>
                  </div>
                  <div className="text-[11px] text-main-text-muted">
                    বর্তমান অবস্থা: {currentStep.title}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsCallModalOpen(true)}
                  className="gap-1.5 text-xs bg-card-surface border-brand-primary/40 text-brand-primary"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>রাইডারকে কল দিন</span>
                </Button>

                <button
                  type="button"
                  onClick={handleNextStep}
                  disabled={isFinalPunchline}
                  className="p-2 rounded-xl text-xs font-bold text-brand-primary hover:bg-brand-primary/10 disabled:opacity-30"
                  title="পরবর্তী নাটক"
                >
                  <FastForward className="w-4 h-4" />
                </button>

                {isFinalPunchline && (
                  <button
                    type="button"
                    onClick={handleResetSimulation}
                    className="p-2 rounded-xl text-xs font-bold text-amber-800 hover:bg-amber-100"
                    title="পুনরায় শুরু"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* 5-Step Timeline */}
            <div className="space-y-4 pt-1">
              {TRACKING_STEPS.map((step, idx) => {
                const isCompleted = idx < activeStepIndex;
                const isCurrent = idx === activeStepIndex;

                return (
                  <div key={step.key} className="flex items-start gap-3.5">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                          isCompleted
                            ? 'bg-emerald-600 text-white'
                            : isCurrent
                            ? idx === TRACKING_STEPS.length - 1
                              ? 'bg-rose-600 text-white'
                              : 'bg-brand-primary text-white animate-pulse'
                            : 'bg-border-muted/70 text-main-text/50'
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          toBengaliNumber(idx + 1)
                        )}
                      </div>
                      {idx < TRACKING_STEPS.length - 1 && (
                        <div
                          className={`w-0.5 h-6 my-1 ${
                            idx < activeStepIndex ? 'bg-emerald-500' : 'bg-border-muted'
                          }`}
                        />
                      )}
                    </div>

                    <div className="flex-1 space-y-0.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <h4
                          className={`text-xs sm:text-sm font-extrabold ${
                            isCurrent
                              ? 'text-brand-primary'
                              : isCompleted
                              ? 'text-main-text'
                              : 'text-main-text/50'
                          }`}
                        >
                          {step.title}
                        </h4>
                        <span className="text-[11px] text-main-text/50">{step.delay}</span>
                      </div>
                      <p className="text-xs text-main-text-muted">{step.subtitle}</p>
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
          </div>
        )}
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

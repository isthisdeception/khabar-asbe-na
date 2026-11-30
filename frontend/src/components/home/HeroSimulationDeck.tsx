import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import type { FoodItem } from '../../types/api';
import { formatPrice } from '../../utils/formatters';
import { Button } from '../ui/Button';

interface HeroSimulationDeckProps {
  featuredFood?: FoodItem | null;
  onQuickAdd?: () => void;
}

const STEP_DURATION_MS = 4000;

export const HeroSimulationDeck: React.FC<HeroSimulationDeckProps> = ({
  featuredFood,
  onQuickAdd,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const animationFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(performance.now());
  const elapsedRef = useRef<number>(0);

  const nextStep = useCallback(() => {
    setCurrentStep((prev) => (prev + 1) % 3);
    elapsedRef.current = 0;
    setProgress(0);
  }, []);

  const goToStep = (step: number) => {
    setCurrentStep(step);
    elapsedRef.current = 0;
    setProgress(0);
  };

  // Progress animation and auto-swap timer
  useEffect(() => {
    const loop = (time: number) => {
      const delta = time - lastTimeRef.current;
      lastTimeRef.current = time;

      if (!isPaused) {
        elapsedRef.current += delta;
        const newProgress = Math.min(100, (elapsedRef.current / STEP_DURATION_MS) * 100);
        setProgress(newProgress);

        if (elapsedRef.current >= STEP_DURATION_MS) {
          nextStep();
        }
      }

      animationFrameRef.current = requestAnimationFrame(loop);
    };

    lastTimeRef.current = performance.now();
    animationFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPaused, nextStep]);

  // Card definitions
  const foodName = featuredFood?.name_bn || 'পুরান ঢাকার খাসির কাচ্চি বিরিয়ানি';
  const foodCategory = featuredFood?.category_name_bn || 'বিরিয়ানি, কাচ্চি ও পোলাও';
  const foodPrice = featuredFood?.price_bdt || 380;
  const foodDesc =
    featuredFood?.short_description_bn ||
    'ঘিয়ে ভাজা আলু, জাফরানি বাসমতী ও নরম খাসির মাংসের কাচ্চি।';
  const foodSlug = featuredFood?.slug || 'puran-dhaka-kacchi-biryani';
  const foodImage = featuredFood?.image_url || '/images/foods/puran-dhaka-kacchi-biryani.jpg';

  const cards = [
    // ----------------------------------------------------
    // CARD 1: খাবার বাছাই ও কাল্পনিক অর্ডার
    // ----------------------------------------------------
    {
      id: 0,
      headerBadge: 'ধাপ ১: খাবার বাছাই 🍛',
      headerBadgeClass: 'bg-amber-500/10 text-amber-800',
      headerSubtitle: foodCategory,
      content: (
        <div className="flex flex-col justify-between h-full space-y-2.5 sm:space-y-3.5">
          {/* Food Photography */}
          <div className="h-36 sm:h-48 rounded-2xl overflow-hidden relative group bg-page-bg border border-border-muted/50 shrink-0">
            <img
              src={foodImage}
              alt={foodName}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="eager"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/images/foods/puran-dhaka-kacchi-biryani.jpg';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none" />

            {/* Instant Confirmation Floating Tag */}
            <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-xl bg-card-surface/90 backdrop-blur-md border border-border-muted text-[10px] sm:text-[11px] font-bold text-main-text flex items-center gap-1.5 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>৳০-তে অর্ডার হবে</span>
            </div>

            {/* Fictional price tag */}
            <div className="absolute bottom-2 right-2 sm:bottom-2.5 sm:right-2.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-card-surface/95 backdrop-blur-md border border-border-muted text-right shadow-xs">
              <div className="text-[9px] sm:text-[10px] font-bold text-main-text-muted leading-none">কাল্পনিক মূল্য</div>
              <div className="text-xs sm:text-sm font-black text-main-text mt-0.5">
                {formatPrice(foodPrice)}
              </div>
            </div>
          </div>

          <div className="space-y-0.5 sm:space-y-1">
            <h3 className="font-extrabold text-sm sm:text-base md:text-lg text-main-text line-clamp-1">
              {foodName}
            </h3>
            <p className="text-xs sm:text-sm text-main-text/75 line-clamp-1 sm:line-clamp-2 leading-relaxed">
              {foodDesc}
            </p>
          </div>

          <div className="pt-2 flex items-center justify-between gap-3 border-t border-border-muted/60">
            <Link
              to={`/food/${foodSlug}`}
              className="text-xs sm:text-sm font-bold text-main-text/80 hover:text-brand-primary transition-colors"
            >
              বিস্তারিত দেখুন →
            </Link>

            <Button
              size="sm"
              variant="primary"
              onClick={onQuickAdd}
              className="gap-1.5 shadow-xs py-1.5 px-3 text-xs sm:text-sm"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>অর্ডার করুন</span>
            </Button>
          </div>
        </div>
      ),
    },

    // ----------------------------------------------------
    // CARD 2: রাইডার ট্র্যাকিং ও হাস্যকর অজুহাত
    // ----------------------------------------------------
    {
      id: 1,
      headerBadge: 'ধাপ ২: রাইডার ট্র্যাকিং 🛵',
      headerBadgeClass: 'bg-emerald-500/10 text-emerald-800',
      headerSubtitle: 'লাইভ ট্রাফিক আপডেট',
      content: (
        <div className="flex flex-col justify-between h-full space-y-2.5 sm:space-y-3.5">
          {/* Simulation Parody Map / Tracking Area */}
          <div className="h-36 sm:h-48 rounded-2xl overflow-hidden relative p-3 bg-gradient-to-br from-page-bg via-card-surface to-brand-primary-light border border-border-muted/70 flex flex-col justify-between shrink-0">
            {/* Rider Identity Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-brand-primary text-white flex items-center justify-center font-bold text-xs sm:text-sm shadow-xs">
                  🛵
                </div>
                <div>
                  <div className="text-[11px] sm:text-xs font-bold text-main-text flex items-center gap-1.5">
                    <span>রাইডার রফিক মিয়া</span>
                    <span className="text-[9px] sm:text-[10px] text-amber-600 font-extrabold bg-amber-500/15 px-1 rounded">
                      ★ ৪.৯
                    </span>
                  </div>
                  <div className="text-[9px] sm:text-[10px] text-main-text-muted">
                    ১,৪২০টি কাল্পনিক অর্ডার
                  </div>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-700 text-[9px] sm:text-[10px] font-bold whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                <span>জ্যামে আটকে আছে</span>
              </span>
            </div>

            {/* Funny Rider Speech Bubble */}
            <div className="my-auto rounded-xl bg-card-surface p-2 sm:p-2.5 border border-border-muted shadow-2xs relative">
              <div className="text-[10px] sm:text-[11px] font-semibold text-main-text/90 leading-relaxed italic line-clamp-2">
                “ভাই, মগবাজার মোড়ে মেলা জ্যাম! একটু গরম চা খাইয়া রওয়ানা দিতাছি...” ☕
              </div>
            </div>

            {/* Mini Telemetry Bar */}
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2 pt-1 border-t border-border-muted/50 text-center">
              <div className="bg-page-bg rounded-lg py-0.5 sm:py-1">
                <div className="text-[8px] sm:text-[9px] text-main-text-muted font-semibold">আনুমানিক সময়</div>
                <div className="text-[11px] sm:text-xs font-bold text-brand-primary">অনন্তকাল...</div>
              </div>
              <div className="bg-page-bg rounded-lg py-0.5 sm:py-1">
                <div className="text-[8px] sm:text-[9px] text-main-text-muted font-semibold">গতিবেগ</div>
                <div className="text-[11px] sm:text-xs font-bold text-main-text">০ কিমি/ঘণ্টা</div>
              </div>
              <div className="bg-page-bg rounded-lg py-0.5 sm:py-1">
                <div className="text-[8px] sm:text-[9px] text-main-text-muted font-semibold">সম্ভাবনা</div>
                <div className="text-[11px] sm:text-xs font-bold text-rose-600">০%</div>
              </div>
            </div>
          </div>

          <div className="space-y-0.5 sm:space-y-1 pb-1">
            <h3 className="font-extrabold text-sm sm:text-base md:text-lg text-main-text line-clamp-1">
              রাইডারের আজব বাহানা ও নিখোঁজ রহস্য
            </h3>
            <p className="text-xs sm:text-sm text-main-text/75 line-clamp-1 sm:line-clamp-2 leading-relaxed">
              কখনো টায়ার পাংচার, কখনো বিড়াল রাস্তা পার হওয়া — রাইডার জ্যামেই আটকে থাকবে!
            </p>
          </div>
        </div>
      ),
    },

    // ----------------------------------------------------
    // CARD 3: খাবার আসবে না — চরম সত্য
    // ----------------------------------------------------
    {
      id: 2,
      headerBadge: 'ধাপ ৩: চরম সত্য 💔😂',
      headerBadgeClass: 'bg-rose-500/10 text-rose-800',
      headerSubtitle: 'সিমুলেশন সম্পন্ন',
      content: (
        <div className="flex flex-col justify-between h-full space-y-2.5 sm:space-y-3.5">
          {/* Big Stamp Comedy Banner */}
          <div className="h-36 sm:h-48 rounded-2xl overflow-hidden relative p-3.5 bg-gradient-to-br from-rose-50 via-card-surface to-brand-primary-light/40 border border-rose-200/80 flex flex-col items-center justify-center text-center space-y-2 shrink-0">
            {/* Red Rubber Stamp Badge */}
            <div className="inline-block border-2 border-dashed border-rose-600 rounded-xl px-4 py-1.5 -rotate-2 bg-rose-500/10 shadow-2xs">
              <span className="text-sm sm:text-lg font-black text-rose-600 tracking-wider">
                খাবার আসবে না ❌
              </span>
            </div>

            <div className="space-y-0.5 sm:space-y-1">
              <div className="text-xs sm:text-sm font-black text-main-text">
                কাল্পনিক অর্ডারে বাস্তব মানবিকতা
              </div>
              <p className="text-[10px] sm:text-xs text-main-text/75 max-w-[280px] leading-relaxed line-clamp-2">
                রাইডার নিখোঁজ! কোনো ডেলিভারি হবে না — শুধুই নির্মল বিনোদন ও বন্ধুদের সাথে মজার অভিজ্ঞতা।
              </p>
            </div>
          </div>

          <div className="space-y-0.5 sm:space-y-1 pb-1">
            <h3 className="font-extrabold text-sm sm:text-base md:text-lg text-main-text line-clamp-1">
              হতাশা ভুলে আড্ডা জমিয়ে তুলুন!
            </h3>
            <p className="text-xs sm:text-sm text-main-text/75 line-clamp-1 sm:line-clamp-2 leading-relaxed">
              আপনার কাল্পনিক অর্ডারের মজার গল্পটি বন্ধুদের সাথে শেয়ার করুন আর হাসিখুশি সময় কাটান।
            </p>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div
      className="space-y-3.5 sm:space-y-4"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* 3D Interactive Card Stack Deck */}
      <div className="relative min-h-[360px] sm:min-h-[420px]">
        {cards.map((card, i) => {
          // Relative position in cyclic stack: 0 = active/front, 1 = middle/behind, 2 = bottom/back
          const diff = (i - currentStep + 3) % 3;

          let transformStyle = '';
          let opacity = 1;
          let zIndex = 30;
          let pointerEvents: 'auto' | 'none' = 'none';

          if (diff === 0) {
            transformStyle = 'translate3d(0, 0, 0) scale(1) rotate(0deg)';
            opacity = 1;
            zIndex = 30;
            pointerEvents = 'auto';
          } else if (diff === 1) {
            transformStyle = 'translate3d(4px, -6px, 0) scale(0.97) rotate(1deg)';
            opacity = 0.7;
            zIndex = 20;
          } else {
            transformStyle = 'translate3d(8px, -12px, 0) scale(0.94) rotate(2deg)';
            opacity = 0.4;
            zIndex = 10;
          }

          return (
            <div
              key={card.id}
              style={{
                transform: transformStyle,
                opacity,
                zIndex,
                pointerEvents,
                transition: 'all 500ms cubic-bezier(0.25, 1, 0.5, 1)',
              }}
              className="absolute inset-0 rounded-3xl bg-card-surface border border-border-muted p-4 sm:p-5 shadow-warm-sm flex flex-col justify-between overflow-hidden will-change-transform"
            >
              {/* Card Header */}
              <div className="flex items-center justify-between gap-2 shrink-0">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0 ${card.headerBadgeClass}`}
                >
                  <span>{card.headerBadge}</span>
                </span>
                <span className="text-[11px] sm:text-xs font-semibold text-main-text/60 truncate text-right">
                  {card.headerSubtitle}
                </span>
              </div>

              {/* Card Body */}
              <div className="flex-1 pt-2 sm:pt-2.5">
                {card.content}
              </div>
            </div>
          );
        })}
      </div>

      {/* Step Indicators & Auto-play Controls */}
      <div className="space-y-2 pt-1">
        {/* 3 Interactive Step Pill Buttons with clean responsive text */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          {[
            { step: 0, labelShort: '১. খাবার', labelFull: '১. খাবার বাছাই' },
            { step: 1, labelShort: '২. ট্র্যাকিং', labelFull: '২. ট্র্যাকিং' },
            { step: 2, labelShort: '৩. ফলাফল', labelFull: '৩. খাবার আসবে না' },
          ].map((item) => {
            const isActive = currentStep === item.step;
            return (
              <button
                key={item.step}
                type="button"
                onClick={() => goToStep(item.step)}
                className={`py-1.5 sm:py-2 px-1 sm:px-2 rounded-xl text-xs transition-all duration-200 text-center font-bold truncate ${
                  isActive
                    ? 'bg-brand-primary text-white shadow-xs scale-[1.02]'
                    : 'bg-card-surface hover:bg-page-bg text-main-text/75 border border-border-muted/80'
                }`}
              >
                <span className="sm:hidden whitespace-nowrap">{item.labelShort}</span>
                <span className="hidden sm:inline whitespace-nowrap">{item.labelFull}</span>
              </button>
            );
          })}
        </div>

        {/* Progress Bar & Pause Hint */}
        <div className="flex items-center justify-between gap-3 px-1 text-[11px] text-main-text-muted">
          <div className="flex-1 h-1 bg-border-muted/60 rounded-full overflow-hidden">
            <div
              className="h-full bg-brand-primary rounded-full transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="shrink-0 text-[10px] font-medium">
            {isPaused ? 'পজ করা আছে' : 'অটো সোয়াপ হচ্ছে'}
          </span>
        </div>
      </div>
    </div>
  );
};

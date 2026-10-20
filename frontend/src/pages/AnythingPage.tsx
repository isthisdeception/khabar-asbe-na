import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Utensils,
  RefreshCw,
  BookOpen,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ShieldAlert,
} from 'lucide-react';

import { api } from '../api/client';
import type { FoodItem, RecipeItem } from '../types/api';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice, toBengaliNumber } from '../utils/formatters';
import {
  QUIZ_QUESTIONS,
  FALLBACK_FOODS,
  rankFoodsForQuiz,
  generateChefReason,
  type QuizAnswers,
} from '../utils/quizScoring';

const MAX_REROLLS = 3;

export const AnythingPage: React.FC = () => {
  // Catalog & Recipes
  const [catalog, setCatalog] = useState<FoodItem[]>([]);
  const [recipes, setRecipes] = useState<RecipeItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Quiz progression state
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [isResultView, setIsResultView] = useState<boolean>(false);
  const [rerollCount, setRerollCount] = useState<number>(0);

  const { addItem } = useCart();
  const { showToast } = useToast();

  // Load catalog foods & recipes on mount
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      setIsLoading(true);
      try {
        const [foodsRes, recipesRes] = await Promise.allSettled([
          api.getFoods({ page_size: 100 }),
          api.getRecipes({ page_size: 50 }),
        ]);

        if (isMounted) {
          if (foodsRes.status === 'fulfilled' && foodsRes.value.results.length > 0) {
            setCatalog(foodsRes.value.results);
          } else {
            setCatalog(FALLBACK_FOODS);
          }

          if (recipesRes.status === 'fulfilled') {
            setRecipes(recipesRes.value.results);
          }
        }
      } catch {
        if (isMounted) {
          setCatalog(FALLBACK_FOODS);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  // Compute ranked foods deterministically based on current answers
  const rankedItems = useMemo(() => {
    const pool = catalog.length > 0 ? catalog : FALLBACK_FOODS;
    return rankFoodsForQuiz(pool, answers);
  }, [catalog, answers]);

  // Current recommended food item (bounded by rerollCount)
  const currentRecommendation = useMemo(() => {
    if (rankedItems.length === 0) {
      return FALLBACK_FOODS[0];
    }
    const safeIdx = Math.min(rerollCount, rankedItems.length - 1);
    return rankedItems[safeIdx].food;
  }, [rankedItems, rerollCount]);

  // Look for matching recipe
  const matchingRecipe = useMemo(() => {
    if (!currentRecommendation) return null;
    return recipes.find((r) => r.food_slug === currentRecommendation.slug) || null;
  }, [recipes, currentRecommendation]);

  // Current question data
  const currentQuestion = QUIZ_QUESTIONS[currentStepIndex];
  const currentSelectedValue = currentQuestion ? answers[currentQuestion.key] : undefined;

  // Handle option selection
  const handleSelectOption = (optionId: string) => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.key]: optionId,
    }));
  };

  // Advance to next question or show results
  const handleNext = () => {
    if (currentStepIndex < QUIZ_QUESTIONS.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      setIsResultView(true);
      setRerollCount(0);
    }
  };

  // Back to previous question
  const handleBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  // Skip current question (leaves answer undefined)
  const handleSkip = () => {
    handleNext();
  };

  // Handle reroll (max 3 times)
  const handleReroll = () => {
    if (rerollCount < MAX_REROLLS && rerollCount < rankedItems.length - 1) {
      setRerollCount((prev) => prev + 1);
    }
  };

  // Reset quiz
  const handleRestartQuiz = () => {
    setAnswers({});
    setCurrentStepIndex(0);
    setIsResultView(false);
    setRerollCount(0);
  };

  // Add recommended dish to cart
  const handleAddToCart = () => {
    if (!currentRecommendation) return;

    addItem({
      foodId: currentRecommendation.id,
      slug: currentRecommendation.slug,
      nameBn: currentRecommendation.name_bn,
      priceBdt: currentRecommendation.price_bdt,
      quantity: 1,
      selectedOptions: [],
      imageUrl: currentRecommendation.image_url,
    });

    showToast(`“${currentRecommendation.name_bn}” কার্টে যোগ করা হয়েছে!`, 'success');
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto py-12 space-y-6">
        <LoadingSkeleton count={3} />
      </div>
    );
  }

  // 1. Result View
  if (isResultView && currentRecommendation) {
    const chefReason = generateChefReason(currentRecommendation, answers);
    const remainingRerolls = MAX_REROLLS - rerollCount;
    const isRerollExhausted = rerollCount >= MAX_REROLLS;

    return (
      <div className="space-y-8 max-w-3xl mx-auto pb-16 animate-in fade-in duration-300">
        {/* Header */}
        <div className="text-center space-y-3">
          <Badge variant="accent" size="md">
            <Sparkles className="w-4 h-4 mr-1 text-brand-primary" />
            <span>কাল্পনিক শেফের বিশেষ সুপারিশ</span>
          </Badge>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-main-text tracking-tight">
            পেয়ে গেছি আপনার মনের মতো খাবার!
          </h1>
          <p className="text-sm sm:text-base text-main-text/75 max-w-xl mx-auto">
            আপনার উত্তরগুলোর চুলচেরা বিশ্লেষণ করে আমাদের ভার্চুয়াল শেফ আপনার জন্য সেরা খাবারটি নির্ধারণ করেছেন।
          </p>
        </div>

        {/* Recommended Food Card */}
        <Card className="overflow-hidden border-2 border-brand-primary/40 bg-card-surface shadow-warm-lg space-y-0">
          <div className="relative h-64 sm:h-80 w-full overflow-hidden bg-page-bg">
            <img
              src={currentRecommendation.image_url}
              alt={currentRecommendation.name_bn}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-105 motion-reduce:transition-none"
              onError={(e) => {
                // Fallback image if remote url fails
                (e.target as HTMLImageElement).src =
                  'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&auto=format&fit=crop&q=80';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

            <div className="absolute top-4 left-4 flex flex-wrap gap-2">
              <span className="px-3 py-1 rounded-full bg-brand-primary text-white text-xs font-bold shadow-md">
                {currentRecommendation.category_name_bn}
              </span>
              {currentRecommendation.is_vegetarian && (
                <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold shadow-md">
                  নিরামিষ
                </span>
              )}
            </div>

            <div className="absolute bottom-4 left-4 right-4 text-white space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                পছন্দক্রম র‍্যাঙ্ক: #{toBengaliNumber(rerollCount + 1)}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black drop-shadow-md">
                {currentRecommendation.name_bn}
              </h2>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Price & Summary */}
            <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4 border-b border-border-muted/60">
              <p className="text-sm sm:text-base text-main-text/80 leading-relaxed max-w-lg">
                {currentRecommendation.short_description_bn}
              </p>
              <div className="text-right">
                <span className="text-xs text-main-text/60 block font-semibold">কাল্পনিক মূল্য</span>
                <span className="text-2xl sm:text-3xl font-black text-brand-primary">
                  {formatPrice(currentRecommendation.price_bdt)}
                </span>
              </div>
            </div>

            {/* Chef Reasoning Note */}
            <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/80 border border-amber-200 text-main-text space-y-1.5 shadow-xs">
              <div className="flex items-center gap-2 text-amber-900 font-extrabold text-sm sm:text-base">
                <span>👨‍🍳</span>
                <span>কাল্পনিক প্রধান শেফের মন্তব্য:</span>
              </div>
              <p className="text-xs sm:text-sm text-amber-950/85 leading-relaxed italic">
                “{chefReason}”
              </p>
            </div>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                variant="primary"
                size="lg"
                onClick={handleAddToCart}
                className="gap-2 flex-1 min-w-[200px] shadow-warm-sm"
              >
                <Utensils className="w-5 h-5" />
                <span>এটিই কার্টে নেব</span>
              </Button>

              {matchingRecipe ? (
                <Link to={`/recipes/${matchingRecipe.slug}`} className="flex-1 min-w-[180px]">
                  <Button variant="outline" size="lg" className="gap-2 w-full bg-card-surface">
                    <BookOpen className="w-5 h-5 text-brand-primary" />
                    <span>খাবারের রেসিপি দেখুন</span>
                  </Button>
                </Link>
              ) : (
                <Link to="/recipes" className="flex-1 min-w-[180px]">
                  <Button variant="outline" size="lg" className="gap-2 w-full bg-card-surface">
                    <BookOpen className="w-5 h-5 text-brand-primary" />
                    <span>অন্যান্য রেসিপি খুঁজুন</span>
                  </Button>
                </Link>
              )}
            </div>

            {/* Reroll & Reset Controls */}
            <div className="pt-4 border-t border-border-muted/60 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="w-full sm:w-auto">
                <Button
                  variant="secondary"
                  size="md"
                  onClick={handleReroll}
                  disabled={isRerollExhausted}
                  className="gap-2 w-full sm:w-auto"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>
                    আরেকটা দেখাও{' '}
                    {!isRerollExhausted && (
                      <span className="text-xs opacity-80">
                        (অবশিষ্ট {toBengaliNumber(remainingRerolls)} বার)
                      </span>
                    )}
                  </span>
                </Button>
              </div>

              <button
                type="button"
                onClick={handleRestartQuiz}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-main-text/70 hover:text-brand-primary transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>আবার কুইজ শুরু করুন</span>
              </button>
            </div>

            {/* Playful warning when reroll limit reached */}
            {isRerollExhausted && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs sm:text-sm flex items-start gap-2.5 animate-in fade-in duration-200">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <span className="leading-relaxed font-semibold">
                  আর কোনো অপশন নেই! আপনি এত খুঁতখুঁতে হলে রফিক ভাইও বাইক ঘুরিয়ে চলে যাবে! এই খাবারটিই খেয়ে দেখুন, কিংবা নিজেই রান্না করতে রেসিপিতে চলে যান!
                </span>
              </div>
            )}
          </div>
        </Card>

        {/* Small Notice */}
        <div className="text-center text-xs text-main-text/60 flex items-center justify-center gap-1.5">
          <ShieldAlert className="w-4 h-4 text-amber-700" />
          <span>এটি একটি কাল্পনিক সুপারিশ উইজার্ড। আপনার উত্তর সার্ভারে সেভ করা হয় না।</span>
        </div>
      </div>
    );
  }

  // 2. Wizard Flow (Questions 1 to 5)
  const progressPercent = ((currentStepIndex + 1) / QUIZ_QUESTIONS.length) * 100;

  return (
    <div className="space-y-8 max-w-2xl mx-auto pb-16 animate-in fade-in duration-300">
      {/* Header */}
      <div className="text-center space-y-3">
        <Badge variant="accent" size="md">
          <Sparkles className="w-4 h-4 mr-1 text-brand-primary" />
          <span>যেকোনো কিছু — কুইজ রিকমেন্ডার</span>
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-main-text tracking-tight">
          কী খাব বুঝতে পারছি না?
        </h1>
        <p className="text-sm sm:text-base text-main-text/75 leading-relaxed">
          সিদ্ধান্তহীনতায় ভুগছেন? ৫টি সহজ প্রশ্নের উত্তর দিন, আমাদের কাল্পনিক শেফ আপনার রুচি অনুযায়ী খাবার ঠিক করে দেবে!
        </p>
      </div>

      {/* Wizard Progress Card */}
      <Card className="p-6 sm:p-8 space-y-6 shadow-warm-md border border-border-muted">
        {/* Progress bar header */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-main-text/70">
            <span>
              প্রশ্ন {toBengaliNumber(currentStepIndex + 1)} / {toBengaliNumber(QUIZ_QUESTIONS.length)}
            </span>
            <span>{toBengaliNumber(Math.round(progressPercent))}% সম্পন্ন</span>
          </div>
          <div className="h-2.5 w-full bg-border-muted/60 rounded-full overflow-hidden shadow-inner">
            <div
              className="h-full bg-gradient-to-r from-brand-secondary to-brand-primary transition-all duration-300 ease-out motion-reduce:transition-none"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Question Heading */}
        <div className="space-y-1.5 pt-2">
          <h2 className="text-xl sm:text-2xl font-black text-main-text flex items-center gap-2">
            <span>{currentQuestion.titleBn}</span>
          </h2>
          <p className="text-xs sm:text-sm text-main-text/70">
            {currentQuestion.descriptionBn}
          </p>
        </div>

        {/* Question Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {currentQuestion.options.map((option) => {
            const isSelected = currentSelectedValue === option.id;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handleSelectOption(option.id)}
                className={`p-4 rounded-2xl border text-left transition-all duration-200 flex items-start gap-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary ${
                  isSelected
                    ? 'border-brand-primary bg-brand-primary/10 shadow-warm-xs ring-2 ring-brand-primary/30'
                    : 'border-border-muted bg-card-surface hover:bg-page-bg/60 hover:border-border-muted/80'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                    isSelected
                      ? 'bg-brand-primary text-white shadow-xs'
                      : 'bg-page-bg border border-border-muted/60 text-main-text'
                  }`}
                >
                  {option.icon}
                </div>
                <div className="flex-1 space-y-0.5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-sm text-main-text">
                      {option.labelBn}
                    </h3>
                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 text-brand-primary shrink-0 ml-1" />
                    )}
                  </div>
                  <p className="text-xs text-main-text/65 leading-tight">
                    {option.sublabelBn}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Navigation Buttons */}
        <div className="pt-6 border-t border-border-muted/60 flex items-center justify-between gap-3">
          {/* Back button */}
          <div>
            {currentStepIndex > 0 ? (
              <Button
                variant="outline"
                size="md"
                onClick={handleBack}
                className="gap-1.5 bg-card-surface text-main-text/80"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>পূর্ববর্তী</span>
              </Button>
            ) : (
              <div />
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Skip button if allowed */}
            {currentQuestion.canSkip && (
              <Button
                variant="ghost"
                size="md"
                onClick={handleSkip}
                className="text-xs text-main-text/60 hover:text-main-text"
              >
                <span>এড়িয়ে যান</span>
              </Button>
            )}

            {/* Next / Finish button */}
            <Button
              variant="primary"
              size="md"
              onClick={handleNext}
              disabled={!currentSelectedValue && !currentQuestion.canSkip}
              className="gap-1.5 shadow-warm-xs"
            >
              <span>
                {currentStepIndex === QUIZ_QUESTIONS.length - 1
                  ? 'ফলাফল দেখুন'
                  : 'পরবর্তী প্রশ্ন'}
              </span>
              {currentStepIndex === QUIZ_QUESTIONS.length - 1 ? (
                <Sparkles className="w-4 h-4" />
              ) : (
                <ArrowRight className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </Card>

      {/* Helpful Hint */}
      <div className="text-center text-xs text-main-text/60 flex items-center justify-center gap-1.5">
        <HelpCircle className="w-4 h-4 text-brand-primary" />
        <span>আপনি যেকোনো সময় উত্তর পরিবর্তন বা কুইজ পুনরায় শুরু করতে পারবেন।</span>
      </div>
    </div>
  );
};

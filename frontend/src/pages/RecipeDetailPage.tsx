import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  Users,
  ChefHat,
  CheckCircle2,
  Circle,
  Plus,
  Minus,
  Utensils,
  Share2,
  Printer,
  RotateCcw,
  Camera,
  BookOpen,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

import { api, ApiError } from '../api/client';
import type { RecipeDetail, RecipeItem } from '../types/api';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { useToast } from '../context/ToastContext';
import { toBengaliNumber } from '../utils/formatters';
import { scaleIngredientsList } from '../utils/ingredientScaler';
import { getRecipeImage, getRecipeCredit } from '../utils/recipeAttributions';

export const RecipeDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  const [recipe, setRecipe] = useState<RecipeDetail | null>(null);
  const [relatedRecipes, setRelatedRecipes] = useState<RecipeItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Scaled servings state
  const [servingsCount, setServingsCount] = useState<number>(4);

  // Completed steps / checked ingredients tracking for kitchen UX
  const [checkedIngredients, setCheckedIngredients] = useState<Record<number, boolean>>({});
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});

  const { showToast } = useToast();

  useEffect(() => {
    if (!slug) return;

    let isMounted = true;
    async function fetchRecipeData() {
      setIsLoading(true);
      setError(null);
      try {
        const [recipeData, listData] = await Promise.all([
          api.getRecipeDetail(slug!),
          api.getRecipes({ page_size: 10 }),
        ]);

        if (isMounted) {
          setRecipe(recipeData);
          setServingsCount(recipeData.servings || 4);
          setCheckedIngredients({});
          setCompletedSteps({});

          // Filter out current recipe from related recipes
          const otherRecipes = (listData.results || []).filter((r) => r.slug !== slug).slice(0, 3);
          setRelatedRecipes(otherRecipes);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof ApiError && err.status === 404
              ? 'এই স্লাগের কোনো রেসিপি খুঁজে পাওয়া যায়নি।'
              : 'রেসিপির বিস্তারিত তথ্য লোড করতে সমস্যা হয়েছে।'
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchRecipeData();
    return () => {
      isMounted = false;
    };
  }, [slug]);

  // Scaled ingredients using unit-aware helper
  const scaledIngredients = useMemo(() => {
    if (!recipe || !recipe.ingredients) return [];
    return scaleIngredientsList(recipe.ingredients, recipe.servings || 4, servingsCount);
  }, [recipe, servingsCount]);

  const toggleIngredientCheck = (idx: number) => {
    setCheckedIngredients((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const toggleStepComplete = (idx: number) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('রেসিপির লিঙ্ক কপি করা হয়েছে!', 'success');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto py-12 space-y-6">
        <LoadingSkeleton count={4} />
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="max-w-xl mx-auto py-16 space-y-4">
        <ErrorState
          title="রেসিপি পাওয়া যায়নি"
          message={error || 'অনুরোধকৃত রেসিপিটি সিস্টেমে বিদ্যমান নেই।'}
        />
        <div className="text-center pt-2">
          <Link to="/recipes">
            <Button variant="primary">সকল রেসিপিতে ফিরুন</Button>
          </Link>
        </div>
      </div>
    );
  }

  const recipeImage = getRecipeImage(recipe.slug, recipe.image_url);
  const photoCredit = getRecipeCredit(recipe.slug);
  const totalMinutes = (recipe.prep_minutes || 0) + (recipe.cook_minutes || 0);
  const isServingsModified = servingsCount !== recipe.servings;

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-16 animate-in fade-in duration-300">
      {/* 1. Breadcrumb navigation & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/recipes"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-main-text/70 hover:text-brand-secondary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>সকল রেসিপিতে ফিরুন</span>
        </Link>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleShare}
            className="gap-1.5 text-xs bg-card-surface"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>শেয়ার</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handlePrint}
            className="gap-1.5 text-xs bg-card-surface"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>প্রিন্ট</span>
          </Button>
        </div>
      </div>

      {/* 2. Cover Image & Attribution Banner */}
      <div className="relative rounded-3xl overflow-hidden shadow-warm-lg bg-page-bg border border-border-muted">
        <div className="relative h-64 sm:h-96 w-full">
          <img
            src={recipeImage}
            alt={recipe.title_bn}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&auto=format&fit=crop&q=80';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          {/* Badges on Image */}
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold shadow-md ${
                recipe.difficulty_bn === 'সহজ'
                  ? 'bg-emerald-600 text-white'
                  : recipe.difficulty_bn === 'মাঝারি'
                  ? 'bg-amber-600 text-white'
                  : 'bg-rose-600 text-white'
              }`}
            >
              কঠিনতা: {recipe.difficulty_bn}
            </span>

            {recipe.food_name_bn && (
              <span className="px-3 py-1 rounded-full bg-brand-primary text-white text-xs font-bold shadow-md">
                সংশ্লিষ্ট খাবার: {recipe.food_name_bn}
              </span>
            )}
          </div>

          {/* Heading overlay */}
          <div className="absolute bottom-5 left-5 right-5 text-white space-y-2">
            <h1 className="text-2xl sm:text-4xl font-black drop-shadow-md tracking-tight">
              {recipe.title_bn}
            </h1>
            <p className="text-xs sm:text-sm text-white/90 max-w-2xl drop-shadow line-clamp-2">
              {recipe.summary_bn}
            </p>
          </div>
        </div>

        {/* Photo Credit attribution footer mapped to PhotoCreditsPage */}
        {photoCredit && (
          <div className="bg-card-surface/95 px-5 py-2.5 border-t border-border-muted/60 flex flex-wrap items-center justify-between gap-2 text-xs text-main-text-muted">
            <div className="flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-main-text-muted" />
              <span>
                ছবির স্বীকৃতি: <strong className="text-main-text">{photoCredit.photographer}</strong>
              </span>
              <span>•</span>
              <span className="text-emerald-700 font-semibold">{photoCredit.license}</span>
            </div>
            <Link
              to="/photo-credits"
              className="inline-flex items-center gap-1 text-brand-primary hover:underline font-bold"
            >
              <span>লাইসেন্স বিবরণ দেখুন</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        )}
      </div>

      {/* 3. Quick Meta Statistics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-card-surface border border-border-muted text-center shadow-xs">
          <Clock className="w-5 h-5 mx-auto text-brand-secondary mb-1" />
          <span className="text-xs text-main-text/60 block font-semibold">প্রস্তুতি</span>
          <span className="text-base sm:text-lg font-extrabold text-main-text">
            {toBengaliNumber(recipe.prep_minutes)} মিনিট
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-card-surface border border-border-muted text-center shadow-xs">
          <ChefHat className="w-5 h-5 mx-auto text-brand-primary mb-1" />
          <span className="text-xs text-main-text/60 block font-semibold">রান্নার সময়</span>
          <span className="text-base sm:text-lg font-extrabold text-main-text">
            {toBengaliNumber(recipe.cook_minutes)} মিনিট
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-card-surface border border-border-muted text-center shadow-xs">
          <Sparkles className="w-5 h-5 mx-auto text-amber-600 mb-1" />
          <span className="text-xs text-main-text/60 block font-semibold">মোট সময়</span>
          <span className="text-base sm:text-lg font-extrabold text-main-text">
            {toBengaliNumber(totalMinutes)} মিনিট
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-card-surface border border-border-muted text-center shadow-xs">
          <Users className="w-5 h-5 mx-auto text-emerald-600 mb-1" />
          <span className="text-xs text-main-text/60 block font-semibold">মূল পরিবেশন</span>
          <span className="text-base sm:text-lg font-extrabold text-main-text">
            {toBengaliNumber(recipe.servings)} জন
          </span>
        </div>
      </div>

      {/* 4. Interactive Ingredients Scaler & Cooking Steps Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Ingredients Column */}
        <div className="space-y-4">
          <Card className="p-6 space-y-5 bg-card-surface border border-border-muted shadow-warm-sm sticky top-24">
            {/* Servings Scaler Header */}
            <div className="space-y-3 pb-4 border-b border-border-muted/70">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black text-main-text flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-brand-secondary" />
                  <span>উপাদানসমূহ</span>
                </h2>
                <span className="text-xs text-main-text/60">
                  {toBengaliNumber(scaledIngredients.length)}টি পদ
                </span>
              </div>

              {/* Scaler Controller */}
              <div className="flex items-center justify-between bg-page-bg p-2 rounded-2xl border border-border-muted">
                <span className="text-xs font-bold text-main-text/80 pl-2">
                  পরিবেশন সংখ্যা:
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setServingsCount((prev) => Math.max(1, prev - 1))}
                    disabled={servingsCount <= 1}
                    className="w-8 h-8 rounded-xl bg-card-surface border border-border-muted flex items-center justify-center text-main-text hover:bg-white disabled:opacity-30 disabled:pointer-events-none transition-colors shadow-xs"
                    aria-label="পরিবেশন কমান"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>

                  <span className="font-extrabold text-base text-brand-primary w-8 text-center">
                    {toBengaliNumber(servingsCount)}
                  </span>

                  <button
                    type="button"
                    onClick={() => setServingsCount((prev) => Math.min(20, prev + 1))}
                    disabled={servingsCount >= 20}
                    className="w-8 h-8 rounded-xl bg-card-surface border border-border-muted flex items-center justify-center text-main-text hover:bg-white disabled:opacity-30 disabled:pointer-events-none transition-colors shadow-xs"
                    aria-label="পরিবেশন বাড়ান"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Scaler Reset Notice */}
              {isServingsModified && (
                <div className="flex items-center justify-between text-xs text-amber-900 bg-amber-50 p-2.5 rounded-xl border border-amber-200 font-medium">
                  <span>
                    মূল রেসিপি {toBengaliNumber(recipe.servings)} জনের থেকে পরিবর্তিত
                  </span>
                  <button
                    type="button"
                    onClick={() => setServingsCount(recipe.servings)}
                    className="inline-flex items-center gap-1 font-bold hover:underline ml-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>রিসেট</span>
                  </button>
                </div>
              )}
            </div>

            {/* Checkable Scaled Ingredients List */}
            <ul className="space-y-3 text-sm sm:text-base">
              {scaledIngredients.map((item, idx) => {
                const isChecked = !!checkedIngredients[idx];

                return (
                  <li
                    key={idx}
                    onClick={() => toggleIngredientCheck(idx)}
                    className={`flex items-start gap-3 p-2 rounded-xl cursor-pointer transition-colors ${
                      isChecked
                        ? 'bg-emerald-50/60 text-main-text/40 line-through'
                        : 'hover:bg-page-bg/80 text-main-text/95'
                    }`}
                  >
                    <button
                      type="button"
                      className="mt-0.5 shrink-0 text-brand-secondary focus:outline-none"
                      aria-label="উপাদান নির্বাচন"
                    >
                      {isChecked ? (
                        <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600" />
                      ) : (
                        <Circle className="w-4.5 h-4.5 text-border-muted hover:text-brand-secondary" />
                      )}
                    </button>
                    <span className="leading-snug">{item}</span>
                  </li>
                );
              })}
            </ul>

            <div className="pt-2 text-xs text-main-text-muted text-center italic border-t border-border-muted/50">
              💡 কোনো উপাদানে ক্লিক করে কিচেনে রান্নার সময় টিক দিয়ে রাখতে পারেন।
            </div>
          </Card>
        </div>

        {/* Cooking Steps Column */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6 sm:p-8 space-y-6 bg-card-surface border border-border-muted shadow-warm-sm">
            <div className="flex items-center justify-between pb-3 border-b border-border-muted/70">
              <h2 className="text-xl font-black text-main-text flex items-center gap-2">
                <ChefHat className="w-5 h-5 text-brand-primary" />
                <span>রান্নার ধারাবাহিক ধাপ</span>
              </h2>
              <span className="text-xs text-main-text/60 font-semibold">
                মোট {toBengaliNumber(recipe.steps?.length || 0)}টি ধাপ
              </span>
            </div>

            {/* Ordered Steps */}
            <div className="space-y-4">
              {recipe.steps?.map((stepText, idx) => {
                const isDone = !!completedSteps[idx];

                return (
                  <div
                    key={idx}
                    onClick={() => toggleStepComplete(idx)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-4 ${
                      isDone
                        ? 'bg-emerald-50/50 border-emerald-300 opacity-75'
                        : 'bg-page-bg/50 border-border-muted/80 hover:bg-page-bg hover:border-border-muted'
                    }`}
                  >
                    {/* Step Number Circle */}
                    <div
                      className={`w-9 h-9 rounded-2xl flex items-center justify-center font-extrabold text-sm shrink-0 shadow-xs transition-colors ${
                        isDone
                          ? 'bg-emerald-600 text-white'
                          : 'bg-brand-secondary text-white'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        toBengaliNumber(idx + 1)
                      )}
                    </div>

                    {/* Step Text */}
                    <div className="flex-1 space-y-1">
                      <span className="text-xs font-bold text-main-text/50 block">
                        ধাপ {toBengaliNumber(idx + 1)}
                      </span>
                      <p
                        className={`text-sm sm:text-base leading-relaxed ${
                          isDone ? 'text-main-text/60 line-through' : 'text-main-text'
                        }`}
                      >
                        {stepText}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* 5. Food Simulator Integration CTA */}
          {recipe.food_slug && (
            <Card className="p-6 sm:p-8 bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 border-2 border-brand-primary/30 shadow-warm-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-1.5 text-brand-primary font-bold text-xs uppercase tracking-wider">
                  <Utensils className="w-4 h-4" />
                  <span>কাল্পনিক ডেলিভারি সিমুলেটর</span>
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold text-main-text">
                  রান্না করতে অলসতা লাগছে?
                </h3>
                <p className="text-xs sm:text-sm text-main-text/75 max-w-md">
                  অনলাইন মেনু থেকে “{recipe.food_name_bn || recipe.title_bn}” কাল্পনিক অর্ডার দিয়ে রফিক ভাইয়ের মজার জ্যাম যুদ্ধ দেখুন!
                </p>
              </div>

              <Link to={`/food/${recipe.food_slug}`} className="shrink-0">
                <Button variant="primary" size="md" className="gap-2 shadow-warm-xs whitespace-nowrap">
                  <Utensils className="w-4 h-4" />
                  <span>কাল্পনিক অর্ডার দিন</span>
                </Button>
              </Link>
            </Card>
          )}
        </div>
      </div>

      {/* 6. Related Recipes Shelf */}
      {relatedRecipes.length > 0 && (
        <div className="pt-8 space-y-4 border-t border-border-muted/60">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-black text-main-text flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-brand-secondary" />
              <span>আরও কিছু দারুণ রেসিপি</span>
            </h2>
            <Link
              to="/recipes"
              className="text-xs sm:text-sm font-bold text-brand-secondary hover:underline"
            >
              সব রেসিপি দেখুন
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {relatedRecipes.map((rel) => {
              const relImage = getRecipeImage(rel.slug, rel.image_url);

              return (
                <Link
                  key={rel.id}
                  to={`/recipes/${rel.slug}`}
                  className="rounded-2xl border border-border-muted bg-card-surface overflow-hidden shadow-warm-xs hover:shadow-warm-md hover:border-brand-secondary/40 transition-all flex flex-col group"
                >
                  <div className="h-32 w-full overflow-hidden bg-page-bg">
                    <img
                      src={relImage}
                      alt={rel.title_bn}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
                    <h4 className="font-extrabold text-sm text-main-text line-clamp-1 group-hover:text-brand-secondary transition-colors">
                      {rel.title_bn}
                    </h4>
                    <div className="flex items-center justify-between text-xs text-main-text-muted">
                      <span>{rel.difficulty_bn}</span>
                      <span>{toBengaliNumber(rel.cook_minutes)} মিনিট</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

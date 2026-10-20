import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Users,
  Search,
  SlidersHorizontal,
  X,
  BookOpen,
  ArrowRight,
  Sparkles,
  ChefHat,
  Timer,
} from 'lucide-react';

import { api } from '../api/client';
import type { RecipeItem } from '../types/api';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { toBengaliNumber } from '../utils/formatters';
import { getRecipeImage } from '../utils/recipeAttributions';

const DIFFICULTY_OPTIONS = [
  { id: 'all', labelBn: 'সব মাত্রা' },
  { id: 'সহজ', labelBn: 'সহজ' },
  { id: 'মাঝারি', labelBn: 'মাঝারি' },
  { id: 'কঠিন', labelBn: 'কঠিন' },
];

const TIME_OPTIONS = [
  { id: 'all', labelBn: 'সব সময়' },
  { id: 'quick', labelBn: '৩০ মিনিটের কম' },
  { id: 'medium', labelBn: '৩০ — ৬০ মিনিট' },
  { id: 'long', labelBn: '১ ঘণ্টার বেশি' },
];

const POPULAR_TAGS = [
  'বিরিয়ানি',
  'খিচুড়ি',
  'মাংস',
  'মাছ',
  'ভর্তা',
  'চা',
  'মিষ্টি',
  'স্ট্রিট ফুড',
];

export const RecipesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [recipes, setRecipes] = useState<RecipeItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters initialized from URL search params for shareable URLs
  const search = searchParams.get('search') || '';
  const selectedDifficulty = searchParams.get('difficulty') || 'all';
  const selectedTime = searchParams.get('time') || 'all';
  const selectedTag = searchParams.get('tag') || 'all';

  // Load all recipes from API
  const fetchRecipes = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.getRecipes({ page_size: 50 });
      setRecipes(data.results || []);
    } catch {
      setError('রেসিপির তালিকা লোড করতে সমস্যা হয়েছে।');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipes();
  }, []);

  // Update query params helper
  const updateFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  // Reset all filters
  const handleResetFilters = () => {
    setSearchParams({}, { replace: true });
  };

  // Filter recipes client-side for instant responsive interaction
  const filteredRecipes = useMemo(() => {
    return recipes.filter((recipe) => {
      // 1. Search term match (in title, summary, tags, food name)
      if (search.trim()) {
        const query = search.toLowerCase().trim();
        const titleMatch = recipe.title_bn.toLowerCase().includes(query);
        const summaryMatch = recipe.summary_bn.toLowerCase().includes(query);
        const foodMatch = recipe.food_name_bn?.toLowerCase().includes(query);
        const tagsMatch = recipe.tags?.some((t) => t.toLowerCase().includes(query));

        if (!titleMatch && !summaryMatch && !foodMatch && !tagsMatch) {
          return false;
        }
      }

      // 2. Difficulty filter
      if (selectedDifficulty !== 'all' && recipe.difficulty_bn !== selectedDifficulty) {
        return false;
      }

      // 3. Cook time filter
      if (selectedTime === 'quick' && recipe.cook_minutes > 30) {
        return false;
      }
      if (selectedTime === 'medium' && (recipe.cook_minutes <= 30 || recipe.cook_minutes > 60)) {
        return false;
      }
      if (selectedTime === 'long' && recipe.cook_minutes <= 60) {
        return false;
      }

      // 4. Tag / ingredient filter
      if (selectedTag !== 'all') {
        const query = selectedTag.toLowerCase();
        const inTags = recipe.tags?.some((t) => t.toLowerCase().includes(query));
        const inTitle = recipe.title_bn.toLowerCase().includes(query);
        const inSummary = recipe.summary_bn.toLowerCase().includes(query);
        if (!inTags && !inTitle && !inSummary) {
          return false;
        }
      }

      return true;
    });
  }, [recipes, search, selectedDifficulty, selectedTime, selectedTag]);

  const hasActiveFilters =
    search.trim() !== '' ||
    selectedDifficulty !== 'all' ||
    selectedTime !== 'all' ||
    selectedTag !== 'all';

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16">
      {/* 1. Header Banner */}
      <div className="text-center sm:text-left space-y-3">
        <Badge variant="secondary" size="md">
          <ChefHat className="w-4 h-4 mr-1 text-brand-secondary" />
          <span>বাঙালি রান্নার পাঠশালা</span>
        </Badge>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-5xl font-extrabold text-main-text tracking-tight">
              খাঁটি বাঙালি রান্নার রেসিপি
            </h1>
            <p className="text-sm sm:text-base text-main-text/75 max-w-2xl leading-relaxed">
              সিমুলেটরে খাবার বাস্তবে আসবে না বলে মন খারাপের কিছু নেই! খাঁটি স্বাদের কাচ্চি, তেহারি, ভুনা খিচুড়ি ও মিষ্টি ঘরেই রান্না করার সম্পূর্ণ পরীক্ষিত রন্ধনপ্রণালী।
            </p>
          </div>
          <div className="shrink-0">
            <span className="px-3.5 py-1.5 rounded-2xl bg-brand-secondary/10 text-brand-secondary text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 border border-brand-secondary/20 shadow-xs">
              <BookOpen className="w-4 h-4" />
              <span>মোট {toBengaliNumber(recipes.length)}টি রেসিপি</span>
            </span>
          </div>
        </div>
      </div>

      {/* 2. Search & Filter Bar */}
      <div className="space-y-4 rounded-3xl bg-card-surface border border-border-muted p-5 sm:p-6 shadow-warm-sm">
        {/* Search input */}
        <div className="relative">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-main-text/40 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => updateFilter('search', e.target.value)}
            placeholder="রেসিপি, উপাদান বা খাবারের নাম দিয়ে খুঁজুন (যেমন: কাচ্চি, খিচুড়ি, সর্ষে ইলিশ, মিষ্টি)..."
            className="w-full pl-12 pr-10 py-3 rounded-2xl border border-border-muted bg-page-bg text-main-text text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-brand-secondary/60 transition-all placeholder:text-main-text/40"
          />
          {search && (
            <button
              type="button"
              onClick={() => updateFilter('search', '')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-main-text/40 hover:text-main-text"
              aria-label="অনুসন্ধান মুছুন"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filters Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-1">
          {/* Difficulty Dropdown / Buttons */}
          <div className="space-y-1.5">
            <label className="text-sm font-bold text-main-text-muted block">
              কঠিনতার মাত্রা:
            </label>
            <div className="flex gap-1.5 flex-wrap">
              {DIFFICULTY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateFilter('difficulty', opt.id)}
                  className={`px-3.5 py-2 rounded-xl text-sm font-bold transition-all border ${
                    selectedDifficulty === opt.id
                      ? 'border-brand-secondary bg-brand-secondary text-white shadow-xs hover:bg-brand-secondary-hover'
                      : 'border-border-muted bg-card-surface text-main-text hover:border-brand-secondary/40 hover:bg-brand-secondary/10 hover:text-brand-secondary'
                  }`}
                >
                  {opt.labelBn}
                </button>
              ))}
            </div>
          </div>

          {/* Cooking Time Filter */}
          <div className="space-y-1.5 sm:col-span-2 md:col-span-2">
            <label className="text-sm font-bold text-main-text-muted block">
              রান্নার সময়:
            </label>
            <div className="flex gap-1.5 flex-wrap">
              {TIME_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateFilter('time', opt.id)}
                  className={`px-3.5 py-2 rounded-xl text-sm font-bold transition-all border ${
                    selectedTime === opt.id
                      ? 'border-amber-700 bg-amber-700 text-white shadow-xs hover:bg-amber-800'
                      : 'border-border-muted bg-card-surface text-main-text hover:border-amber-700/40 hover:bg-amber-700/10 hover:text-amber-800'
                  }`}
                >
                  {opt.labelBn}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Popular Tags Pills */}
        <div className="pt-2 border-t border-border-muted/60 flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-main-text-muted mr-1 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-brand-secondary" />
            <span>জনপ্রিয় বিষয়:</span>
          </span>
          {POPULAR_TAGS.map((tag) => {
            const isTagActive = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => updateFilter('tag', isTagActive ? 'all' : tag)}
                className={`px-3 py-1.5 rounded-xl text-sm font-semibold transition-all border ${
                  isTagActive
                    ? 'bg-brand-primary text-white border-brand-primary shadow-2xs hover:bg-brand-primary-hover'
                    : 'bg-page-bg text-main-text hover:bg-brand-primary/10 hover:text-brand-primary border-border-muted hover:border-brand-primary/30'
                }`}
              >
                #{tag}
              </button>
            );
          })}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="ml-auto inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-bold underline pl-2"
            >
              <X className="w-3.5 h-3.5" />
              <span>ফিল্টার মুছুন</span>
            </button>
          )}
        </div>
      </div>

      {/* 3. Recipes Grid or Loading/Empty State */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <LoadingSkeleton count={6} />
        </div>
      ) : error ? (
        <Card className="p-8 text-center space-y-4 max-w-md mx-auto">
          <p className="text-rose-600 font-bold">{error}</p>
          <Button variant="primary" onClick={fetchRecipes}>
            আবার চেষ্টা করুন
          </Button>
        </Card>
      ) : filteredRecipes.length === 0 ? (
        <Card className="p-10 sm:p-14 text-center space-y-4 max-w-lg mx-auto bg-card-surface border border-border-muted">
          <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto text-3xl shadow-inner">
            🍳
          </div>
          <div className="space-y-1">
            <h3 className="text-xl font-extrabold text-main-text">
              কোনো রেসিপি খুঁজে পাওয়া যায়নি
            </h3>
            <p className="text-xs sm:text-sm text-main-text/70 leading-relaxed">
              আপনার ফিল্টার বা অনুসন্ধানের সাথে মিল রেখে কোনো রেসিপি পাওয়া যায়নি। ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।
            </p>
          </div>
          <Button variant="outline" onClick={handleResetFilters} className="gap-2">
            <SlidersHorizontal className="w-4 h-4" />
            <span>ফিল্টার পরিষ্কার করুন</span>
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRecipes.map((recipe) => {
            const recipeImage = getRecipeImage(recipe.slug, recipe.image_url);

            return (
              <Card
                key={recipe.id}
                hoverable
                className="flex flex-col justify-between overflow-hidden p-0 border border-border-muted bg-card-surface shadow-warm-sm group"
              >
                {/* Recipe Cover Image */}
                <div className="relative h-48 w-full overflow-hidden bg-page-bg">
                  <img
                    src={recipeImage}
                    alt={recipe.title_bn}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&auto=format&fit=crop&q=80';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                  {/* Difficulty Badge */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold shadow-md ${
                        recipe.difficulty_bn === 'সহজ'
                          ? 'bg-emerald-600 text-white'
                          : recipe.difficulty_bn === 'মাঝারি'
                          ? 'bg-amber-600 text-white'
                          : 'bg-rose-600 text-white'
                      }`}
                    >
                      {recipe.difficulty_bn}
                    </span>
                  </div>

                  {/* Servings */}
                  <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-white text-sm font-bold drop-shadow">
                    <Users className="w-4 h-4" />
                    <span>{toBengaliNumber(recipe.servings)} জনের খাবার</span>
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <Link to={`/recipes/${recipe.slug}`}>
                      <h3 className="font-extrabold text-lg sm:text-xl text-main-text group-hover:text-brand-secondary transition-colors line-clamp-1">
                        {recipe.title_bn}
                      </h3>
                    </Link>

                    <p className="text-sm sm:text-base text-main-text/85 line-clamp-2 leading-relaxed">
                      {recipe.summary_bn}
                    </p>
                  </div>

                  {/* Meta details & Action */}
                  <div className="pt-3 border-t border-border-muted/60 flex items-center justify-between text-sm text-main-text-muted">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1.5 font-semibold">
                        <Timer className="w-4 h-4 text-brand-secondary" />
                        <span>রান্না: {toBengaliNumber(recipe.cook_minutes)} মিনিট</span>
                      </span>
                    </div>

                    <Link
                      to={`/recipes/${recipe.slug}`}
                      className="inline-flex items-center gap-1 font-bold text-brand-secondary hover:underline group-hover:translate-x-0.5 transition-transform text-sm"
                    >
                      <span>প্রণালী দেখুন</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Utensils,
  Flame,
  Search,
  ArrowRight,
  ShieldAlert,
  Clock,
  ShoppingBag,
} from 'lucide-react';

import { api } from '../api/client';
import type {
  FoodCategory,
  FoodItem,
  DealItem,
  PublicStats,
  RecipeItem,
} from '../types/api';
import { formatPrice, toBengaliNumber } from '../utils/formatters';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { EmptyState } from '../components/ui/EmptyState';
import { FoodCard } from '../components/food/FoodCard';
import { DealCard } from '../components/deals/DealCard';
import { CategoryStrip } from '../components/food/CategoryStrip';
import { HomeFAQ } from '../components/home/HomeFAQ';
import { HomeTransparencySection } from '../components/home/HomeTransparencySection';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export const HomePage: React.FC = () => {
  // Data states
  const [categories, setCategories] = useState<FoodCategory[]>([]);
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [deals, setDeals] = useState<DealItem[]>([]);
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [recipes, setRecipes] = useState<RecipeItem[]>([]);

  // UI / filter states
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');

  // Status states
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const { addItem } = useCart();
  const { showToast } = useToast();

  // Debounce search query
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Initial data load
  const loadInitialData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [catsRes, dealsRes, statsRes, recipesRes] = await Promise.all([
        api.getCategories(),
        api.getActiveDeals().catch(() => []),
        api.getPublicStats().catch(() => null),
        api.getRecipes({ page: 1 }).catch(() => ({ count: 0, next: null, previous: null, results: [] })),
      ]);

      setCategories(catsRes);
      setDeals(dealsRes);
      setStats(statsRes);
      setRecipes(recipesRes.results.slice(0, 3));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'ডাটা লোড করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Food list loader when category or search changes
  const [foodsLoading, setFoodsLoading] = useState<boolean>(false);
  const loadFoods = useCallback(async () => {
    setFoodsLoading(true);
    try {
      const res = await api.getFoods({
        category: activeCategory !== 'all' ? activeCategory : undefined,
        search: debouncedSearch || undefined,
        page_size: 12,
      });
      setFoods(res.results);
    } catch {
      // Keep existing foods if background refresh fails
    } finally {
      setFoodsLoading(false);
    }
  }, [activeCategory, debouncedSearch]);

  useEffect(() => {
    loadFoods();
  }, [loadFoods]);

  // Spotlight featured dish
  const featuredSpotlight = useMemo(() => {
    return foods.find((f) => f.is_featured) || foods[0] || null;
  }, [foods]);

  // Trending items
  const trendingFoods = useMemo(() => {
    return foods.filter((f) => f.is_trending).slice(0, 4);
  }, [foods]);

  // Personalized / Recommended items (deterministic)
  const recommendedFoods = useMemo(() => {
    return foods.filter((f) => !f.is_drink).slice(0, 4);
  }, [foods]);

  const handleSpotlightQuickAdd = () => {
    if (!featuredSpotlight) return;
    addItem({
      foodId: featuredSpotlight.id,
      slug: featuredSpotlight.slug,
      nameBn: featuredSpotlight.name_bn,
      priceBdt: featuredSpotlight.price_bdt,
      quantity: 1,
      selectedOptions: [],
      imageUrl: featuredSpotlight.image_url || undefined,
    });
    showToast(
      `${featuredSpotlight.name_bn} আপনার কার্টে যোগ হয়েছে।`,
      'success',
      'কার্টে যোগ করা হয়েছে!'
    );
  };

  const scrollToMenu = () => {
    const el = document.getElementById('menu-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-10 py-6">
        <LoadingSkeleton count={3} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12">
        <ErrorState
          title="হোমপেজের ডাটা লোড করা যায়নি"
          message={error}
          onRetry={loadInitialData}
        />
      </div>
    );
  }

  return (
    <div className="space-y-16 md:space-y-24 pb-12">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-primary-light via-card-surface to-brand-accent-light border border-border-muted p-6 sm:p-10 lg:p-14 shadow-warm-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Text Column */}
          <div className="lg:col-span-7 space-y-6">
            {/* Live Social Proof Counter (Food Never Comes Signature Style) */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <div className="flex items-baseline text-brand-primary">
                  <span className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-none">
                    {toBengaliNumber(stats?.total_simulated_orders || 20)}
                  </span>
                  <span className="text-base sm:text-lg lg:text-xl font-bold ml-1 leading-none">
                    টি
                  </span>
                </div>
                <span className="text-sm sm:text-base font-bold text-main-text/80">
                  কাল্পনিক অর্ডার সম্পন্ন <span className="text-main-text-muted/60">·</span> ০টি খাবার ডেলিভারি
                </span>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-xs font-bold text-brand-primary">
                <span className="w-2 h-2 rounded-full bg-brand-primary animate-pulse shrink-0" />
                <span>১০০% বিনোদনমূলক — কোনো টাকা লাগবে না, খাবার না আসার গ্যারান্টি! 😂</span>
              </div>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.18] text-main-text">
              <span className="block text-main-text">খাবার আসবে না।</span>
              <span className="block text-brand-primary mt-1">মজা কিন্তু আসবেই!</span>
            </h1>

            {/* Supporting Text */}
            <p className="text-base sm:text-lg text-main-text/80 leading-relaxed max-w-xl">
              বিরিয়ানি থেকে ফুচকা, পছন্দের খাবার অর্ডার করুন, ডেলিভারি ট্র্যাক করুন আর শেষ পর্যন্ত অপেক্ষার মজাটা উপভোগ করুন!
            </p>

            {/* CTA */}
            <div className="pt-1">
              <Button
                variant="primary"
                size="lg"
                onClick={scrollToMenu}
                className="gap-2 shadow-warm-sm px-6"
              >
                <Utensils className="w-5 h-5" />
                <span>খাবার খুঁজুন →</span>
              </Button>
            </div>
          </div>

          {/* Right Column: Featured Dish Spotlight Card */}
          {featuredSpotlight && (
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl bg-card-surface border border-border-muted p-5 shadow-warm-sm space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-800 text-xs font-bold">
                    <span>আজকের সেরা পছন্দ</span>
                  </span>
                  <span className="text-xs font-semibold text-main-text/60">
                    {featuredSpotlight.category_name_bn}
                  </span>
                </div>

                {/* High-quality food image */}
                <div className="h-48 sm:h-56 rounded-2xl overflow-hidden relative group bg-page-bg">
                  <img
                    src={featuredSpotlight.image_url || '/dhaka_kacchi_biryani.jpg'}
                    alt={featuredSpotlight.name_bn}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="eager"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-2.5 right-2.5 px-3 py-1.5 rounded-xl bg-card-surface/95 backdrop-blur-md border border-border-muted text-right shadow-xs">
                    <div className="text-[10px] font-bold text-main-text-muted leading-none">কাল্পনিক মূল্য</div>
                    <div className="text-sm font-black text-main-text mt-0.5">
                      {formatPrice(featuredSpotlight.price_bdt)}
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="font-extrabold text-lg text-main-text">
                    {featuredSpotlight.name_bn}
                  </h3>
                  <p className="text-xs sm:text-sm text-main-text/75 line-clamp-2 leading-relaxed">
                    {featuredSpotlight.short_description_bn}
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-between gap-3 border-t border-border-muted/60">
                  <Link
                    to={`/food/${featuredSpotlight.slug}`}
                    className="text-xs sm:text-sm font-bold text-main-text/80 hover:text-brand-primary transition-colors"
                  >
                    বিস্তারিত দেখুন →
                  </Link>

                  <Button
                    size="sm"
                    variant="primary"
                    onClick={handleSpotlightQuickAdd}
                    className="gap-1.5 shadow-xs"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>অর্ডার করুন</span>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. ACTIVE DEALS TICKER & CARDS */}
      {deals.length > 0 && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <Badge variant="accent" size="sm">
                <Flame className="w-3.5 h-3.5 text-rose-500" />
                <span>সীমিত সময়ের বিশেষ অফার</span>
              </Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-main-text">
                আজকের ধামাকা ডিল!
              </h2>
            </div>
            <p className="text-sm text-amber-900 font-medium bg-amber-50 px-3.5 py-1.5 rounded-xl border border-amber-200 inline-block">
              ⚠️ দাম ও ছাড় শুধুই মজার জন্য — কোনো আসল অর্থ নেওয়া হয় না।
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {deals.map((deal) => (
              <DealCard
                key={deal.id}
                deal={deal}
                onExpire={() => {
                  api.getActiveDeals().then(setDeals).catch(() => {});
                }}
              />
            ))}
          </div>
        </section>
      )}

      {/* 3. MENU SECTION (CATEGORY FILTER + SEARCH + FOOD GRID) */}
      <section id="menu-section" className="space-y-6 scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <Badge variant="secondary" size="sm">খাদ্য সম্ভার</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-main-text">
              আমাদের জনপ্রিয় খাবারের তালিকা
            </h2>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-main-text/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="খাবারের নাম দিয়ে খুঁজুন..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-card-surface border border-border-muted text-sm text-main-text placeholder:text-main-text/40 focus:outline-none focus:ring-2 focus:ring-brand-primary shadow-warm-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-main-text/50 hover:text-main-text"
              >
                মুছুন
              </button>
            )}
          </div>
        </div>

        {/* Horizontal Category Strip */}
        <CategoryStrip
          categories={categories}
          activeCategory={activeCategory}
          onSelectCategory={(slug) => setActiveCategory(slug)}
          totalFoodCount={stats?.total_foods}
        />

        {/* Food Items Grid */}
        {foodsLoading ? (
          <div className="pt-2">
            <LoadingSkeleton count={4} />
          </div>
        ) : foods.length === 0 ? (
          <div className="py-12">
            <EmptyState
              title="কোনো খাবার পাওয়া যায়নি"
              description={
                searchQuery
                  ? `"${searchQuery}" দিয়ে কোনো খাবার পাওয়া যায়নি। অন্য নামে খুঁজে দেখুন।`
                  : 'এই ক্যাটাগরিতে বর্তমানে কোনো খাবার নেই।'
              }
              actionLabel="সব খাবার দেখুন"
              onAction={() => {
                setActiveCategory('all');
                setSearchQuery('');
              }}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
            {foods.map((food) => (
              <FoodCard key={food.id} food={food} />
            ))}
          </div>
        )}

        {/* View All Food Link */}
        <div className="text-center pt-4">
          <Link to="/food">
            <Button variant="outline" size="lg" className="gap-2 bg-card-surface shadow-xs">
              <span>সব {stats ? toBengaliNumber(stats.total_foods) : '৮০+'}টি খাবার দেখুন</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* 4. TRENDING DISHES */}
      {trendingFoods.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Badge variant="primary" size="sm">
                <Flame className="w-3.5 h-3.5 text-rose-500" />
                <span>ভোজনরসিকদের মুখে মুখে</span>
              </Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-main-text">
                এখন জনপ্রিয় খাবার
              </h2>
            </div>
            <Link
              to="/food?ordering=popular"
              className="text-xs sm:text-sm font-bold text-brand-primary hover:underline flex items-center gap-1"
            >
              <span>আরও দেখুন</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trendingFoods.map((food) => (
              <FoodCard key={food.id} food={food} />
            ))}
          </div>
        </section>
      )}

      {/* 5. RECOMMENDATIONS: "তোমার জন্য স্পেশাল" */}
      {recommendedFoods.length > 0 && (
        <section className="space-y-6">
          <div className="space-y-1">
            <Badge variant="secondary" size="sm">
              <span>নির্বাচিত স্বাদ</span>
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-main-text">
              তোমার জন্য স্পেশাল পছন্দ
            </h2>
            <p className="text-sm text-main-text/70">
              বাঙালি খাবারের চিরচেনা ঘ্রাণ আর খাঁটি স্বাদের সেরা সংকলন
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendedFoods.map((food) => (
              <FoodCard key={food.id} food={food} />
            ))}
          </div>
        </section>
      )}

      {/* 6. HOW IT WORKS (কীভাবে কাজ করে) */}
      <section className="space-y-8 rounded-3xl bg-card-surface border border-border-muted p-8 sm:p-12 shadow-warm-sm">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <Badge variant="primary">কাজের প্রক্রিয়া</Badge>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-main-text">
            কীভাবে কাজ করে “খাবার আসবে না”?
          </h2>
          <p className="text-base text-main-text-muted">
            খুবই সহজ ৪টি ধাপে আমাদের এই খাদ্য উৎসব উপভোগ করুন
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card hoverable className="space-y-3 p-6">
            <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 text-brand-primary flex items-center justify-center font-black text-xl">
              ১
            </div>
            <h3 className="font-bold text-lg text-main-text">খাবার বাছাই করুন</h3>
            <p className="text-sm sm:text-base text-main-text-muted leading-relaxed">
              কাচ্চি, ফুচকা, বার্গার কিংবা মসলা চা — তালিকা থেকে আপনার পছন্দের খাবার কার্টে যোগ করুন।
            </p>
          </Card>

          <Card hoverable className="space-y-3 p-6">
            <div className="w-12 h-12 rounded-2xl bg-brand-secondary/10 text-brand-secondary flex items-center justify-center font-black text-xl">
              ২
            </div>
            <h3 className="font-bold text-lg text-main-text">সহজ চেকআউট</h3>
            <p className="text-sm sm:text-base text-main-text-muted leading-relaxed">
              নাম ও জেলা দিন। কোনো টাকা কাটা হবে না, কোনো পেমেন্ট মেথড চাইবে না।
            </p>
          </Card>

          <Card hoverable className="space-y-3 p-6">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-800 flex items-center justify-center font-black text-xl">
              ৩
            </div>
            <h3 className="font-bold text-lg text-main-text">রাইডার ট্র্যাকিং</h3>
            <p className="text-sm sm:text-base text-main-text-muted leading-relaxed">
              ম্যাপে রাইডারের ট্রাফিক জ্যাম, ভুল মোড় এবং নানান হাস্যকর অজুহাতের লাইভ আপডেট উপভোগ করুন।
            </p>
          </Card>

          <Card hoverable className="space-y-3 p-6">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center font-black text-xl">
              ৪
            </div>
            <h3 className="font-bold text-lg text-main-text">খাবার আসবে না!</h3>
            <p className="text-sm sm:text-base text-main-text-muted leading-relaxed">
              শেষ পর্যন্ত রাইডার নিখোঁজ এবং আপনি নিশ্চিত হবেন খাবার আসবে না। তবে ঘরে বানানোর আসল রেসিপি পাবেন!
            </p>
          </Card>
        </div>
      </section>

      {/* 7. RECIPES SPOTLIGHT CTA */}
      {recipes.length > 0 && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <Badge variant="secondary" size="sm">বাস্তব রেসিপি সংগ্রহ</Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-main-text">
                খাবার তো এল না, এবার নিজে রেঁধে ফেলুন!
              </h2>
              <p className="text-base text-main-text-muted">
                আমাদের প্রতিটি রেসিপি বাস্তব এবং ঘরে তৈরির উপযোগী ধাপে ধাপে নির্দেশনাসহ প্রস্তুত
              </p>
            </div>
            <Link to="/recipes">
              <Button variant="outline" size="sm" className="gap-2 bg-card-surface">
                <span>সব রেসিপি দেখুন</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recipes.map((recipe) => (
              <Link
                key={recipe.id}
                to={`/recipes/${recipe.slug}`}
                className="group flex flex-col justify-between p-6 rounded-3xl bg-card-surface border border-border-muted hover:border-brand-primary/40 shadow-warm-sm hover:shadow-warm-md transition-all duration-200"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs sm:text-sm text-main-text-muted font-medium">
                    <span className="font-bold px-2.5 py-0.5 rounded-lg bg-brand-secondary/10 text-brand-secondary">
                      {recipe.difficulty_bn}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-main-text-muted" />
                      <span>{toBengaliNumber(recipe.prep_minutes + recipe.cook_minutes)} মিনিট</span>
                    </span>
                  </div>

                  <h3 className="font-extrabold text-lg sm:text-xl text-main-text group-hover:text-brand-primary transition-colors">
                    {recipe.title_bn}
                  </h3>

                  <p className="text-sm sm:text-base text-main-text/85 line-clamp-2 leading-relaxed">
                    {recipe.summary_bn}
                  </p>
                </div>

                <div className="pt-4 mt-3 border-t border-border-muted/50 flex items-center justify-between text-sm font-bold text-brand-primary">
                  <span>প্রণালী দেখুন</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 8. DONATION TRANSPARENCY DASHBOARD SECTION */}
      <HomeTransparencySection />

      {/* 9. FAQ ACCORDION SECTION */}
      <HomeFAQ />

      {/* 9. SAFETY & TRANSPARENCY NOTICE */}
      <section className="rounded-3xl bg-amber-50/70 border border-amber-200 p-6 sm:p-8 flex items-start gap-4 shadow-warm-xs">
        <ShieldAlert className="w-7 h-7 text-amber-700 shrink-0 mt-1" />
        <div className="space-y-2">
          <h4 className="font-bold text-base sm:text-lg text-amber-950">
            পরিদর্শকদের প্রতি বিশেষ বিজ্ঞপ্তি
          </h4>
          <p className="text-sm sm:text-base text-amber-950/90 leading-relaxed font-medium">
            “খাবার আসবে না” কোনো আসল রেস্তোরাঁ বা ডেলিভারি কোম্পানির সাথে সম্পর্কিত নয়। এটি সম্পূর্ণ একটি হাস্যকৌতুকপূর্ণ প্যারোডি ও সিমুলেশন ওয়েব অ্যাপ্লিকেশন। এখানে কোনো আসল আর্থিক লেনদেন হয় না এবং আপনার ক্রেডিট কার্ড বা পেমেন্ট সংক্রান্ত কোনো তথ্য কখনও চাওয়া হয় না।
          </p>
        </div>
      </section>
    </div>
  );
};

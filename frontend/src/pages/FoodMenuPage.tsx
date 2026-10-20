import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  ArrowUpDown,
  X,
  ChevronLeft,
  ChevronRight,
  UtensilsCrossed,
  RotateCcw,
} from 'lucide-react';

import { api } from '../api/client';
import type { FoodCategory, FoodItem } from '../types/api';
import { toBengaliNumber } from '../utils/formatters';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { decodeSharedTray, reconstructCartFromTray } from '../utils/sharedTray';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { EmptyState } from '../components/ui/EmptyState';
import { FoodCard } from '../components/food/FoodCard';
import { CategoryStrip } from '../components/food/CategoryStrip';

export const FoodMenuPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // URL Query Parameters
  const activeCategory = searchParams.get('category') || 'all';
  const searchQuery = searchParams.get('search') || '';
  const sortOption = searchParams.get('ordering') || searchParams.get('sort') || 'popular';
  const itemType = searchParams.get('type') || 'all'; // 'all' | 'food' | 'drink'
  const isVegetarian = searchParams.get('veg') === 'true';
  const spiceFilter = searchParams.get('spice') || 'all';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);

  // Local state
  const [categories, setCategories] = useState<FoodCategory[]>([]);
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Search input state (debounced)
  const [searchInput, setSearchInput] = useState<string>(searchQuery);

  // Synchronize searchInput if URL changes externally
  useEffect(() => {
    setSearchInput(searchQuery);
  }, [searchQuery]);

  // Load categories once
  useEffect(() => {
    api
      .getCategories()
      .then((cats) => setCategories(cats))
      .catch(() => {});
  }, []);

  // Update query params helper
  const updateParams = useCallback(
    (newParams: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams);
      Object.entries(newParams).forEach(([key, val]) => {
        if (val === null || val === '' || val === 'all') {
          next.delete(key);
        } else {
          next.set(key, val);
        }
      });
      // Always reset page to 1 if filter changed (unless page itself is changing)
      if (!('page' in newParams)) {
        next.delete('page');
      }
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const { addItem, openCart } = useCart();
  const { showToast } = useToast();
  const trayParam = searchParams.get('tray');

  // Handle incoming shared tray from friends
  useEffect(() => {
    if (!trayParam) return;

    const decoded = decodeSharedTray(trayParam);
    if (!decoded || decoded.length === 0) {
      showToast('শেয়ার করা ট্রে-এর লিঙ্কটি সঠিক নয়।', 'error');
      updateParams({ tray: null });
      return;
    }

    api
      .getFoods({ page_size: 100 })
      .then((res) => {
        const reconstructed = reconstructCartFromTray(decoded, res.results || []);
        if (reconstructed.length > 0) {
          reconstructed.forEach((item) => addItem(item));
          showToast(
            `বন্ধুর শেয়ার করা ট্রে থেকে ${toBengaliNumber(reconstructed.length)}টি খাবার কার্টে যোগ করা হয়েছে!`,
            'success'
          );
          openCart();
        } else {
          showToast('শেয়ার করা ট্রে-এর খাবারগুলো খুঁজে পাওয়া যায়নি।', 'error');
        }
      })
      .catch(() => {
        showToast('ট্রে লোড করতে সমস্যা হয়েছে।', 'error');
      })
      .finally(() => {
        updateParams({ tray: null });
      });
  }, [trayParam, addItem, openCart, showToast, updateParams]);

  // Debounce search input to URL query
  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchInput !== searchQuery) {
        updateParams({ search: searchInput || null });
      }
    }, 350);
    return () => clearTimeout(handler);
  }, [searchInput, searchQuery, updateParams]);

  // Fetch foods from backend
  const fetchMenuFoods = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params: Parameters<typeof api.getFoods>[0] = {
        category: activeCategory !== 'all' ? activeCategory : undefined,
        search: searchQuery || undefined,
        sort: sortOption,
        page: currentPage,
        page_size: 12,
      };

      if (itemType === 'food') params.is_drink = false;
      if (itemType === 'drink') params.is_drink = true;
      if (isVegetarian) params.is_vegetarian = true;
      if (spiceFilter !== 'all') params.spice_level = spiceFilter;

      const res = await api.getFoods(params);
      setFoods(res.results);
      setTotalCount(res.count);
      setTotalPages(Math.max(1, Math.ceil(res.count / 12)));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'খাবারের তালিকা লোড করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
      );
    } finally {
      setIsLoading(false);
    }
  }, [activeCategory, searchQuery, sortOption, itemType, isVegetarian, spiceFilter, currentPage]);

  useEffect(() => {
    fetchMenuFoods();
  }, [fetchMenuFoods]);

  const resetAllFilters = () => {
    setSearchInput('');
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const hasActiveFilters =
    activeCategory !== 'all' ||
    searchQuery !== '' ||
    sortOption !== 'popular' ||
    itemType !== 'all' ||
    isVegetarian ||
    spiceFilter !== 'all' ||
    currentPage > 1;

  return (
    <div className="space-y-8 pb-12">
      {/* 1. Page Header */}
      <div className="space-y-3">
        <Badge variant="primary" size="md">
          <UtensilsCrossed className="w-3.5 h-3.5" />
          <span>সম্পূর্ণ খাদ্য সম্ভার</span>
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-main-text tracking-tight">
          আমাদের খাবারের মেনু
        </h1>
        <p className="text-sm sm:text-base text-main-text/75 max-w-2xl leading-relaxed">
          কাচ্চি বিরিয়ানি থেকে শুরু করে খাঁটি মেজবানি মাংস, মুচমুচে ফুচকা কিংবা মালাই চা — আপনার পছন্দের খাবারের আয়োজন ঘুরে দেখুন এবং কল্পনায় স্বাদ নিন!
        </p>
      </div>

      {/* 2. Top Filter Bar & Search */}
      <div className="rounded-3xl bg-card-surface border border-border-muted p-4 sm:p-6 shadow-warm-sm space-y-4">
        {/* Search & Sort Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 items-center">
          {/* Search Field */}
          <div className="md:col-span-8 relative">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-main-text-muted" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="খাবারের নাম বা ট্যাগ দিয়ে খুঁজুন (যেমন: কাচ্চি, ফুচকা, চা)..."
              className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-page-bg border border-border-muted text-base text-main-text placeholder:text-main-text-muted focus:outline-none focus:ring-2 focus:ring-brand-primary"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-main-text-muted hover:text-main-text p-1"
                aria-label="অনুসন্ধান মুছুন"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className="md:col-span-4 relative">
            <div className="relative">
              <ArrowUpDown className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-main-text-muted pointer-events-none" />
              <select
                value={sortOption}
                onChange={(e) => updateParams({ ordering: e.target.value })}
                className="w-full pl-10 pr-4 py-3.5 rounded-2xl bg-page-bg border border-border-muted text-base font-semibold text-main-text focus:outline-none focus:ring-2 focus:ring-brand-primary appearance-none cursor-pointer"
                aria-label="খাবার বাছাইয়ের ক্রম"
              >
                <option value="popular">জনপ্রিয় খাবার আগে</option>
                <option value="price_asc">মূল্য: কম থেকে বেশি</option>
                <option value="price_desc">মূল্য: বেশি থেকে কম</option>
                <option value="newest">নতুন সংযোজিত খাবার</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Strip */}
        <div className="pt-2 border-t border-border-muted/50">
          <CategoryStrip
            categories={categories}
            activeCategory={activeCategory}
            onSelectCategory={(slug) => updateParams({ category: slug })}
            totalFoodCount={activeCategory === 'all' && !searchQuery ? totalCount : undefined}
          />
        </div>

        {/* Secondary Toggles (Food / Drink, Veg, Spice) */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex flex-wrap items-center gap-2">
            {/* Type selector */}
            <div className="inline-flex rounded-xl border border-border-muted bg-page-bg p-0.5">
              <button
                type="button"
                onClick={() => updateParams({ type: null })}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  itemType === 'all'
                    ? 'bg-card-surface text-brand-primary shadow-xs'
                    : 'text-main-text/70 hover:text-main-text'
                }`}
              >
                সব
              </button>
              <button
                type="button"
                onClick={() => updateParams({ type: 'food' })}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  itemType === 'food'
                    ? 'bg-card-surface text-brand-primary shadow-xs'
                    : 'text-main-text/70 hover:text-main-text'
                }`}
              >
                খাবার 🍛
              </button>
              <button
                type="button"
                onClick={() => updateParams({ type: 'drink' })}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  itemType === 'drink'
                    ? 'bg-card-surface text-brand-primary shadow-xs'
                    : 'text-main-text/70 hover:text-main-text'
                }`}
              >
                পানীয় 🥤
              </button>
            </div>

            {/* Vegetarian Toggle */}
            <button
              type="button"
              onClick={() => updateParams({ veg: isVegetarian ? null : 'true' })}
              className={`px-3.5 py-1.5 rounded-xl border font-bold transition-all ${
                isVegetarian
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs hover:bg-emerald-700 hover:border-emerald-700'
                  : 'bg-page-bg border-border-muted text-main-text hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-800'
              }`}
            >
              🌱 নিরামিষ
            </button>

            {/* Spice Filter Dropdown */}
            <select
              value={spiceFilter}
              onChange={(e) => updateParams({ spice: e.target.value })}
              className="px-3 py-1.5 rounded-xl border border-border-muted bg-page-bg text-main-text/80 font-semibold focus:outline-none focus:ring-2 focus:ring-brand-primary cursor-pointer"
              aria-label="ঝালের মাত্রা অনুযায়ী ফিল্টার"
            >
              <option value="all">সব ঝালের মাত্রা</option>
              <option value="ঝালহীন">ঝালহীন</option>
              <option value="কম">কম ঝাল</option>
              <option value="মাঝারি">মাঝারি ঝাল</option>
              <option value="বেশি">বেশি ঝাল</option>
            </select>
          </div>

          {/* Reset Filters button */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 hover:underline px-2 py-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>ফিল্টার রিসেট করুন</span>
            </button>
          )}
        </div>
      </div>

      {/* 3. Items Status & Grid */}
      <div className="space-y-4">
        {/* Count Bar */}
        <div className="flex items-center justify-between text-xs sm:text-sm text-main-text/60 px-1">
          <span>
            {isLoading ? (
              'খাবার খোঁজা হচ্ছে...'
            ) : (
              <>
                মোট <strong className="text-main-text">{toBengaliNumber(totalCount)}</strong>টি খাবার পাওয়া গেছে
              </>
            )}
          </span>

          {totalPages > 1 && (
            <span>
              পৃষ্ঠা {toBengaliNumber(currentPage)} / {toBengaliNumber(totalPages)}
            </span>
          )}
        </div>

        {/* Content View */}
        {isLoading ? (
          <div className="pt-2">
            <LoadingSkeleton count={6} />
          </div>
        ) : error ? (
          <div className="py-8">
            <ErrorState
              title="খাবারের তালিকা লোড করা যায়নি"
              message={error}
              onRetry={fetchMenuFoods}
            />
          </div>
        ) : foods.length === 0 ? (
          <div className="py-12">
            <EmptyState
              title="কোনো খাবার খুঁজে পাওয়া যায়নি"
              description="আপনার প্রদত্ত ফিল্টার বা অনুসন্ধানের সাথে মিল রেখে কোনো খাবার পাওয়া যায়নি। ফিল্টার রিসেট করে আবার চেষ্টা করুন।"
              actionLabel="সব ফিল্টার রিসেট করুন"
              onAction={resetAllFilters}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {foods.map((food) => (
              <FoodCard key={food.id} food={food} />
            ))}
          </div>
        )}

        {/* 4. Pagination Controls */}
        {!isLoading && totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-8">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => updateParams({ page: String(currentPage - 1) })}
              className="gap-1 bg-card-surface"
              aria-label="পূর্ববর্তী পৃষ্ঠা"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>পূর্ববর্তী</span>
            </Button>

            <div className="flex items-center gap-1 px-2">
              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                // Only show around current page
                if (
                  pageNum === 1 ||
                  pageNum === totalPages ||
                  (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                ) {
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => updateParams({ page: String(pageNum) })}
                      className={`w-9 h-9 rounded-xl font-bold text-sm transition-all ${
                        currentPage === pageNum
                          ? 'bg-brand-primary text-white shadow-xs'
                          : 'bg-card-surface border border-border-muted text-main-text/75 hover:bg-page-bg'
                      }`}
                    >
                      {toBengaliNumber(pageNum)}
                    </button>
                  );
                }
                if (pageNum === currentPage - 2 || pageNum === currentPage + 2) {
                  return (
                    <span key={pageNum} className="px-1 text-main-text/40 select-none">
                      ...
                    </span>
                  );
                }
                return null;
              })}
            </div>

            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => updateParams({ page: String(currentPage + 1) })}
              className="gap-1 bg-card-surface"
              aria-label="পরবর্তী পৃষ্ঠা"
            >
              <span>পরবর্তী</span>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

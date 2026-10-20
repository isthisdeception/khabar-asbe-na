import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Sparkles,
  Flame,
  ShoppingBag,
  ChefHat,
  ShieldAlert,
  Check,
  Tag,
} from 'lucide-react';

import { api, ApiError } from '../api/client';
import type { FoodDetail, FoodOption, RecipeItem } from '../types/api';
import { formatPrice, toBengaliNumber } from '../utils/formatters';
import { Button } from '../components/ui/Button';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { QuantityStepper } from '../components/food/QuantityStepper';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const CATEGORY_EMOJIS: Record<string, string> = {
  'biryani-kacchi-polao': '🍛',
  'khichuri-tehari': '🍲',
  'bhat-vorta-bangla': '🍚',
  'fuchka-chaat-streetfood': '🥟',
  'shingara-somucha-nasta': '🥐',
  'kebab-grill-roll': '🍢',
  'burger-pizza-fastfood': '🍔',
  'noodles-pasta-chowmein': '🍜',
  'regional-specialties': '🥘',
  'sweets-desserts': '🍨',
  'tea-coffee-drinks': '☕',
};

const CATEGORY_GRADIENTS: Record<string, string> = {
  'biryani-kacchi-polao': 'from-amber-600/20 via-orange-500/10 to-amber-700/20',
  'khichuri-tehari': 'from-yellow-600/20 via-amber-500/10 to-yellow-700/20',
  'bhat-vorta-bangla': 'from-emerald-600/20 via-green-500/10 to-teal-700/20',
  'fuchka-chaat-streetfood': 'from-orange-600/20 via-red-500/10 to-amber-700/20',
  'shingara-somucha-nasta': 'from-amber-700/20 via-orange-600/10 to-yellow-800/20',
  'kebab-grill-roll': 'from-red-600/20 via-orange-600/10 to-red-800/20',
  'burger-pizza-fastfood': 'from-amber-600/20 via-red-500/10 to-orange-700/20',
  'noodles-pasta-chowmein': 'from-yellow-600/20 via-amber-600/10 to-orange-700/20',
  'regional-specialties': 'from-rose-600/20 via-red-600/10 to-amber-800/20',
  'sweets-desserts': 'from-pink-600/20 via-purple-500/10 to-rose-700/20',
  'tea-coffee-drinks': 'from-teal-600/20 via-emerald-500/10 to-cyan-700/20',
};

export const FoodDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const [food, setFood] = useState<FoodDetail | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [imageError, setImageError] = useState<boolean>(false);

  // Customization selections
  const [selectedOptionIds, setSelectedOptionIds] = useState<number[]>([]);
  const [quantity, setQuantity] = useState<number>(1);
  const [customSpice, setCustomSpice] = useState<string>('মাঝারি');
  const [matchingRecipe, setMatchingRecipe] = useState<RecipeItem | null>(null);

  useEffect(() => {
    if (!slug) return;
    setIsLoading(true);
    setError(null);
    setMatchingRecipe(null);

    Promise.all([
      api.getFoodDetail(slug),
      api.getRecipes({ page_size: 50 }).catch(() => ({ count: 0, next: null, previous: null, results: [] })),
    ])
      .then(([foodData, recipesData]) => {
        setFood(foodData);
        if (foodData.spice_level) {
          setCustomSpice(foodData.spice_level);
        }
        const found = (recipesData.results || []).find((r) => r.food_slug === slug);
        if (found) {
          setMatchingRecipe(found);
        }
      })
      .catch((err) => {
        setError(
          err instanceof ApiError && err.status === 404
            ? 'এই খাবারটি পাওয়া যায়নি।'
            : 'খাবারের বিস্তারিত তথ্য লোড করতে সমস্যা হয়েছে।'
        );
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [slug]);

  // Group normalized options by group_name_bn
  const optionGroups = useMemo(() => {
    if (!food || !food.options) return {};
    const groups: Record<string, FoodOption[]> = {};
    food.options.forEach((opt) => {
      const g = opt.group_name_bn || 'অন্যান্য';
      if (!groups[g]) groups[g] = [];
      groups[g].push(opt);
    });
    return groups;
  }, [food]);

  // Toggle or select option
  const toggleOption = (groupName: string, option: FoodOption) => {
    // Determine if this group is mutually exclusive (e.g. Size / Portion)
    const isSingleSelect =
      groupName.includes('সাইজ') ||
      groupName.includes('পরিমাণ') ||
      groupName.includes('বাটি') ||
      groupName.includes('প্লেট');

    if (isSingleSelect) {
      // Deselect other options in this group, then select this one (or toggle off)
      const groupOptionIds = (optionGroups[groupName] || []).map((o) => o.id);
      setSelectedOptionIds((prev) => {
        const withoutGroup = prev.filter((id) => !groupOptionIds.includes(id));
        return prev.includes(option.id) ? withoutGroup : [...withoutGroup, option.id];
      });
    } else {
      // Multi-select toggle
      setSelectedOptionIds((prev) =>
        prev.includes(option.id)
          ? prev.filter((id) => id !== option.id)
          : [...prev, option.id]
      );
    }
  };

  // Live Unit and Total Price calculation
  const extraOptionsTotal = useMemo(() => {
    if (!food || !food.options) return 0;
    return food.options
      .filter((opt) => selectedOptionIds.includes(opt.id))
      .reduce((sum, opt) => sum + opt.extra_price_bdt, 0);
  }, [food, selectedOptionIds]);

  const unitPrice = (food?.price_bdt || 0) + extraOptionsTotal;
  const totalPrice = unitPrice * quantity;

  const handleAddToCart = () => {
    if (!food) return;

    const chosenOptions = (food.options || [])
      .filter((opt) => selectedOptionIds.includes(opt.id))
      .map((opt) => ({
        groupName: opt.group_name_bn,
        optionName: opt.option_name_bn,
        extraPrice: opt.extra_price_bdt,
      }));

    // Add spice customization if custom
    if (customSpice && customSpice !== food.spice_level) {
      chosenOptions.push({
        groupName: 'ঝালের মাত্রা',
        optionName: customSpice,
        extraPrice: 0,
      });
    }

    addItem({
      foodId: food.id,
      slug: food.slug,
      nameBn: food.name_bn,
      priceBdt: food.price_bdt,
      quantity,
      selectedOptions: chosenOptions,
      imageUrl: food.image_url || undefined,
    });

    showToast(
      `${food.name_bn} (${toBengaliNumber(quantity)}টি) কার্টে যোগ করা হয়েছে!`,
      'success',
      'কার্টে যোগ হয়েছে'
    );
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto py-8 space-y-6">
        <LoadingSkeleton count={2} />
      </div>
    );
  }

  if (error || !food) {
    return (
      <div className="max-w-2xl mx-auto py-12 space-y-4">
        <ErrorState
          title="খাবারটি খুঁজে পাওয়া যায়নি"
          message={error || 'প্রদত্ত লিংকের কোনো খাবার আমাদের ক্যাটালগে নেই।'}
          onRetry={() => navigate('/food')}
        />
        <div className="text-center">
          <Link to="/food">
            <Button variant="outline">মেনুতে ফিরে যান</Button>
          </Link>
        </div>
      </div>
    );
  }

  const emoji = CATEGORY_EMOJIS[food.category_slug] || '🍽️';
  const gradient = CATEGORY_GRADIENTS[food.category_slug] || 'from-brand-primary/15 to-brand-secondary/15';

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16">
      {/* 1. Breadcrumbs & Back Button */}
      <div className="flex items-center justify-between text-xs sm:text-sm text-main-text/60">
        <Link
          to="/food"
          className="inline-flex items-center gap-1.5 font-bold text-main-text hover:text-brand-primary transition-colors focus-visible:outline-none"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>মেনুতে ফিরে যান</span>
        </Link>

        <div className="hidden sm:flex items-center gap-1.5 font-medium">
          <Link to="/" className="hover:underline">
            হোম
          </Link>
          <span>/</span>
          <Link to="/food" className="hover:underline">
            খাবার
          </Link>
          <span>/</span>
          <span className="text-main-text font-bold truncate max-w-xs">
            {food.name_bn}
          </span>
        </div>
      </div>

      {/* 2. Main Food Showcase Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Visual Artwork / Photo */}
        <div className="lg:col-span-5 space-y-4">
          <div
            className={`w-full h-80 sm:h-96 rounded-3xl bg-gradient-to-br ${gradient} border border-border-muted/80 flex items-center justify-center relative overflow-hidden shadow-warm-sm`}
          >
            {food.image_url && !imageError ? (
              <img
                src={food.image_url}
                alt={food.image_alt_bn || food.name_bn}
                loading="lazy"
                decoding="async"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center justify-center p-6 text-center select-none">
                <span className="text-7xl sm:text-8xl filter drop-shadow-md transition-transform duration-300 hover:scale-110">
                  {emoji}
                </span>
                <span className="text-xs font-bold text-main-text/70 mt-4 bg-card-surface/85 backdrop-blur-xs px-3 py-1 rounded-full border border-border-muted">
                  {food.category_name_bn}
                </span>
              </div>
            )}

            {/* Badges on Visual */}
            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
              {food.is_featured && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500 text-white text-xs font-bold shadow-xs">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>সেরা পছন্দ</span>
                </span>
              )}
              {food.is_trending && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-500 text-white text-xs font-bold shadow-xs">
                  <Flame className="w-3.5 h-3.5" />
                  <span>জনপ্রিয়</span>
                </span>
              )}
              {food.is_vegetarian && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-xs">
                  নিরামিষ
                </span>
              )}
            </div>
          </div>

          {/* Real Recipe Banner */}
          <div className="rounded-2xl p-4 bg-brand-secondary/10 border border-brand-secondary/30 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <ChefHat className="w-6 h-6 text-brand-secondary shrink-0" />
              <div>
                <h4 className="text-sm font-bold text-main-text">ঘরে রাঁধতে চান?</h4>
                <p className="text-xs text-main-text/75">খাবার তো আসবে না, আসল রেসিপি দেখে নিন!</p>
              </div>
            </div>
            <Link to="/recipes">
              <Button variant="secondary" size="sm" className="whitespace-nowrap">
                রেসিপি দেখুন
              </Button>
            </Link>
          </div>
        </div>

        {/* Right Column: Food Detail & Customization Form */}
        <div className="lg:col-span-7 space-y-6 bg-card-surface border border-border-muted p-6 sm:p-8 rounded-3xl shadow-warm-sm">
          {/* Header & Title */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs sm:text-sm text-main-text/60">
              <span className="font-semibold text-brand-primary">{food.category_name_bn}</span>
              {food.spice_level && (
                <span className="font-bold text-amber-800">
                  🌶️ মূল ঝাল: {food.spice_level}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-main-text tracking-tight">
              {food.name_bn}
            </h1>

            <div className="flex items-baseline gap-2 pt-1">
              <span className="text-sm text-main-text-muted font-bold">
                কাল্পনিক মূল্য:
              </span>
              <span className="text-2xl sm:text-3xl font-black text-brand-primary">
                {formatPrice(unitPrice)}
              </span>
              {extraOptionsTotal > 0 && (
                <span className="text-sm text-emerald-700 font-bold bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">
                  (+ {formatPrice(extraOptionsTotal)} অপশন)
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2 text-base sm:text-lg text-main-text/90 leading-relaxed pt-2 border-t border-border-muted/60">
            <p>{food.description_bn || food.short_description_bn}</p>
          </div>

          {/* Tags */}
          {food.tags && food.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <Tag className="w-4 h-4 text-main-text-muted" />
              {food.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-lg bg-page-bg border border-border-muted text-sm font-semibold text-main-text-muted"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* 3. Customization Options (from normalized options) */}
          {Object.keys(optionGroups).length > 0 && (
            <div className="space-y-5 pt-4 border-t border-border-muted/60">
              <h3 className="font-extrabold text-lg text-main-text flex items-center gap-2">
                <span>পছন্দসই কাস্টমাইজেশন</span>
                <span className="text-sm font-normal text-main-text-muted">
                  (অপশন বদলালে মূল্য পরিবর্তিত হবে)
                </span>
              </h3>

              {Object.entries(optionGroups).map(([groupName, options]) => (
                <div key={groupName} className="space-y-2.5">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-main-text/75">
                    {groupName}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {options.map((opt) => {
                      const isSelected = selectedOptionIds.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => toggleOption(groupName, opt)}
                          className={`flex items-center justify-between p-3 rounded-2xl border text-left text-xs sm:text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary ${
                            isSelected
                              ? 'bg-brand-primary/10 border-brand-primary text-brand-primary shadow-xs'
                              : 'bg-page-bg border-border-muted text-main-text/80 hover:bg-card-surface'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <span
                              className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                                isSelected
                                  ? 'bg-brand-primary text-white border-brand-primary'
                                  : 'border-border-muted bg-card-surface'
                              }`}
                            >
                              {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                            </span>
                            <span className="text-sm sm:text-base">{opt.option_name_bn}</span>
                          </span>

                          {opt.extra_price_bdt !== 0 && (
                            <span className="font-extrabold text-xs sm:text-sm text-main-text-muted">
                              {opt.extra_price_bdt > 0 ? `+${formatPrice(opt.extra_price_bdt)}` : formatPrice(opt.extra_price_bdt)}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Spice Selector */}
          <div className="space-y-2 pt-3 border-t border-border-muted/60">
            <h4 className="font-bold text-xs uppercase tracking-wider text-main-text/75">
              ঝালের পছন্দ
            </h4>
            <div className="flex flex-wrap gap-2">
              {['কম', 'মাঝারি', 'বেশি'].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setCustomSpice(lvl)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    customSpice === lvl
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-page-bg border border-border-muted text-main-text/75 hover:bg-card-surface'
                  }`}
                >
                  🌶️ {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Quantity Stepper & Add to Cart Action */}
          <div className="pt-6 border-t border-border-muted/60 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs sm:text-sm font-bold text-main-text/75">
                  পরিমাণ:
                </span>
                <QuantityStepper
                  quantity={quantity}
                  onChange={(q) => setQuantity(q)}
                  size="md"
                />
              </div>

              <div className="flex flex-col items-end">
                <span className="text-xs font-semibold text-main-text-muted">সর্বমোট কাল্পনিক মূল্য</span>
                <span className="text-2xl sm:text-3xl font-black text-brand-primary">
                  {formatPrice(totalPrice)}
                </span>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              onClick={handleAddToCart}
              className="w-full justify-center gap-2 py-3.5 text-base sm:text-lg shadow-warm-sm"
            >
              <ShoppingBag className="w-5 h-5" />
              <span>কার্টে যোগ করুন ({formatPrice(totalPrice)})</span>
            </Button>
          </div>

          {/* Fictional Disclaimer */}
          <div className="pt-2 flex items-start gap-2.5 text-sm text-amber-950 bg-amber-50/80 p-3.5 rounded-2xl border border-amber-200">
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              <strong>স্মরণ রাখবেন:</strong> এটি সম্পূর্ণ একটি কাল্পনিক ফুড ডেলিভারি সিমুলেটর। কোনো খাবার তৈরি, রান্না বা ডেলিভারি করা হবে না।
            </span>
          </div>
        </div>
      </div>

      {/* 3. Matching Real Recipe Card (if available) */}
      {matchingRecipe && (
        <div className="p-6 rounded-3xl bg-gradient-to-br from-brand-secondary/15 via-brand-secondary/5 to-card-surface border border-brand-secondary/30 shadow-warm-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-secondary uppercase tracking-wider">
              <BookOpen className="w-4 h-4" />
              <span>ঘরেই রান্না করুন</span>
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-main-text">
              “{matchingRecipe.title_bn}” তৈরি করার সম্পূর্ণ খাঁটি রেসিপি
            </h3>
            <p className="text-xs sm:text-sm text-main-text/75 max-w-xl">
              সিমুলেটরে খাবার বাস্তবে আসবে না! তবে ঘরে বসেই ঠিক এই স্বাদের খাবারটি রান্না করে ফেলতে পারবেন আমাদের প্রমাণিত রন্ধনপ্রণালী দেখে।
            </p>
          </div>

          <Link to={`/recipes/${matchingRecipe.slug}`} className="shrink-0">
            <Button variant="secondary" size="md" className="gap-2 shadow-xs whitespace-nowrap">
              <span>রেসিপি দেখুন</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
};

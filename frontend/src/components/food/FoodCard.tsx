import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus, Flame } from 'lucide-react';
import type { FoodItem } from '../../types/api';
import { formatPrice, toBengaliNumber } from '../../utils/formatters';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';

interface FoodCardProps {
  food: FoodItem;
}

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
  'cha-coffee-drinks': '☕',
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
  'cha-coffee-drinks': 'from-teal-600/20 via-emerald-500/10 to-cyan-700/20',
  'tea-coffee-drinks': 'from-teal-600/20 via-emerald-500/10 to-cyan-700/20',
};

export const FoodCard: React.FC<FoodCardProps> = ({ food }) => {
  const [imageError, setImageError] = useState(false);
  const { items, addItem, updateQuantity } = useCart();
  const { showToast } = useToast();

  const emoji = CATEGORY_EMOJIS[food.category_slug] || '🍽️';
  const gradient = CATEGORY_GRADIENTS[food.category_slug] || 'from-brand-primary/15 to-brand-secondary/15';

  const matchingItems = items.filter((item) => item.foodId === food.id);
  const totalQuantity = matchingItems.reduce((acc, item) => acc + item.quantity, 0);
  const isInCart = totalQuantity > 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    addItem({
      foodId: food.id,
      slug: food.slug,
      nameBn: food.name_bn,
      priceBdt: food.price_bdt,
      quantity: 1,
      selectedOptions: [],
      imageUrl: food.image_url || undefined,
    });

    showToast(
      `${food.name_bn} সফলভাবে কার্টে যোগ হয়েছে।`,
      'success',
      'কার্টে যোগ করা হয়েছে!'
    );
  };

  const handleIncrease = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const standardItem = matchingItems.find(
      (item) => !item.selectedOptions || item.selectedOptions.length === 0
    );

    if (standardItem) {
      updateQuantity(standardItem.id, 1);
    } else {
      addItem({
        foodId: food.id,
        slug: food.slug,
        nameBn: food.name_bn,
        priceBdt: food.price_bdt,
        quantity: 1,
        selectedOptions: [],
        imageUrl: food.image_url || undefined,
      });
    }
  };

  const handleDecrease = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const standardItem = matchingItems.find(
      (item) => !item.selectedOptions || item.selectedOptions.length === 0
    );

    const targetItem = standardItem || matchingItems[0];
    if (targetItem) {
      updateQuantity(targetItem.id, -1);
    }
  };

  return (
    <div
      className={`group relative flex flex-col justify-between bg-card-surface rounded-2xl border ${
        isInCart
          ? 'border-emerald-500/50 shadow-warm-sm ring-1 ring-emerald-500/20'
          : 'border-border-muted/80 shadow-warm-sm hover:border-brand-primary/30'
      } hover:shadow-warm-md transition-all duration-200 overflow-hidden`}
    >
      {/* Top Media / Thumbnail */}
      <Link to={`/food/${food.slug}`} className="block relative overflow-hidden focus-visible:outline-none">
        <div className={`w-full h-44 sm:h-48 bg-gradient-to-br ${gradient} flex items-center justify-center relative overflow-hidden transition-transform duration-300 group-hover:scale-[1.02]`}>
          {food.image_url && !imageError ? (
            <img
              src={food.image_url}
              alt={food.image_alt_bn || food.name_bn}
              onError={() => setImageError(true)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-4 text-center select-none">
              <span className="text-5xl sm:text-6xl filter drop-shadow-sm transition-transform duration-200 group-hover:scale-110">
                {emoji}
              </span>
              <span className="text-xs font-semibold text-main-text/60 mt-2 bg-card-surface/80 backdrop-blur-xs px-2.5 py-0.5 rounded-full border border-border-muted">
                {food.category_name_bn}
              </span>
            </div>
          )}

          {/* Badges on Top */}
          <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 z-10">
            {food.is_featured && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-amber-500 text-white text-xs font-bold shadow-xs">
                <span>সেরা</span>
              </span>
            )}
            {food.is_trending && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-rose-500 text-white text-xs font-bold shadow-xs">
                <Flame className="w-3.5 h-3.5" />
                <span>জনপ্রিয়</span>
              </span>
            )}
            {food.is_vegetarian && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-emerald-600 text-white text-xs font-bold shadow-xs">
                নিরামিষ
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Card Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-sm text-main-text-muted">
            <span className="font-semibold truncate">{food.category_name_bn}</span>
            {food.spice_level && food.spice_level !== 'কোনো ঝাল নেই' && (
              <span className="text-amber-800 font-medium shrink-0 text-xs">
                🌶️ {food.spice_level}
              </span>
            )}
          </div>

          <Link
            to={`/food/${food.slug}`}
            className="block font-bold text-lg sm:text-xl text-main-text group-hover:text-brand-primary transition-colors line-clamp-1"
          >
            {food.name_bn}
          </Link>

          <p className="text-sm sm:text-base text-main-text/85 line-clamp-2 leading-relaxed">
            {food.short_description_bn || 'খাঁটি দেশি স্বাদের আকর্ষণীয় খাবার।'}
          </p>
        </div>

        {/* Price & Action */}
        <div className="pt-3 border-t border-border-muted/70 flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-xs text-main-text-muted font-medium leading-tight">মূল্য</span>
            <span className="font-extrabold text-lg sm:text-xl text-main-text">
              {formatPrice(food.price_bdt)}
            </span>
          </div>

          {isInCart ? (
            <div
              className="inline-flex items-center rounded-xl bg-emerald-600 text-white font-bold text-sm shadow-warm-xs overflow-hidden transition-all duration-150 animate-in fade-in zoom-in-95"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
            >
              <button
                type="button"
                onClick={handleDecrease}
                className="w-8 h-8 sm:w-8.5 sm:h-8.5 flex items-center justify-center hover:bg-emerald-700 active:bg-emerald-800 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
                aria-label={`${food.name_bn} এর পরিমাণ এক কমান`}
                title="পরিমাণ কমান"
              >
                <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
              <span
                className="min-w-6 px-1.5 text-center font-black text-sm select-none"
                title={`কার্টে আছে ${toBengaliNumber(totalQuantity)} টি`}
              >
                {toBengaliNumber(totalQuantity)}
              </span>
              <button
                type="button"
                onClick={handleIncrease}
                disabled={totalQuantity >= 50}
                className="w-8 h-8 sm:w-8.5 sm:h-8.5 flex items-center justify-center hover:bg-emerald-700 active:bg-emerald-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
                aria-label={`${food.name_bn} এর পরিমাণ এক বাড়ান`}
                title="পরিমাণ বাড়ান"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleQuickAdd}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold text-sm transition-all duration-150 shadow-warm-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary active:scale-95 bg-brand-primary text-white hover:bg-brand-primary-hover hover:shadow-warm-sm"
              aria-label={`${food.name_bn} কার্টে যোগ করুন`}
            >
              <Plus className="w-4 h-4" />
              <span>যোগ করুন</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};


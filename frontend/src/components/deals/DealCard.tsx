import React, { useState, useEffect } from 'react';
import { Timer, Tag, Plus, Minus } from 'lucide-react';
import type { DealItem } from '../../types/api';
import { formatPrice, toBengaliNumber } from '../../utils/formatters';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';

interface DealCardProps {
  deal: DealItem;
  onExpire?: () => void;
}

export const DealCard: React.FC<DealCardProps> = ({ deal, onExpire }) => {
  const [secondsLeft, setSecondsLeft] = useState(Math.max(0, deal.remaining_seconds || 0));
  const { items, addItem, updateQuantity } = useCart();
  const { showToast } = useToast();

  const matchingCartItems = items.filter(
    (item) => item.foodId === deal.food && item.priceBdt === deal.discounted_price_bdt
  );
  const totalQuantity = matchingCartItems.reduce((acc, item) => acc + item.quantity, 0);
  const isInCart = totalQuantity > 0;

  useEffect(() => {
    // Prevent negative countdown on reload or clock changes
    const safeRemaining = Math.max(0, deal.remaining_seconds || 0);
    setSecondsLeft(safeRemaining);

    if (safeRemaining <= 0) {
      if (onExpire) onExpire();
      return;
    }

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          if (onExpire) onExpire();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [deal.remaining_seconds, onExpire]);

  const hours = Math.floor(secondsLeft / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;

  const handleQuickAdd = () => {
    addItem({
      foodId: deal.food,
      slug: deal.food_slug,
      nameBn: `${deal.food_name_bn} (${toBengaliNumber(deal.discount_percent)}% অফার)`,
      priceBdt: deal.discounted_price_bdt,
      quantity: 1,
      selectedOptions: [],
    });

    showToast(
      `${deal.title_bn} কার্টে যোগ করা হয়েছে।`,
      'success',
      'ডিল কার্টে যোগ হয়েছে!'
    );
  };

  const handleIncrease = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (matchingCartItems.length > 0) {
      updateQuantity(matchingCartItems[0].id, 1);
    } else {
      handleQuickAdd();
    }
  };

  const handleDecrease = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (matchingCartItems.length > 0) {
      updateQuantity(matchingCartItems[0].id, -1);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-card-surface via-amber-50/40 to-orange-50/50 border border-amber-200/80 p-5 sm:p-6 shadow-warm-sm hover:shadow-warm-md transition-all duration-200 flex flex-col justify-between">
      {/* Top Banner Row */}
      <div className="flex items-center justify-between gap-2 pb-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500 text-white font-extrabold text-xs shadow-xs animate-pulse">
          <Tag className="w-3.5 h-3.5" />
          <span>{toBengaliNumber(deal.discount_percent)}% ছাড়</span>
        </span>

        {/* Live Countdown Clock */}
        <div className="flex items-center gap-1 text-xs font-bold text-amber-900 bg-amber-100/90 px-2.5 py-1 rounded-xl">
          <Timer className="w-3.5 h-3.5 text-amber-700" />
          <span>
            {secondsLeft > 0
              ? `${toBengaliNumber(hours)}ঘ ${toBengaliNumber(minutes)}মি ${toBengaliNumber(seconds)}সে`
              : 'ডিল নবায়ন হচ্ছে...'}
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-2 py-2">
        <h3 className="font-extrabold text-lg sm:text-xl text-main-text leading-snug">
          {deal.title_bn}
        </h3>
        <p className="text-sm sm:text-base text-main-text/85 line-clamp-2 leading-relaxed">
          {deal.caption_bn || `${deal.food_name_bn}-এর ওপর সীমিত সময়ের মহা ধামাকা ডিল!`}
        </p>
      </div>

      {/* Pricing & Disclaimer */}
      <div className="pt-4 border-t border-amber-200/60 flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-brand-primary">
              {formatPrice(deal.discounted_price_bdt)}
            </span>
            <span className="text-sm sm:text-base line-through text-main-text-muted font-medium">
              {formatPrice(deal.original_price_bdt)}
            </span>
          </div>

          {isInCart ? (
            <div
              className="inline-flex items-center rounded-xl bg-emerald-600 text-white font-bold text-sm shadow-xs overflow-hidden transition-all duration-150 animate-in fade-in zoom-in-95"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
            >
              <button
                type="button"
                onClick={handleDecrease}
                className="w-8 h-8 sm:w-8.5 sm:h-8.5 flex items-center justify-center hover:bg-emerald-700 active:bg-emerald-800 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
                aria-label={`${deal.title_bn} এর পরিমাণ এক কমান`}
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
                aria-label={`${deal.title_bn} এর পরিমাণ এক বাড়ান`}
                title="পরিমাণ বাড়ান"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleQuickAdd}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold text-sm shadow-xs transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary active:scale-95 bg-brand-primary text-white hover:bg-brand-primary-hover active:bg-brand-primary-hover"
            >
              <Plus className="w-4 h-4" />
              <span>ডিল লুফে নিন</span>
            </button>
          )}
        </div>

        <p className="text-xs text-amber-900 font-medium italic">
          * দাম ও ছাড় শুধুই মজার জন্য, কোনো আসল পেমেন্ট নেই।
        </p>
      </div>
    </div>
  );
};

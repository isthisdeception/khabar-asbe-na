import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  Share2,
} from 'lucide-react';

import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatPrice, toBengaliNumber } from '../../utils/formatters';
import { formatOptionLabel } from '../../utils/cartCalculations';
import { encodeSharedTray } from '../../utils/sharedTray';
import { Button } from '../ui/Button';

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    closeCart,
    items,
    updateQuantity,
    removeItem,
    clearCart,
    subtotalBdt,
    deliveryFeeBdt,
    finalTotalBdt,
    totalCount,
  } = useCart();

  const navigate = useNavigate();
  const { showToast } = useToast();

  // Close drawer on Escape key and lock body scroll
  useEffect(() => {
    if (!isCartOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeCart();
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  const handleCheckout = () => {
    closeCart();
    navigate('/checkout');
  };

  const handleBrowseMenu = () => {
    closeCart();
    navigate('/food');
  };

  const handleShareTray = () => {
    if (items.length === 0) return;
    const trayParam = encodeSharedTray(items);
    if (!trayParam) return;
    const shareUrl = `${window.location.origin}/food?tray=${trayParam}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
      showToast('বন্ধুদের সাথে শেয়ার করার ট্রে লিংক কপি করা হয়েছে!', 'success');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="আপনার শপিং কার্ট"
      className="fixed inset-0 z-50 overflow-hidden flex justify-end"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer Surface */}
      <div className="relative w-full max-w-md bg-card-surface h-full shadow-2xl border-l border-border-muted flex flex-col z-10 animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="p-5 border-b border-border-muted flex items-center justify-between bg-page-bg/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-primary/10 text-brand-primary flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-base sm:text-lg text-main-text">
                আমার কাল্পনিক কার্ট
              </h2>
              <span className="text-xs text-main-text/60">
                {totalCount > 0
                  ? `মোট ${toBengaliNumber(totalCount)}টি আইটেম`
                  : 'কার্ট খালি'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={closeCart}
            className="p-2 rounded-xl text-main-text/60 hover:text-main-text hover:bg-page-bg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
            aria-label="কার্ট বন্ধ করুন"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="w-20 h-20 rounded-3xl bg-brand-primary/10 flex items-center justify-center text-brand-primary shadow-inner">
              <ShoppingBag className="w-10 h-10" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-main-text">
                আপনার কার্ট খালি!
              </h3>
              <p className="text-sm text-main-text/70 max-w-xs leading-relaxed">
                মেনু থেকে সুস্বাদু বাংলাদেশি বিরিয়ানি, খিচুড়ি, কাবাব বা পানীয় বেছে নিয়ে কার্টে যোগ করুন।
              </p>
            </div>
            <Button
              variant="primary"
              size="md"
              onClick={handleBrowseMenu}
              className="mt-2 shadow-warm-sm"
            >
              খাবারের মেনু দেখুন
            </Button>
          </div>
        ) : (
          <>
            {/* Items List */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
              {items.map((item) => {
                const optionsExtra = item.selectedOptions.reduce(
                  (sum, o) => sum + o.extraPrice,
                  0
                );
                const unitPrice = item.priceBdt + optionsExtra;
                const lineTotal = unitPrice * item.quantity;

                return (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl border border-border-muted/80 bg-page-bg/40 space-y-2.5 relative group hover:border-brand-primary/30 transition-all shadow-warm-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm sm:text-base text-main-text leading-tight truncate">
                          {item.nameBn}
                        </h4>
                        <div className="flex items-baseline gap-2 mt-0.5">
                          <span className="text-xs font-bold text-brand-primary">
                            একক: {formatPrice(unitPrice)}
                          </span>
                        </div>
                      </div>

                      {/* Remove item button */}
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                        title="মুছে ফেলুন"
                        aria-label={`${item.nameBn} কার্ট থেকে মুছে ফেলুন`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Selected Options Pills */}
                    {item.selectedOptions && item.selectedOptions.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {item.selectedOptions.map((opt, i) => (
                          <span
                            key={i}
                            className="text-[11px] font-semibold bg-card-surface px-2 py-0.5 rounded-lg border border-border-muted text-main-text/75"
                          >
                            {formatOptionLabel(opt)}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Quantity Stepper & Line Total */}
                    <div className="pt-2 border-t border-border-muted/50 flex items-center justify-between">
                      {/* Stepper */}
                      <div className="inline-flex items-center rounded-xl border border-border-muted bg-card-surface shadow-xs overflow-hidden">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, -1)}
                          disabled={item.quantity <= 1}
                          className="w-7 h-7 flex items-center justify-center text-main-text/70 hover:text-main-text hover:bg-page-bg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                          aria-label="পরিমাণ এক কমান"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="min-w-6 text-center text-xs font-extrabold text-main-text">
                          {toBengaliNumber(item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, 1)}
                          disabled={item.quantity >= 50}
                          className="w-7 h-7 flex items-center justify-center text-main-text/70 hover:text-main-text hover:bg-page-bg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                          aria-label="পরিমাণ এক বাড়ান"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Line total */}
                      <div className="text-right">
                        <span className="font-extrabold text-sm sm:text-base text-main-text">
                          {formatPrice(lineTotal)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              <div className="pt-2 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={handleShareTray}
                  className="inline-flex items-center gap-1.5 text-brand-primary hover:underline font-bold"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>বন্ধুদের ট্রে শেয়ার করুন</span>
                </button>

                <button
                  type="button"
                  onClick={clearCart}
                  className="text-rose-600 hover:text-rose-800 underline font-bold"
                >
                  কার্ট খালি করুন
                </button>
              </div>
            </div>

            {/* Footer Summary & Checkout */}
            <div className="p-5 border-t border-border-muted bg-page-bg/40 space-y-3.5 shadow-warm-md">
              <div className="space-y-1.5 text-xs sm:text-sm">
                <div className="flex justify-between items-center text-main-text/75">
                  <span>সাবটোটাল:</span>
                  <span className="font-bold text-main-text">
                    {formatPrice(subtotalBdt)}
                  </span>
                </div>

                <div className="flex justify-between items-center text-main-text/75">
                  <span>ডেলিভারি চার্জ:</span>
                  <span className="font-bold text-emerald-600">
                    {formatPrice(deliveryFeeBdt)} (ফ্রি কাল্পনিক ডেলিভারি)
                  </span>
                </div>

                <div className="pt-2 border-t border-border-muted/60 flex justify-between items-baseline">
                  <span className="font-bold text-main-text text-sm sm:text-base">
                    সর্বমোট কাল্পনিক মূল্য:
                  </span>
                  <span className="font-black text-xl text-brand-primary">
                    {formatPrice(finalTotalBdt)}
                  </span>
                </div>
              </div>

              {/* Fictional Disclaimer */}
              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-amber-50/80 border border-amber-200 text-[11px] text-amber-900/80 leading-snug">
                <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  <strong>সিমুলেটর নোট:</strong> এটি কাল্পনিক অর্ডার। কোনো টাকা চার্জ হবে না এবং কোনো খাবার পাঠানো হবে না।
                </span>
              </div>

              {/* Checkout CTA */}
              <Button
                variant="primary"
                fullWidth
                size="lg"
                onClick={handleCheckout}
                className="gap-2 py-3.5 font-extrabold text-base shadow-warm-sm"
              >
                <Sparkles className="w-4 h-4" />
                <span>কাল্পনিক চেকআউটে যান</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

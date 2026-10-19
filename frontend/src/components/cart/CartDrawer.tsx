import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatPrice, toBengaliNumber } from '../../utils/formatters';
import { Button } from '../ui/Button';

export const CartDrawer: React.FC = () => {
  const { isCartOpen, closeCart, items, updateQuantity, removeItem, clearCart, subtotalBdt } =
    useCart();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const handleCheckout = () => {
    closeCart();
    navigate('/checkout');
  };

  const handleBrowseMenu = () => {
    closeCart();
    navigate('/food');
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
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer Surface */}
      <div className="relative w-full max-w-md bg-card-surface h-full shadow-2xl border-l border-border-muted flex flex-col z-10 animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-5 border-b border-border-muted flex items-center justify-between bg-page-bg/50">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-brand-primary" />
            <h2 className="font-bold text-lg text-main-text">আমার কার্ট</h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-brand-primary/10 text-brand-primary font-semibold">
              {toBengaliNumber(items.length)}
            </span>
          </div>
          <button
            onClick={closeCart}
            className="p-1.5 rounded-xl text-main-text/60 hover:text-main-text hover:bg-page-bg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
            aria-label="কার্ট বন্ধ করুন"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-main-text">আপনার কার্ট খালি</h3>
              <p className="text-sm text-main-text/70 mt-1 max-w-xs">
                মেনু থেকে সুস্বাদু বাংলাদেশি খাবার বা পানীয় বেছে নিয়ে কার্টে যোগ করুন।
              </p>
            </div>
            <Button variant="primary" onClick={handleBrowseMenu} className="mt-2">
              মেনু দেখুন
            </Button>
          </div>
        ) : (
          <>
            {/* Items List */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 p-3 rounded-xl border border-border-muted bg-page-bg/40 relative group"
                >
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm text-main-text truncate">{item.nameBn}</h4>
                    <p className="text-xs text-brand-primary font-bold mt-0.5">
                      {formatPrice(item.priceBdt)}
                    </p>

                    {item.selectedOptions && item.selectedOptions.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {item.selectedOptions.map((opt, i) => (
                          <span
                            key={i}
                            className="text-[11px] bg-white px-1.5 py-0.5 rounded border border-border-muted text-main-text/70"
                          >
                            {opt.optionName} {opt.extraPrice > 0 ? `(+${formatPrice(opt.extraPrice)})` : ''}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-2 mt-3">
                      <div className="inline-flex items-center border border-border-muted rounded-lg bg-white overflow-hidden shadow-xs">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="px-2 py-1 text-main-text hover:bg-page-bg active:bg-border-muted transition focus-visible:outline-none"
                          aria-label="পরিমাণ কমান"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 py-0.5 text-xs font-bold text-main-text min-w-6 text-center">
                          {toBengaliNumber(item.quantity)}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          className="px-2 py-1 text-main-text hover:bg-page-bg active:bg-border-muted transition focus-visible:outline-none"
                          aria-label="পরিমাণ বাড়ান"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-1 rounded text-red-500 hover:text-red-700 hover:bg-red-50 transition"
                        title="মুছে ফেলুন"
                        aria-label="আইটেম মুছে ফেলুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="pt-2 text-right">
                <button
                  onClick={clearCart}
                  className="text-xs text-red-600 hover:text-red-800 underline font-medium"
                >
                  সব খালি করুন
                </button>
              </div>
            </div>

            {/* Footer Summary */}
            <div className="p-5 border-t border-border-muted bg-page-bg/30 space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-main-text/75">মোট মূল্য (কাল্পনিক):</span>
                <span className="font-bold text-lg text-brand-primary">
                  {formatPrice(subtotalBdt)}
                </span>
              </div>
              <p className="text-[11px] text-main-text/60 leading-tight">
                * এটি কাল্পনিক অর্ডার। কোনো টাকা চার্জ করা হবে না।
              </p>
              <Button
                variant="primary"
                fullWidth
                size="lg"
                onClick={handleCheckout}
                className="gap-2"
              >
                <span>অর্ডার সম্পন্ন করতে এগিয়ে যান</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

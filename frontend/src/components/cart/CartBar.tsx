import React from 'react';
import { useLocation } from 'react-router-dom';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatPrice, toBengaliNumber } from '../../utils/formatters';

export const CartBar: React.FC = () => {
  const { totalCount, finalTotalBdt, openCart, isCartOpen } = useCart();
  const location = useLocation();

  // Hide if cart is empty, drawer is open, or on checkout/tracking routes
  const isExcludedRoute =
    location.pathname.startsWith('/checkout') ||
    location.pathname.startsWith('/track');

  if (totalCount === 0 || isCartOpen || isExcludedRoute) {
    return null;
  }

  return (
    <aside
      aria-label="চলমান কার্ট সারাংশ"
      className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-20 lg:bottom-6 z-40 max-w-md ml-auto animate-in fade-in slide-in-from-bottom-4 duration-300 pointer-events-auto"
    >
      <button
        type="button"
        onClick={openCart}
        className="w-full sm:w-auto flex items-center justify-between gap-4 px-5 py-3.5 rounded-2xl bg-brand-primary text-white shadow-warm-lg hover:bg-brand-primary-hover active:scale-[0.98] transition-all duration-150 border border-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2"
        aria-label={`কার্টে ${toBengaliNumber(totalCount)}টি আইটেম রয়েছে, মোট ${formatPrice(finalTotalBdt)}। কার্ট খুলতে ক্লিক করুন।`}
      >
        <div className="flex items-center gap-3">
          <div className="relative">
            <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            <span className="absolute -top-2 -right-2.5 min-w-5 h-5 px-1 rounded-full bg-brand-accent text-[#6A4E0B] text-xs font-black flex items-center justify-center leading-none border border-white shadow-sm">
              {toBengaliNumber(totalCount)}
            </span>
          </div>

          <div className="text-left">
            <div className="text-xs sm:text-sm text-white/90 font-medium leading-none">
              {toBengaliNumber(totalCount)}টি খাবার নির্বাচিত
            </div>
            <div className="text-base sm:text-lg font-extrabold text-white mt-1 leading-tight">
              {formatPrice(finalTotalBdt)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-sm sm:text-base font-bold bg-white/20 hover:bg-white/30 px-3.5 py-1.5 rounded-xl transition-colors">
          <span>কার্ট দেখুন</span>
          <ArrowRight className="w-4 h-4" />
        </div>
      </button>
    </aside>
  );
};

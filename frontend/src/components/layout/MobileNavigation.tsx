import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Utensils, HelpCircle, BookOpen, Newspaper, Info, Clock, X, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { toBengaliNumber } from '../../utils/formatters';

interface MobileNavigationProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileNavigation: React.FC<MobileNavigationProps> = ({ isOpen, onClose }) => {
  const { totalCount, openCart } = useCart();

  // Handle Escape key and body scroll locking
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const navItems = [
    { to: '/food', label: 'খাবার মেনু', icon: Utensils },
    { to: '/anything', label: 'কি খাব বুঝতে পারছি না', icon: HelpCircle },
    { to: '/recipes', label: 'বাঙালি রেসিপি', icon: BookOpen },
    { to: '/blog', label: 'গল্প ও ব্লগ', icon: Newspaper },
    { to: '/orders', label: 'আমার অর্ডার ইতিহাস', icon: Clock },
    { to: '/about', label: 'আমাদের সম্পর্কে', icon: Info },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="মোবাইল নেভিগেশন মেনু"
      className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div className="relative bg-card-surface w-full max-h-[85vh] rounded-t-3xl shadow-warm-lg border-t border-border-muted flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-200">
        <div className="flex items-center justify-between p-5 border-b border-border-muted">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-brand-primary animate-ping" />
            <h2 className="text-lg font-bold text-main-text">মেনু নেভিগেশন</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-main-text/70 hover:text-main-text hover:bg-page-bg focus-visible:outline-none"
            aria-label="মেনু বন্ধ করুন"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="p-4 overflow-y-auto space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3.5 px-4.5 py-3.5 rounded-2xl font-bold text-lg transition-colors ${
                    isActive
                      ? 'bg-brand-primary text-white shadow-warm-xs'
                      : 'text-main-text hover:bg-page-bg active:bg-page-bg'
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <div className="pt-4 mt-4 border-t border-border-muted">
            <button
              onClick={() => {
                onClose();
                openCart();
              }}
              className="w-full flex items-center justify-between px-4.5 py-3.5 rounded-2xl bg-brand-primary/10 text-brand-primary hover:bg-brand-primary/20 font-bold text-base transition-colors"
            >
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-5 h-5" />
                <span>আমার কার্ট দেখুন</span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-brand-primary text-white text-xs font-bold">
                {toBengaliNumber(totalCount)}টি খাবার
              </span>
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
};

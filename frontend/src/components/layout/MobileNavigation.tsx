import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { NavLink } from 'react-router-dom';
import {
  Utensils,
  HelpCircle,
  BookOpen,
  Newspaper,
  Info,
  Clock,
  X,
  ShoppingBag,
  Trophy,
  ShieldCheck,
} from 'lucide-react';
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
    { to: '/leaderboard', label: 'অবদানের লিডারবোর্ড', icon: Trophy },
    { to: '/transparency', label: 'দানের হিসাব ও স্বচ্ছতা', icon: ShieldCheck },
    { to: '/about', label: 'আমাদের সম্পর্কে', icon: Info },
  ];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="মোবাইল নেভিগেশন মেনু"
      className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end"
    >
      {/* Fullscreen Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div className="relative bg-card-surface w-full max-h-[85vh] rounded-t-3xl shadow-2xl border-t border-border-muted flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-250 z-10">
        <div className="flex items-center justify-between p-5 border-b border-border-muted bg-page-bg/50">
          <div className="flex items-center gap-2.5">
            <span className="w-3 h-3 rounded-full bg-brand-primary animate-pulse" />
            <h2 className="text-lg font-bold text-main-text">মেনু নেভিগেশন</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 rounded-xl text-main-text/70 hover:text-main-text hover:bg-card-surface border border-border-muted/60 focus-visible:outline-none"
            aria-label="মেনু বন্ধ করুন"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="px-6 py-4 sm:px-7 sm:py-5 overflow-y-auto space-y-1 max-h-[calc(85vh-80px)]">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-bold text-sm sm:text-base transition-colors ${
                    isActive
                      ? 'bg-brand-primary/10 text-brand-primary'
                      : 'text-main-text hover:bg-page-bg active:bg-page-bg'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive ? 'text-brand-primary' : 'text-main-text/75'
                      }`}
                    />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}

          <div className="pt-2.5 mt-2 border-t border-border-muted">
            <button
              onClick={() => {
                onClose();
                openCart();
              }}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-brand-primary text-white hover:bg-brand-primary-hover font-bold text-sm sm:text-base transition-colors shadow-warm-xs"
            >
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-white" />
                <span>আমার কার্ট দেখুন</span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-xs font-bold">
                {toBengaliNumber(totalCount)}টি খাবার
              </span>
            </button>
          </div>
        </nav>
      </div>
    </div>,
    document.body
  );
};

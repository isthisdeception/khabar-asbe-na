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
  ChevronRight,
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
    { to: '/leaderboard', label: 'অবদানের লিডারবোর্ড', icon: Trophy },
    { to: '/transparency', label: 'দানের হিসাব ও স্বচ্ছতা', icon: ShieldCheck },
    { to: '/recipes', label: 'বাঙালি রেসিপি', icon: BookOpen },
    { to: '/blog', label: 'গল্প ও ব্লগ', icon: Newspaper },
    { to: '/orders', label: 'আমার অর্ডার ইতিহাস', icon: Clock },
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
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-border-muted/80 bg-page-bg/40">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-primary animate-pulse" />
            <h2 className="text-base sm:text-lg font-extrabold text-main-text">মেনু নেভিগেশন</h2>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full text-main-text-muted hover:text-main-text hover:bg-card-surface border border-border-muted/70 flex items-center justify-center transition-colors focus-visible:outline-none"
            aria-label="মেনু বন্ধ করুন"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="p-3.5 sm:p-4 overflow-y-auto space-y-1 max-h-[calc(85vh-85px)]">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `group flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                    isActive
                      ? 'bg-brand-primary/10 text-brand-primary font-bold border border-brand-primary/20 shadow-2xs'
                      : 'text-main-text/80 hover:text-main-text hover:bg-page-bg/70 border border-transparent font-medium'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          isActive
                            ? 'bg-brand-primary text-white shadow-2xs'
                            : 'bg-page-bg text-main-text-muted group-hover:text-main-text group-hover:bg-card-surface border border-border-muted/60'
                        }`}
                      >
                        <Icon className="w-4.5 h-4.5" />
                      </div>
                      <span className="text-sm sm:text-base font-semibold truncate">
                        {item.label}
                      </span>
                    </div>
                    {isActive ? (
                      <span className="w-2 h-2 rounded-full bg-brand-primary shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-border-muted group-hover:text-main-text-muted transition-colors shrink-0" />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}

          <div className="pt-2.5 mt-2 border-t border-border-muted/60">
            <button
              onClick={() => {
                onClose();
                openCart();
              }}
              className="w-full flex items-center justify-between p-3 sm:p-3.5 rounded-xl bg-brand-primary text-white hover:bg-brand-primary-hover active:scale-[0.99] font-bold text-sm sm:text-base shadow-warm-xs transition-all"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-4.5 h-4.5 text-white" />
                </div>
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

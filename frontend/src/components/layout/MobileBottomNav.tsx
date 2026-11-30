import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  UtensilsCrossed,
  ShoppingBag,
  Clock,
  Trophy,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { toBengaliNumber } from '../../utils/formatters';

interface NavTabItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
}

const LEFT_TABS: NavTabItem[] = [
  { to: '/', label: 'হোম', icon: Home, end: true },
  { to: '/food', label: 'খাবার', icon: UtensilsCrossed },
];

const RIGHT_TABS: NavTabItem[] = [
  { to: '/orders', label: 'অর্ডার', icon: Clock },
  { to: '/leaderboard', label: 'বোর্ড', icon: Trophy },
];

/**
 * Mobile fixed bottom navigation bar matching an app-like 5-tab layout
 * (Home, Menu, Cart, Orders, Leaderboard). Visible below the `lg` breakpoint.
 */
export const MobileBottomNav: React.FC = () => {
  const { totalCount, openCart, isCartOpen } = useCart();

  const renderLinkTab = (tab: NavTabItem) => {
    const Icon = tab.icon;
    return (
      <NavLink
        key={tab.to}
        to={tab.to}
        end={tab.end}
        className={({ isActive }) =>
          `relative flex flex-col items-center justify-center h-full px-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-primary ${
            isActive && !isCartOpen
              ? 'text-brand-primary'
              : 'text-main-text-muted hover:text-main-text'
          }`
        }
      >
        {({ isActive }) => {
          const active = isActive && !isCartOpen;
          return (
            <>
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 w-8 h-0.5 rounded-b-full bg-brand-primary"
                />
              )}
              <Icon
                className={`w-5 h-5 shrink-0 transition-transform duration-150 ${
                  active ? 'scale-105 text-brand-primary' : ''
                }`}
              />
              <span
                className={`text-[11px] leading-tight mt-1 whitespace-nowrap ${
                  active ? 'font-bold' : 'font-medium'
                }`}
              >
                {tab.label}
              </span>
            </>
          );
        }}
      </NavLink>
    );
  };

  return (
    <nav
      aria-label="মোবাইল নিচের নেভিগেশন"
      className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-card-surface/95 backdrop-blur-md border-t border-border-muted shadow-[0_-4px_16px_rgba(29,37,32,0.06)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto">
        {LEFT_TABS.map(renderLinkTab)}

        {/* Center Cart Tab */}
        <button
          type="button"
          onClick={openCart}
          aria-label={`কার্ট খুলুন (${toBengaliNumber(totalCount)}টি আইটেম)`}
          className={`relative flex flex-col items-center justify-center h-full px-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-primary ${
            isCartOpen
              ? 'text-brand-primary'
              : 'text-main-text-muted hover:text-main-text'
          }`}
        >
          {isCartOpen && (
            <span
              aria-hidden="true"
              className="absolute top-0 w-8 h-0.5 rounded-b-full bg-brand-primary"
            />
          )}
          <div className="relative">
            <ShoppingBag
              className={`w-5 h-5 shrink-0 transition-transform duration-150 ${
                isCartOpen ? 'scale-105 text-brand-primary' : ''
              }`}
            />
            {totalCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-primary text-white text-[10px] font-black flex items-center justify-center leading-none border border-card-surface shadow-xs">
                {toBengaliNumber(totalCount)}
              </span>
            )}
          </div>
          <span
            className={`text-[11px] leading-tight mt-1 whitespace-nowrap ${
              isCartOpen ? 'font-bold' : 'font-medium'
            }`}
          >
            কার্ট
          </span>
        </button>

        {RIGHT_TABS.map(renderLinkTab)}
      </div>
    </nav>
  );
};

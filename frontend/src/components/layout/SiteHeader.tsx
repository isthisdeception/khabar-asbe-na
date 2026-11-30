import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { UtensilsCrossed, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { toBengaliNumber } from '../../utils/formatters';

export const SiteHeader: React.FC = () => {
  const { totalCount, openCart } = useCart();

  const navLinks = [
    { to: '/food', label: 'খাবার' },
    { to: '/orders', label: 'অর্ডার ইতিহাস' },
    { to: '/leaderboard', label: 'লাইভ বোর্ড' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-card-surface/90 backdrop-blur-md border-b border-border-muted transition-shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 h-16 md:h-20">
          {/* Brand Mark (left column flex-1 on desktop so center nav stays truly centered) */}
          <div className="flex items-center lg:flex-1 min-w-0">
            <Link
              to="/"
              className="inline-flex items-center gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary rounded-xl py-1 pr-2"
              aria-label="খাবার আসবে না — হোমপেজ"
            >
              <div className="w-10 h-10 md:w-11 md:h-11 rounded-2xl bg-gradient-to-br from-brand-primary to-brand-primary-hover flex items-center justify-center text-white shadow-warm-sm group-hover:scale-105 transition-transform duration-200 shrink-0">
                <UtensilsCrossed className="w-5 h-5 md:w-6 md:h-6" />
              </div>
              <div className="flex flex-col justify-center">
                <span className="font-bold text-xl md:text-2xl text-main-text tracking-tight leading-tight group-hover:text-brand-primary transition-colors whitespace-nowrap">
                  খাবার আসবে না
                </span>
                <span className="text-xs font-medium text-main-text-muted leading-tight hidden sm:block whitespace-nowrap">
                  কাল্পনিক অর্ডারে বাস্তব মানবিকতা
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation (truly centered between symmetrical flex-1 sides) */}
          <nav
            aria-label="প্রধান নেভিগেশন"
            className="hidden lg:flex items-center justify-center gap-1.5 xl:gap-2 shrink-0"
          >
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `inline-flex items-center justify-center px-4 py-2 rounded-xl text-base font-semibold leading-snug whitespace-nowrap transition-all duration-150 ${
                    isActive
                      ? 'bg-brand-primary/10 text-brand-primary font-bold'
                      : 'text-main-text/85 hover:text-main-text hover:bg-page-bg'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Action: Cart Button */}
          <div className="flex items-center justify-end gap-2 sm:gap-3 lg:flex-1">
            <button
              onClick={openCart}
              className="relative inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl bg-brand-primary text-white hover:bg-brand-primary-hover active:bg-brand-primary-hover shadow-sm transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2"
              aria-label={`কার্ট দেখুন (${toBengaliNumber(totalCount)}টি পণ্য)`}
            >
              <ShoppingBag className="w-5 h-5 shrink-0" />
              <span className="font-bold text-base leading-none hidden sm:inline">কার্ট</span>
              <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-white/25 text-xs font-bold leading-none min-w-[22px] text-center">
                {toBengaliNumber(totalCount)}
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

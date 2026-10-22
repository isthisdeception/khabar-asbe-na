import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { UtensilsCrossed, ShoppingBag, Menu } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { toBengaliNumber } from '../../utils/formatters';
import { MobileNavigation } from './MobileNavigation';

export const SiteHeader: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { totalCount, openCart } = useCart();

  const navLinks = [
    { to: '/food', label: 'খাবার' },
    { to: '/anything', label: 'কি খাব?' },
    { to: '/recipes', label: 'রেসিপি' },
    { to: '/orders', label: 'অর্ডার ইতিহাস' },
    { to: '/leaderboard', label: 'লিডারবোর্ড' },
    { to: '/transparency', label: 'দানের হিসাব' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-card-surface/90 backdrop-blur-md border-b border-border-muted transition-shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Brand Mark */}
          <Link
            to="/"
            className="flex items-center gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary rounded-xl p-1"
            aria-label="খাবার আসবে না — হোমপেজ"
          >
            <div className="w-10 h-10 md:w-11 md:h-11 rounded-2xl bg-gradient-to-br from-brand-primary to-brand-primary-hover flex items-center justify-center text-white shadow-warm-sm group-hover:scale-105 transition-transform duration-200">
              <UtensilsCrossed className="w-5 h-5 md:w-6 md:h-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-xl md:text-2xl text-main-text tracking-tight group-hover:text-brand-primary transition-colors">
                খাবার আসবে না
              </span>
              <span className="text-xs font-medium text-main-text-muted hidden sm:block">
                অর্ডার আপনার, হতাশা আমাদের!
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="প্রধান নেভিগেশন"
            className="hidden lg:flex items-center gap-1 xl:gap-2"
          >
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-xl text-base font-semibold transition-all duration-150 ${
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

          {/* Right Action: Cart & Mobile Menu */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Cart Trigger Button */}
            <button
              onClick={openCart}
              className="relative flex items-center gap-2 px-3.5 sm:px-4.5 py-2.5 rounded-xl bg-brand-primary text-white hover:bg-brand-primary-hover active:bg-brand-primary-hover shadow-sm transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2"
              aria-label={`কার্ট দেখুন (${toBengaliNumber(totalCount)}টি পণ্য)`}
            >
              <ShoppingBag className="w-5 h-5" />
              <span className="font-bold text-base hidden sm:inline">কার্ট</span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/25 text-xs font-bold min-w-5 text-center">
                {toBengaliNumber(totalCount)}
              </span>
            </button>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 rounded-xl text-main-text lg:hidden hover:bg-page-bg border border-border-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
              aria-label="মোবাইল মেনু খুলুন"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </header>

    {/* Mobile Drawer */}
    <MobileNavigation
      isOpen={mobileMenuOpen}
      onClose={() => setMobileMenuOpen(false)}
    />
  </>
  );
};

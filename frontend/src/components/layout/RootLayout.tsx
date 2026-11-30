import React from 'react';
import { Outlet } from 'react-router-dom';
import { TopNotice } from './TopNotice';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { MobileBottomNav } from './MobileBottomNav';
import { CartDrawer } from '../cart/CartDrawer';
import { CartBar } from '../cart/CartBar';

export const RootLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-page-bg text-main-text font-bangla antialiased selection:bg-brand-primary/20 selection:text-brand-primary">
      {/* Top Disclaimer Notice */}
      <TopNotice />

      {/* Main Header */}
      <SiteHeader />

      {/* Main Content Viewport */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 pb-24 lg:pb-12">
        <Outlet />
      </main>

      {/* Global Slide-in Cart Drawer */}
      <CartDrawer />

      {/* Global Floating Cart Bar */}
      <CartBar />

      {/* Mobile Fixed Bottom Navigation Bar */}
      <MobileBottomNav />

      {/* Site Footer */}
      <SiteFooter />
    </div>
  );
};

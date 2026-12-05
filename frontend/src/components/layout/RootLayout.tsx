import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { api } from '../../api/client';
import type { RootLayoutOutletContext } from '../../types/api';
import { useRouteSeo } from '../../utils/seo';
import { TopNotice } from './TopNotice';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { MobileBottomNav } from './MobileBottomNav';
import { CartDrawer } from '../cart/CartDrawer';
import { CartBar } from '../cart/CartBar';

let initialVisitPromise: Promise<number | null> | null = null;

function getOrCreateVisitSessionId(): string {
  try {
    let sid = sessionStorage.getItem('khabar_visit_sid');
    if (!sid) {
      sid = `v-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      sessionStorage.setItem('khabar_visit_sid', sid);
    }
    return sid;
  } catch {
    return '';
  }
}

function fetchOrRecordVisitOnce(): Promise<number | null> {
  if (initialVisitPromise) return initialVisitPromise;

  initialVisitPromise = (async () => {
    try {
      const alreadyRecorded = sessionStorage.getItem('khabar_visit_recorded') === '1';
      if (alreadyRecorded) {
        const stats = await api.getPublicStats();
        return typeof stats.total_visitors === 'number' ? stats.total_visitors : null;
      }

      const res = await api.recordVisit(getOrCreateVisitSessionId());
      try {
        sessionStorage.setItem('khabar_visit_recorded', '1');
      } catch {}
      return typeof res.total_visitors === 'number' ? res.total_visitors : null;
    } catch {
      return null;
    }
  })();

  return initialVisitPromise;
}

export const RootLayout: React.FC = () => {
  const [visitorCount, setVisitorCount] = useState<number | null>(null);
  useRouteSeo();

  useEffect(() => {
    let isMounted = true;
    fetchOrRecordVisitOnce().then((count) => {
      if (isMounted && count !== null) {
        setVisitorCount(count);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const outletContext: RootLayoutOutletContext = { visitorCount };

  return (
    <div className="min-h-screen flex flex-col bg-page-bg text-main-text font-bangla antialiased selection:bg-brand-primary/20 selection:text-brand-primary">
      {/* Top Disclaimer Notice */}
      <TopNotice />

      {/* Main Header */}
      <SiteHeader />

      {/* Main Content Viewport */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 pb-24 lg:pb-12">
        <Outlet context={outletContext} />
      </main>

      {/* Global Slide-in Cart Drawer */}
      <CartDrawer />

      {/* Global Floating Cart Bar */}
      <CartBar />

      {/* Mobile Fixed Bottom Navigation Bar */}
      <MobileBottomNav />

      {/* Site Footer */}
      <SiteFooter visitorCount={visitorCount} />
    </div>
  );
};

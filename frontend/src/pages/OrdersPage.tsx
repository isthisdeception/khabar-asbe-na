import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Bike,
  PackageOpen,
  Flame,
  Award,
  Lock,
  CheckCircle2,
  Trash2,
  Copy,
  Check,
  ShieldCheck,
} from 'lucide-react';

import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { useToast } from '../context/ToastContext';
import { formatPrice, toBengaliNumber } from '../utils/formatters';
import {
  getLocalOrderHistory,
  getLocalStreakData,
  getAllBadgesWithStatus,
  clearAllLocalEngagement,
  type SafeLocalOrder,
  type CravingBadge,
  type LocalStreakData,
} from '../utils/streakManager';

export const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<SafeLocalOrder[]>([]);
  const [streakData, setStreakData] = useState<LocalStreakData>({
    currentStreak: 1,
    lastActiveDate: null,
    totalOrdersCount: 0,
    unlockedBadgeIds: [],
  });
  const [badges, setBadges] = useState<CravingBadge[]>([]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const { showToast } = useToast();

  const loadData = () => {
    setOrders(getLocalOrderHistory());
    setStreakData(getLocalStreakData());
    setBadges(getAllBadgesWithStatus());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleClearHistory = () => {
    if (window.confirm('আপনি কি নিশ্চিত যে আপনার স্থানীয় অর্ডার ইতিহাস ও স্ট্রিক মুছে ফেলতে চান?')) {
      clearAllLocalEngagement();
      loadData();
      showToast('অর্ডার ইতিহাস ও স্ট্রিক সফলভাবে মুছে ফেলা হয়েছে।', 'info');
    }
  };

  const handleCopyCode = (code: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code);
      setCopiedCode(code);
      showToast(`অর্ডার কোড ${code} কপি করা হয়েছে!`, 'success');
      setTimeout(() => setCopiedCode(null), 2000);
    }
  };

  const unlockedCount = badges.filter((b) => b.unlockedAt !== null).length;

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-16 animate-in fade-in duration-300">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Badge variant="secondary" size="md">
            <Flame className="w-3.5 h-3.5 text-brand-primary mr-1" />
            <span>স্থানীয় ইতিহাস ও স্ট্রিক</span>
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text tracking-tight">
            আমার কাল্পনিক অর্ডারসমূহ
          </h1>
          <p className="text-xs sm:text-sm text-main-text/70 leading-relaxed">
            শুধুমাত্র আপনার এই ব্রাউজারে সংরক্ষিত অর্ডার কোড ও সারাংশ। কোনো ব্যক্তিগত তথ্য (নাম, ফোন, ঠিকানা) স্থানীয় মেমোরিতে সংরক্ষণ করা হয় না।
          </p>
        </div>

        {(orders.length > 0 || streakData.totalOrdersCount > 0) && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleClearHistory}
            className="text-xs text-rose-600 border-rose-200 hover:bg-rose-50 self-start sm:self-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>ইতিহাস ও স্ট্রিক মুছুন</span>
          </Button>
        )}
      </div>

      {/* 2. Craving Streak & Badges Dashboard */}
      <Card className="p-6 sm:p-7 space-y-6 bg-gradient-to-br from-card-surface via-amber-50/30 to-orange-50/20 border border-border-muted shadow-warm-sm">
        {/* Streak Stats Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-muted/60">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-brand-primary text-white flex items-center justify-center text-2xl shadow-warm-xs">
              🔥
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base sm:text-lg text-main-text">
                  খাদ্যরসিক স্ট্রিক: {toBengaliNumber(streakData.currentStreak)} দিন
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                  সক্রিয়
                </span>
              </div>
              <p className="text-sm text-main-text/80 mt-0.5">
                মোট কাল্পনিক অর্ডার সম্পন্ন: <strong>{toBengaliNumber(streakData.totalOrdersCount)}টি</strong>
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs text-main-text-muted block font-semibold">আনলককৃত ব্যাজ</span>
            <span className="text-xl font-black text-brand-primary">
              {toBengaliNumber(unlockedCount)} / {toBengaliNumber(badges.length)}
            </span>
          </div>
        </div>

        {/* Badges Showcase Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-main-text-muted uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-4 h-4 text-brand-secondary" />
              <span>অর্জন ও পদকসমূহ (Badges)</span>
            </span>
            <span className="text-xs text-main-text-muted italic">
              ব্রাউজার মেমোরিতে স্বয়ংক্রিয়ভাবে সংরক্ষিত
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {badges.map((badge) => {
              const isUnlocked = badge.unlockedAt !== null;

              return (
                <div
                  key={badge.id}
                  className={`p-3.5 rounded-2xl border transition-all flex items-start gap-3 ${
                    isUnlocked
                      ? 'bg-card-surface border-brand-primary/40 shadow-xs'
                      : 'bg-page-bg/60 border-border-muted/60 opacity-60'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                      isUnlocked
                        ? 'bg-brand-primary/10 text-brand-primary ring-1 ring-brand-primary/30'
                        : 'bg-border-muted/40 text-main-text/40 grayscale'
                    }`}
                  >
                    {badge.icon}
                  </div>

                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center justify-between gap-1">
                      <h4 className="font-extrabold text-sm text-main-text truncate">
                        {badge.titleBn}
                      </h4>
                      {isUnlocked ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-main-text-muted shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-main-text-muted leading-relaxed line-clamp-2">
                      {badge.descriptionBn}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {/* 3. Orders History List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-main-text flex items-center gap-2">
            <span>পূর্ববর্তী অর্ডার রেকর্ড</span>
          </h2>
          <span className="text-xs text-main-text/60 font-semibold">
            {toBengaliNumber(orders.length)}টি সংরক্ষিত রেকর্ড
          </span>
        </div>

        {orders.length === 0 ? (
          <EmptyState
            icon={<PackageOpen className="w-10 h-10 text-brand-primary/70" />}
            title="কোনো অর্ডার পাওয়া যায়নি"
            description="আপনি এই ব্রাউজারে এখনও কোনো কাল্পনিক খাবারের অর্ডার দেননি। আমাদের সুস্বাদু মেনু ঘুরে দেখে পছন্দের খাবার বাছাই করুন!"
            actionLabel="খাবার মেনু দেখুন"
            onAction={() => (window.location.href = '/food')}
          />
        ) : (
          <div className="space-y-3.5">
            {orders.map((order) => {
              const dateStr = new Date(order.createdAt).toLocaleDateString('bn-BD', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <Card
                  key={order.orderCode}
                  hoverable
                  className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-border-muted bg-card-surface shadow-warm-xs"
                >
                  <div className="space-y-2 max-w-lg">
                    {/* Order Code & Status */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-black text-brand-primary text-base sm:text-lg">
                        {order.orderCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(order.orderCode)}
                        className="p-1 text-main-text/40 hover:text-brand-primary transition-colors focus:outline-none"
                        title="কোড কপি করুন"
                        aria-label="অর্ডার কোড কপি করুন"
                      >
                        {copiedCode === order.orderCode ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <Badge variant="neutral" size="sm">
                        {toBengaliNumber(order.itemsCount)}টি পদ
                      </Badge>
                      <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                        {order.statusDisplayBn || 'অর্ডার নিশ্চিত'}
                      </span>
                    </div>

                    {/* Non-sensitive Items Summary */}
                    {order.itemsSummary && (
                      <p className="text-sm sm:text-base text-main-text/85 font-medium leading-relaxed">
                        {order.itemsSummary}
                      </p>
                    )}

                    {/* Order Date */}
                    <div className="flex items-center gap-2 text-xs sm:text-sm text-main-text-muted">
                      <Clock className="w-3.5 h-3.5 text-main-text/40" />
                      <span>{dateStr}</span>
                    </div>
                  </div>

                  {/* Pricing & Tracker Link */}
                  <div className="flex items-center justify-between sm:justify-end gap-5 pt-3 sm:pt-0 border-t sm:border-t-0 border-border-muted/60">
                    <div className="text-left sm:text-right">
                      <span className="text-xs text-main-text-muted block font-semibold">
                        কাল্পনিক বিল
                      </span>
                      <span className="text-lg sm:text-xl font-black text-brand-primary">
                        {formatPrice(order.totalBdt)}
                      </span>
                    </div>

                    <Link to={`/track/${order.orderCode}`}>
                      <Button variant="outline" size="sm" className="gap-2 bg-card-surface border-brand-primary/40 text-brand-primary hover:bg-brand-primary/10 shadow-xs">
                        <Bike className="w-4 h-4 text-brand-primary" />
                        <span>লাইভ ট্র্যাকার</span>
                      </Button>
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Safe Privacy Indicator */}
      <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-emerald-950 text-xs flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
        <span className="leading-relaxed">
          <strong>গোপনীয়তা সুরক্ষা:</strong> এই পাতাটিতে শুধু এই ডিভাইসের ব্রাউজার ক্যাশে থাকা পাবলিক কোড ও সারাংশ প্রদর্শিত হচ্ছে। সার্ভার থেকে কোনো গ্রাহকের নাম, ফোন নম্বর কিংবা নির্দিষ্ট ভৌগোলিক অবস্থান এখানে দেখানো বা অন্য কাউকে শেয়ার করা হয় না।
        </span>
      </div>
    </div>
  );
};

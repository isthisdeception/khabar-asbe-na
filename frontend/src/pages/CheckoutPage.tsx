import React, { useState, useRef, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShoppingBag,
  ArrowLeft,
  AlertCircle,
  Loader2,
  ShieldCheck,
  User,
  MessageSquareQuote,
  CreditCard,
  CheckCircle2,
  MapPin,
  EyeOff,
  UserX,
  ChevronDown,
} from 'lucide-react';

import { api, ApiError } from '../api/client';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice, toBengaliNumber } from '../utils/formatters';
import { recordLocalOrder } from '../utils/streakManager';
import { formatOptionLabel } from '../utils/cartCalculations';
import { BANGLADESH_DIVISIONS, getDistrictsByDivision } from '../utils/districts';
import { Button } from '../components/ui/Button';
import type { CreateOrderPayload } from '../types/api';

function getAnonymousSessionId(): string {
  try {
    let sid = sessionStorage.getItem('khabar_session_id');
    if (!sid) {
      sid = `sid-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      sessionStorage.setItem('khabar_session_id', sid);
    }
    return sid;
  } catch {
    return 'anonymous-session';
  }
}

export const CheckoutPage: React.FC = () => {
  const { items, subtotalBdt, clearCart } = useCart();
  const navigate = useNavigate();
  const { showToast } = useToast();

  // User input states: Name, Anonymous toggle, District & Note
  const [displayName, setDisplayName] = useState<string>('');
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [district, setDistrict] = useState<string>('ঢাকা');
  const [donorNote, setDonorNote] = useState<string>('');

  const districtsByDivision = useMemo(() => getDistrictsByDivision(), []);

  // Anti-bot states
  const [honeypot, setHoneypot] = useState<string>('');
  const renderTimestampRef = useRef<number>(Date.now());

  // Form submitting & validation states
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (items.length === 0) {
      setServerError('আপনার কার্ট খালি। অন্তত একটি খাবার বাছাই করুন।');
      return;
    }

    setIsSubmitting(true);

    try {
      const finalCustomerName = isAnonymous
        ? 'Anonymous'
        : displayName.trim() || undefined;

      const payload: CreateOrderPayload = {
        customer_name: finalCustomerName,
        donor_note: donorNote.trim() || undefined,
        district: district.trim() || 'ঢাকা',
        area: 'কাল্পনিক ডেলিভারি এরিনা',
        anonymous_session_id: getAnonymousSessionId(),
        website: honeypot.trim() || undefined,
        client_render_time: String(renderTimestampRef.current),
        contribution_option: 'zero',
        contribution_amount: 0,
        items: items.map((item) => ({
          food_id: item.foodId,
          quantity: item.quantity,
          selected_options: (item.selectedOptions || []).map((opt) => ({
            name_bn: opt.optionName,
            group_bn: opt.groupName,
            extra_price_bdt: opt.extraPrice,
          })),
        })),
      };

      const res = await api.createOrder(payload);

      // Record in local order history for streak & badges
      const itemsSummary = items
        .map((i) => `${i.nameBn} × ${toBengaliNumber(i.quantity)}`)
        .join(', ');

      recordLocalOrder(
        {
          orderCode: res.public_order_code,
          createdAt: res.created_at || new Date().toISOString(),
          itemsSummary,
          itemsCount: res.item_count || items.reduce((s, i) => s + i.quantity, 0),
          totalBdt: res.display_total_bdt || subtotalBdt,
          statusDisplayBn: res.status_display_bn || 'অর্ডার গৃহীত হয়েছে',
        },
        items.map((i) => ({ nameBn: i.nameBn, slug: i.slug }))
      );

      // Store display pseudonym for share card personalization
      const storedName = isAnonymous
        ? 'নাম প্রকাশে অনিচ্ছুক'
        : displayName.trim() || res.pseudonym || 'কাচ্চি প্রেমিক';

      try {
        sessionStorage.setItem('last_customer_name', storedName);
        sessionStorage.setItem('last_customer_district', district.trim() || 'ঢাকা');
      } catch {}

      // Clear cart
      clearCart();

      // Show toast
      showToast(
        res.is_donation_eligible
          ? 'আপনার ফান অর্ডারের জন্য তহবিলে ৫ পয়সা যোগ হয়েছে!'
          : 'অর্ডার সফল হয়েছে! (খাবার যথারীতি আসবে না 😜)',
        'success',
        'অর্ডার গৃহীত হয়েছে!'
      );

      // Navigate to tracking page
      navigate(`/track/${res.public_order_code}`, {
        state: {
          justOrdered: true,
          customerName: storedName,
          district: district.trim() || 'ঢাকা',
          isDonationEligible: res.is_donation_eligible,
          donationAmount: res.donation_amount_bdt,
          donationMessage: res.donation_message_bn,
        },
      });
    } catch (err) {
      if (err instanceof ApiError && err.data && typeof err.data === 'object') {
        setServerError(err.message);
      } else {
        setServerError(
          err instanceof Error
            ? err.message
            : 'অর্ডার জমা দিতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Empty cart view
  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full text-center space-y-4 p-8 rounded-2xl bg-card-surface border border-border-muted shadow-warm-sm">
          <div className="w-16 h-16 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center mx-auto">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold text-main-text">আপনার ট্রলি খালি!</h2>
          <p className="text-xs sm:text-sm text-main-text-muted leading-relaxed">
            কোনো খাবার যোগ না করে চেকআউট করা সম্ভব নয়। মেনু থেকে আপনার পছন্দের কাল্পনিক খাবার যোগ করুন।
          </p>
          <div className="pt-2">
            <Link to="/menu">
              <Button variant="primary" size="md">
                মেনু ব্রাউজ করুন
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8">
      {/* Top Breadcrumb & Page Heading */}
      <div className="space-y-3">
        <Link
          to="/menu"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-main-text-muted hover:text-brand-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>মেনুতে ফিরে যান</span>
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border-muted pb-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-main-text tracking-tight">
              চেকআউট — খাবার আসবে না!
            </h1>
            <p className="text-xs sm:text-sm text-main-text-muted mt-1">
              ১০০% ফ্রি ও ফান ফুড সিমুলেটর • আপনার কোনো আসল টাকা লাগবে না
            </p>
          </div>

          <span className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            বিনামূল্যে সিমুলেশন
          </span>
        </div>
      </div>

      {/* Global Error Banner */}
      {serverError && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-sm flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <span className="font-semibold">{serverError}</span>
        </div>
      )}

      {/* Responsive Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Column: 0 Taka Selection, Imaginary Card & Form (col-span-7) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Simple 1-Click Order Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Hidden honeypot field for bot trap */}
            <div className="hidden" aria-hidden="true">
              <input
                type="text"
                name="website"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            {/* SECTION 1: 0 Taka Payment Method Selection */}
            <div className="rounded-2xl bg-card-surface border border-border-muted p-5 sm:p-6 shadow-warm-sm space-y-4">
              <div className="flex items-center justify-between border-b border-border-muted/60 pb-3">
                <h3 className="text-base font-bold text-main-text flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-brand-primary" />
                  পেমেন্ট পদ্ধতি নির্বাচন করুন
                </h3>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300">
                  ১০০% ফ্রি
                </span>
              </div>

              {/* 0 Taka Mock Payment Option (Selected) */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-brand-primary/5 to-amber-500/5 border-2 border-brand-primary/60 shadow-xs flex items-center justify-between transition-all">
                <div className="flex items-center gap-3.5">
                  <div className="w-6 h-6 rounded-full border-2 border-brand-primary flex items-center justify-center bg-brand-primary text-white shadow-2xs">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-black text-main-text">
                      কাল্পনিক ক্রেডিট কার্ড (৳০ পে)
                    </div>
                    <div className="text-xs text-main-text-muted">
                      কোনো আসল টাকা বা ব্যাংক কার্ড লাগবে না
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-lg font-black text-emerald-600 font-mono">
                    ৳০
                  </span>
                  <span className="block text-[10px] font-semibold text-main-text-muted">
                    বিনামূল্যে
                  </span>
                </div>
              </div>

              {/* Imaginary Card Widget in Bengali (Pay with •••• 4242) */}
              <div className="rounded-2xl bg-page-bg border border-border-muted p-4 sm:p-4.5 shadow-2xs transition-all hover:border-brand-primary/40">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* Blue Mini Card Graphic */}
                    <div className="w-9 h-6.5 sm:w-10 sm:h-7 rounded-md bg-gradient-to-r from-sky-400 to-blue-500 shadow-2xs border border-blue-300 flex flex-col justify-between p-1 shrink-0">
                      <div className="w-full h-1.5 bg-blue-900/60 rounded-xs" />
                      <div className="flex justify-between items-center px-0.5">
                        <div className="w-2 h-1 bg-amber-300 rounded-2xs" />
                        <div className="text-[6px] font-mono font-black text-white leading-none">VISA</div>
                      </div>
                    </div>

                    {/* Card Title & Security Subtext in Bengali */}
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-sm sm:text-base font-extrabold text-main-text tracking-tight">
                        •••• ৪২৪২ দিয়ে পে করুন
                      </div>
                      <div className="text-xs text-main-text-muted flex items-center gap-1.5">
                        <span>🔒</span>
                        <span>কাল্পনিক কার্ড · কোনো চার্জ কাটা হবে না</span>
                      </div>
                    </div>
                  </div>

                  {/* Change Action Button in Bengali */}
                  <button
                    type="button"
                    onClick={() =>
                      showToast(
                        'আরে ভাই, সবই তো কাল্পনিক ও সম্পূর্ণ ফ্রি! অন্য কার্ড লাগবে না 😜',
                        'info'
                      )
                    }
                    className="text-xs sm:text-sm font-bold text-brand-primary hover:text-brand-primary-hover hover:underline shrink-0 px-2 py-1 transition-colors"
                  >
                    পরিবর্তন
                  </button>
                </div>
              </div>
            </div>

            {/* SECTION 3: Name, District & Note with Anonymous Button */}
            <div className="rounded-2xl bg-card-surface border border-border-muted p-5 sm:p-6 shadow-warm-sm space-y-4">
              <div className="border-b border-border-muted/60 pb-3">
                <h3 className="text-base font-bold text-main-text flex items-center gap-2">
                  <User className="w-4 h-4 text-brand-primary" />
                  অর্ডারকারী তথ্য (সম্পূর্ণ ঐচ্ছিক)
                </h3>
                <p className="text-xs text-main-text-muted mt-0.5">
                  আপনার নাম, জেলা ও মনের কথা নোট দিন অথবা এক ক্লিকে বেনামী (Anonymous) থাকুন!
                </p>
              </div>

              {/* 1. Name Input & Anonymous Button */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="customerName" className="block text-xs font-bold text-main-text flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-brand-primary" />
                    <span>আপনার নাম বা ছদ্মনাম</span>
                    <span className="text-main-text-muted font-normal">(ঐচ্ছিক)</span>
                  </label>

                  {/* Anonymous Toggle Button */}
                  <button
                    type="button"
                    id="toggle-anonymous-btn"
                    onClick={() => {
                      const next = !isAnonymous;
                      setIsAnonymous(next);
                      if (next) setDisplayName('');
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer select-none active:scale-95 ${
                      isAnonymous
                        ? 'bg-brand-primary text-white border-brand-primary shadow-xs hover:bg-brand-primary-hover'
                        : 'bg-page-bg border-border-muted text-main-text hover:border-brand-primary/60 hover:text-brand-primary'
                    }`}
                    title={isAnonymous ? 'বেনামী মোড বন্ধ করে নাম লিখুন' : 'বেনামী হিসেবে থাকতে ক্লিক করুন'}
                  >
                    {isAnonymous ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>✓ বেনামী মোড সক্রিয় (Anonymous)</span>
                      </>
                    ) : (
                      <>
                        <UserX className="w-3.5 h-3.5 text-main-text-muted" />
                        <span>বেনামী থাকুন (Anonymous)</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="relative">
                  <input
                    id="customerName"
                    type="text"
                    maxLength={30}
                    disabled={isAnonymous}
                    value={isAnonymous ? '' : displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={
                      isAnonymous
                        ? '🕶️ বেনামী (Anonymous) মোড সক্রিয় — আপনার আসল নাম প্রকাশ পাবে না'
                        : 'যেমন: তানভীর আহমেদ বা বিরিয়ানি প্রেমিক'
                    }
                    className={`w-full h-11 px-4 rounded-xl border text-sm font-semibold transition-all ${
                      isAnonymous
                        ? 'bg-border-muted/20 border-border-muted text-main-text-muted/80 cursor-not-allowed select-none'
                        : 'bg-page-bg border-border-muted text-main-text focus:outline-none focus:ring-2 focus:ring-brand-primary placeholder:font-normal placeholder:text-main-text-muted/70'
                    }`}
                  />
                  {isAnonymous && (
                    <button
                      type="button"
                      onClick={() => setIsAnonymous(false)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-brand-primary hover:underline px-2 py-0.5 rounded cursor-pointer"
                    >
                      নাম লিখুন
                    </button>
                  )}
                </div>

                {isAnonymous ? (
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                    <span>✓</span> নাম গোপন থাকবে এবং একটি মজার কাল্পনিক ছদ্মনাম নির্ধারণ হবে।
                  </p>
                ) : (
                  <p className="text-[11px] text-main-text-muted">
                    নাম খালি রাখলেও স্বয়ংক্রিয়ভাবে একটি মজাদার কাল্পনিক ছদ্মনাম যুক্ত হবে।
                  </p>
                )}
              </div>

              {/* 2. District Selection (জেলা) */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between">
                  <label htmlFor="customerDistrict" className="block text-xs font-bold text-main-text flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-brand-primary" />
                    <span>জেলা</span>
                    <span className="text-main-text-muted font-normal">(ঐচ্ছিক)</span>
                  </label>
                  <span className="text-[11px] text-main-text-muted font-medium">৬৪ জেলা উপলব্ধ</span>
                </div>

                <div className="relative">
                  <select
                    id="customerDistrict"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full h-11 px-4 pr-10 rounded-xl bg-page-bg border border-border-muted text-sm font-semibold text-main-text focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all cursor-pointer appearance-none"
                  >
                    <option value="ঢাকা">ঢাকা (ডিফল্ট)</option>
                    {BANGLADESH_DIVISIONS.map((division) => (
                      <optgroup key={division} label={`── ${division} বিভাগ ──`}>
                        {districtsByDivision[division]
                          ?.filter((d) => d.nameBn !== 'ঢাকা')
                          .map((d) => (
                            <option key={d.nameBn} value={d.nameBn}>
                              {d.nameBn} ({d.nameEn})
                            </option>
                          ))}
                      </optgroup>
                    ))}
                  </select>
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-main-text-muted">
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-[11px] text-main-text-muted">
                  কাল্পনিক ডেলিভারি এই জেলায় পাঠানো হবে (খাবার যদিও কখনো আসবে না 😜)।
                </p>
              </div>

              {/* 3. Note / Message Input (নোট) */}
              <div className="space-y-1.5 pt-1">
                <label
                  htmlFor="customerNote"
                  className="block text-xs font-bold text-main-text flex items-center gap-1.5"
                >
                  <MessageSquareQuote className="w-3.5 h-3.5 text-brand-primary" />
                  <span>নোট / মনের কথা</span>
                  <span className="text-main-text-muted font-normal">(ঐচ্ছিক)</span>
                </label>
                <input
                  id="customerNote"
                  type="text"
                  maxLength={120}
                  value={donorNote}
                  onChange={(e) => setDonorNote(e.target.value)}
                  placeholder="যেমন: তাড়াতাড়ি খাওয়ান ভাই, পেটে ইঁদুর নাচতেছে!"
                  className="w-full h-11 px-4 rounded-xl bg-page-bg border border-border-muted text-sm font-semibold text-main-text focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all placeholder:font-normal placeholder:text-main-text-muted/70"
                />
                <p className="text-[11px] text-main-text-muted">
                  আপনার মজার নোটটি লিডারবোর্ডের সাম্প্রতিক অর্ডারের লাইভ ফিডে দেখাবে।
                </p>
              </div>
            </div>

            {/* Submit Action Button */}
            <div className="space-y-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={isSubmitting}
                className="w-full justify-center py-4 text-base font-black rounded-xl shadow-warm-md hover:scale-[1.01] transition-transform"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>কাল্পনিক অর্ডার প্রসেস হচ্ছে…</span>
                  </>
                ) : (
                  <span>কাল্পনিক অর্ডার নিশ্চিত করুন (খাবার আসবে না!) 🚀</span>
                )}
              </Button>

              <div className="flex items-center justify-center gap-4 text-xs text-main-text-muted">
                <span>🔒 কোনো আসল টাকা কাটা হবে না</span>
                <span>•</span>
                <span>✨ ১০০% কাল্পনিক ফুড সিমুলেটর</span>
              </div>
            </div>
          </form>
        </div>

        {/* Right Column: Order Summary (col-span-5) */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="rounded-2xl bg-card-surface border border-border-muted p-5 sm:p-6 shadow-warm-sm space-y-5">
            <div className="flex items-center justify-between border-b border-border-muted/60 pb-3">
              <h3 className="font-bold text-base sm:text-lg text-main-text">অর্ডারের সারাংশ</h3>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-page-bg border border-border-muted text-main-text-muted">
                {toBengaliNumber(items.length)}টি আইটেম
              </span>
            </div>

            {/* Items List */}
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={`${item.foodId}-${JSON.stringify(item.selectedOptions)}`}
                  className="flex items-start justify-between text-xs sm:text-sm gap-2 py-1.5 border-b border-border-muted/30 last:border-none"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-main-text truncate">{item.nameBn}</div>
                    {item.selectedOptions && item.selectedOptions.length > 0 && (
                      <div className="text-xs text-main-text-muted truncate">
                        {item.selectedOptions.map(formatOptionLabel).join(', ')}
                      </div>
                    )}
                    <div className="text-xs text-main-text-muted">
                      পরিমাণ: {toBengaliNumber(item.quantity)}
                    </div>
                  </div>
                  <div className="font-bold text-main-text shrink-0">
                    {formatPrice(item.priceBdt * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            {/* Calculations Breakdown */}
            <div className="space-y-2.5 pt-3 border-t border-border-muted/60 text-xs sm:text-sm">
              <div className="flex justify-between items-center text-main-text-muted">
                <span>কাল্পনিক খাবারের দাম</span>
                <span className="font-semibold text-main-text">{formatPrice(subtotalBdt)}</span>
              </div>

              <div className="flex justify-between items-center text-main-text-muted">
                <span>ডেলিভারি ফি (কাল্পনিক)</span>
                <span className="font-semibold text-emerald-700">বিনামূল্যে (৳০)</span>
              </div>

              <div className="pt-3 flex justify-between items-baseline border-t border-border-muted">
                <div>
                  <span className="font-bold text-main-text text-base block">আপনার প্রদেয় মোট</span>
                  <span className="text-[11px] text-emerald-700 font-semibold">১০০% ফ্রি সিমুলেটর</span>
                </div>
                <span className="text-2xl font-black text-emerald-700">
                  ৳০
                </span>
              </div>
            </div>

            {/* Explanatory Clean Fun Note */}
            <div className="p-3.5 rounded-xl bg-page-bg border border-border-muted/60 text-xs text-main-text-muted leading-relaxed text-center">
              স্মরণ রাখবেন: এটি একটি প্যারোডি ফুড সিমুলেটর। খাবারের মূল্য সম্পূর্ণ কাল্পনিক এবং আপনার পকেট থেকে কোনো টাকা কাটা হবে না। খাবার কখনো আসবে না—শুধুই বিশুদ্ধ বিনোদন! 🍔😜
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

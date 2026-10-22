import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShoppingBag,
  ArrowLeft,
  Copy,
  Check,
  AlertCircle,
  Loader2,
} from 'lucide-react';

import { api, ApiError } from '../api/client';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice, toBengaliNumber } from '../utils/formatters';
import { recordLocalOrder } from '../utils/streakManager';
import { formatOptionLabel } from '../utils/cartCalculations';
import { Button } from '../components/ui/Button';
import type { PaymentMethod } from '../types/api';

const QUICK_AMOUNTS = [10, 20, 50, 100, 500];
const MAX_AMOUNT = 100000;
const RECIPIENT_NUMBER_FALLBACK = '01783532285';

const DEFAULT_METHODS: PaymentMethod[] = [
  {
    code: 'bkash',
    name_bn: 'বিকাশ (bKash)',
    recipient_number: RECIPIENT_NUMBER_FALLBACK,
    instructions_bn: '১. bKash অ্যাপ খুলুন।\n২. Send Money নির্বাচন করুন।\n৩. উপরের নম্বরে নির্বাচিত অবদানের পরিমাণ পাঠান।\n৪. সফল লেনদেনের পর Transaction ID সংগ্রহ করুন।',
    is_active: true,
    sort_order: 1,
  },
  {
    code: 'nagad',
    name_bn: 'নগদ (Nagad)',
    recipient_number: RECIPIENT_NUMBER_FALLBACK,
    instructions_bn: '১. Nagad অ্যাপ খুলুন।\n২. Send Money নির্বাচন করুন।\n৩. উপরের নম্বরে নির্বাচিত অবদানের পরিমাণ পাঠান।\n৪. সফল লেনদেনের পর Transaction ID সংগ্রহ করুন।',
    is_active: true,
    sort_order: 2,
  },
  {
    code: 'rocket',
    name_bn: 'রকেট (Rocket)',
    recipient_number: RECIPIENT_NUMBER_FALLBACK,
    instructions_bn: '১. Rocket অ্যাপ খুলুন।\n২. Send Money নির্বাচন করুন।\n৩. উপরের নম্বরে নির্বাচিত অবদানের পরিমাণ পাঠান।\n৪. সফল লেনদেনের পর Transaction ID সংগ্রহ করুন।',
    is_active: true,
    sort_order: 3,
  },
];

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

  // Contribution option states: 'zero' (default), 'one', 'custom'
  const [contributionOption, setContributionOption] = useState<'zero' | 'one' | 'custom'>('zero');
  const [customAmount, setCustomAmount] = useState<number>(50);

  // Payment states (conditional for ৳১ and custom amount)
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(DEFAULT_METHODS);
  const [selectedMethodCode, setSelectedMethodCode] = useState<string>('');
  const [transactionId, setTransactionId] = useState<string>('');
  const [displayName, setDisplayName] = useState<string>('');
  const [donorNote, setDonorNote] = useState<string>('');
  const [hasCopiedNumber, setHasCopiedNumber] = useState<boolean>(false);

  // Form submitting & validation states
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  // Load configured payment methods on mount
  useEffect(() => {
    let isMounted = true;
    api
      .getPaymentMethods()
      .then((methods) => {
        if (isMounted && methods && methods.length > 0) {
          setPaymentMethods(methods);
        }
      })
      .catch(() => {
        // Fallback to DEFAULT_METHODS if API call fails
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const activeMethod = paymentMethods.find((m) => m.code === selectedMethodCode);
  const recipientNumber = activeMethod?.recipient_number || RECIPIENT_NUMBER_FALLBACK;

  const currentContributionBdt =
    contributionOption === 'zero' ? 0 : contributionOption === 'one' ? 1 : customAmount;

  const handleCopyNumber = (num: string) => {
    if (!num) return;
    navigator.clipboard.writeText(num);
    setHasCopiedNumber(true);
    showToast('প্রাপকের নম্বর কপি করা হয়েছে!', 'success');
    setTimeout(() => setHasCopiedNumber(false), 2500);
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (contributionOption === 'custom') {
      if (!customAmount || customAmount < 1) {
        errs.customAmount = 'অবদানের পরিমাণ অন্তত ১ টাকা হতে হবে।';
      } else if (customAmount > MAX_AMOUNT) {
        errs.customAmount = `একবারে সর্বোচ্চ ${formatPrice(MAX_AMOUNT)} অবদান রাখা সম্ভব।`;
      }
    }

    if (contributionOption !== 'zero') {
      if (!selectedMethodCode) {
        errs.paymentMethod = 'অনুগ্রহ করে একটি পেমেন্ট মাধ্যম (bKash, Nagad বা Rocket) নির্বাচন করুন।';
      }

      const cleanTx = transactionId.trim();
      if (!cleanTx) {
        errs.transactionId = 'Send Money করার পর পাওয়া Transaction ID লিখুন।';
      } else if (cleanTx.length < 4) {
        errs.transactionId = 'সঠিক Transaction ID লিখুন (কমপক্ষে ৪ অক্ষর)।';
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (items.length === 0) {
      setServerError('আপনার কার্ট খালি। অন্তত একটি খাবার বাছাই করুন।');
      return;
    }

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const finalAmount =
        contributionOption === 'zero' ? 0 : contributionOption === 'one' ? 1 : customAmount;

      const isAnon = !displayName.trim() || displayName.trim().toLowerCase() === 'anonymous';

      const payload = {
        anonymous_session_id: getAnonymousSessionId(),
        contribution_option: contributionOption,
        contribution_amount: finalAmount,
        payment_method_code: contributionOption !== 'zero' ? selectedMethodCode : undefined,
        transaction_id: contributionOption !== 'zero' ? transactionId.trim().toUpperCase() : undefined,
        donor_note: contributionOption !== 'zero' && donorNote.trim() ? donorNote.trim() : undefined,
        is_anonymous: isAnon,
        public_name: !isAnon && displayName.trim() ? displayName.trim() : undefined,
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

      // Record in local order history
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

      // Store pseudonym for poster personalization
      const finalDisplayName = displayName.trim() || res.pseudonym || 'খাদক';
      try {
        sessionStorage.setItem('last_customer_name', finalDisplayName);
      } catch {}

      // Clear cart
      clearCart();

      // Show success toast
      if (contributionOption !== 'zero') {
        showToast(
          'আপনার লেনদেনের তথ্য জমা হয়েছে। যাচাই সম্পন্ন হলে অবদান লিডারবোর্ডে যোগ হবে।',
          'success',
          'অর্ডার কনফার্ম হয়েছে!'
        );
      } else {
        showToast(`অর্ডার কোড: ${res.public_order_code}`, 'success', 'অর্ডার সফল হয়েছে!');
      }

      // Navigate to tracking page
      navigate(`/track/${res.public_order_code}`, {
        state: {
          justOrdered: true,
          contribution: res.contribution,
          customerName: finalDisplayName,
        },
      });
    } catch (err) {
      if (err instanceof ApiError && err.data && typeof err.data === 'object') {
        const details = (err.data as Record<string, unknown>).details;
        if (details && typeof details === 'object') {
          const mapped: Record<string, string> = {};
          if ('transaction_id' in details) {
            mapped.transactionId = Array.isArray(details.transaction_id)
              ? details.transaction_id[0]
              : String(details.transaction_id);
          }
          if ('contribution_amount' in details) {
            mapped.customAmount = Array.isArray(details.contribution_amount)
              ? details.contribution_amount[0]
              : String(details.contribution_amount);
          }
          if ('payment_method_code' in details) {
            mapped.paymentMethod = Array.isArray(details.payment_method_code)
              ? details.payment_method_code[0]
              : String(details.payment_method_code);
          }
          setErrors(mapped);
        }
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

  const getMethodBrand = (code: string) => {
    if (code === 'bkash') return 'bKash';
    if (code === 'nagad') return 'Nagad';
    if (code === 'rocket') return 'Rocket';
    return activeMethod?.name_bn || 'পেমেন্ট';
  };

  // Empty cart view
  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full text-center space-y-4 p-8 rounded-2xl bg-card-surface border border-border-muted shadow-warm-sm">
          <div className="w-16 h-16 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center mx-auto">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-main-text">আপনার কার্ট খালি!</h2>
          <p className="text-sm text-main-text-muted">
            কাল্পনিক অর্ডার তৈরি করতে মেনু থেকে আপনার পছন্দের খাবার বেছে নিন।
          </p>
          <div className="pt-2">
            <Link to="/menu">
              <Button variant="primary" size="lg" className="w-full justify-center">
                মেনু দেখুন
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Header & Back Link */}
      <div className="mb-8 space-y-2">
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 text-sm font-semibold text-main-text-muted hover:text-brand-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>মেনুতে ফিরে যান</span>
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-border-muted pb-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-main-text tracking-tight">
              চেকআউট
            </h1>
            <p className="text-sm text-main-text-muted mt-1">
              কোনো ব্যক্তিগত তথ্য ছাড়াই তাৎক্ষণিক কাল্পনিক অর্ডার সম্পন্ন করুন
            </p>
          </div>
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
        {/* Left Column: ~60% on desktop (col-span-7) */}
        <div className="lg:col-span-7 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 1. Order & Contribution Selector */}
            <div className="rounded-2xl bg-card-surface border border-border-muted p-5 sm:p-6 shadow-warm-sm space-y-4">
              <div className="border-b border-border-muted/60 pb-3">
                <h2 className="text-lg font-bold text-main-text">
                  অর্ডার ও অবদানের ধরন
                </h2>
                <p className="text-xs sm:text-sm text-main-text-muted mt-0.5">
                  খাবার কাল্পনিক হলেও মানুষের জন্য আপনার অবদান হতে পারে বাস্তব
                </p>
              </div>

              {/* Three Clean Selectable Options */}
              <div className="space-y-3">
                {/* Option A: ৳০ (Default) */}
                <button
                  type="button"
                  onClick={() => {
                    setContributionOption('zero');
                    setErrors({});
                  }}
                  className={`w-full flex items-start justify-between p-4 rounded-xl border text-left transition-all ${
                    contributionOption === 'zero'
                      ? 'border-brand-primary bg-brand-primary/5 ring-1 ring-brand-primary'
                      : 'border-border-muted bg-card-surface hover:border-brand-primary/40'
                  }`}
                >
                  <div className="space-y-1 pr-3">
                    <div className="font-bold text-base sm:text-lg text-main-text">
                      ৳০ দিয়ে অর্ডার করুন
                    </div>
                    <p className="text-xs sm:text-sm text-main-text-muted leading-relaxed">
                      “শুধুই মজার জন্য। কোনো টাকা লাগবে না!”
                    </p>
                  </div>
                  <div className="mt-0.5 shrink-0">
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        contributionOption === 'zero'
                          ? 'border-brand-primary bg-brand-primary text-white'
                          : 'border-border-muted bg-card-surface'
                      }`}
                    >
                      {contributionOption === 'zero' && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                  </div>
                </button>

                {/* Option B: ৳১ */}
                <button
                  type="button"
                  onClick={() => {
                    setContributionOption('one');
                    setErrors({});
                  }}
                  className={`w-full flex items-start justify-between p-4 rounded-xl border text-left transition-all ${
                    contributionOption === 'one'
                      ? 'border-brand-primary bg-brand-primary/5 ring-1 ring-brand-primary'
                      : 'border-border-muted bg-card-surface hover:border-brand-primary/40'
                  }`}
                >
                  <div className="space-y-1 pr-3">
                    <div className="font-bold text-base sm:text-lg text-main-text">
                      ৳১ দিয়ে খাবার দানে অংশ নিন
                    </div>
                    <p className="text-xs sm:text-sm text-main-text-muted leading-relaxed">
                      “আপনার অবদান মানুষের খাবারের জন্য দান করা হবে।”
                    </p>
                  </div>
                  <div className="mt-0.5 shrink-0">
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        contributionOption === 'one'
                          ? 'border-brand-primary bg-brand-primary text-white'
                          : 'border-border-muted bg-card-surface'
                      }`}
                    >
                      {contributionOption === 'one' && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                  </div>
                </button>

                {/* Option C: Custom Amount */}
                <button
                  type="button"
                  onClick={() => {
                    setContributionOption('custom');
                    setErrors({});
                  }}
                  className={`w-full flex items-start justify-between p-4 rounded-xl border text-left transition-all ${
                    contributionOption === 'custom'
                      ? 'border-brand-primary bg-brand-primary/5 ring-1 ring-brand-primary'
                      : 'border-border-muted bg-card-surface hover:border-brand-primary/40'
                  }`}
                >
                  <div className="space-y-1 pr-3">
                    <div className="font-bold text-base sm:text-lg text-main-text">
                      নিজের পরিমাণ বেছে নিন
                    </div>
                    <p className="text-xs sm:text-sm text-main-text-muted leading-relaxed">
                      “আপনি যতটুকু অবদান রাখতে চান।”
                    </p>
                  </div>
                  <div className="mt-0.5 shrink-0">
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        contributionOption === 'custom'
                          ? 'border-brand-primary bg-brand-primary text-white'
                          : 'border-border-muted bg-card-surface'
                      }`}
                    >
                      {contributionOption === 'custom' && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                  </div>
                </button>
              </div>

              {/* Custom Amount Sub-section */}
              {contributionOption === 'custom' && (
                <div className="pt-4 border-t border-border-muted/60 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-main-text-muted">
                    <span>পরিমাণ নির্বাচন করুন (টাকা)</span>
                    <span className="text-brand-primary font-mono">সর্বোচ্চ ১,০০,০০০ ৳</span>
                  </div>

                  {/* Quick Select Chips */}
                  <div className="flex flex-wrap gap-2">
                    {QUICK_AMOUNTS.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          setCustomAmount(amt);
                          if (errors.customAmount) {
                            setErrors((prev) => ({ ...prev, customAmount: '' }));
                          }
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                          customAmount === amt
                            ? 'bg-brand-primary text-white shadow-2xs'
                            : 'bg-page-bg border border-border-muted text-main-text hover:border-brand-primary/40'
                        }`}
                      >
                        ৳{toBengaliNumber(amt)}
                      </button>
                    ))}
                  </div>

                  {/* Custom Number Input */}
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-main-text-muted font-bold text-sm">
                      ৳
                    </div>
                    <input
                      type="number"
                      min={1}
                      max={MAX_AMOUNT}
                      value={customAmount || ''}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        setCustomAmount(isNaN(val) ? 0 : val);
                        if (errors.customAmount) {
                          setErrors((prev) => ({ ...prev, customAmount: '' }));
                        }
                      }}
                      placeholder="পরিমাণ লিখুন"
                      className={`w-full h-11 pl-8 pr-4 rounded-xl bg-card-surface border text-sm font-bold text-main-text focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all ${
                        errors.customAmount ? 'border-red-400 bg-red-50/20' : 'border-border-muted'
                      }`}
                    />
                  </div>
                  {errors.customAmount && (
                    <p className="text-xs text-red-600 font-semibold">{errors.customAmount}</p>
                  )}
                </div>
              )}
            </div>

            {/* Clear Donation Promise Notice (Shown when contributing) */}
            {contributionOption !== 'zero' && (
              <div className="p-4 rounded-2xl bg-brand-primary/5 border border-brand-primary/15 text-main-text space-y-1">
                <div className="flex items-start gap-2.5">
                  <span className="text-base shrink-0 mt-0.5" role="img" aria-label="heart">❤️</span>
                  <div className="space-y-1">
                    <p className="text-xs sm:text-sm font-bold text-main-text leading-snug">
                      আপনাদের অবদানের পুরো অর্থ মানুষের খাবারের জন্য দান করা হবে। আমরা এই অর্থ থেকে নিজেদের জন্য কোনো টাকা রাখব না।
                    </p>
                    <p className="text-xs text-main-text-muted leading-relaxed">
                      কত টাকা সংগৃহীত হয়েছে এবং কত টাকা বাস্তবে দান করা হয়েছে, তার হিসাব স্বচ্ছভাবে প্রকাশ করা হবে।
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Zero-Taka Action Button & Name Input (Shown ONLY when ৳০ is selected) */}
            {contributionOption === 'zero' && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-card-surface border border-border-muted p-4 shadow-xs space-y-2 text-left">
                  <label htmlFor="zeroDisplayName" className="block text-xs font-bold text-main-text">
                    পোস্টারে আপনার কোন নাম দেখাবে? <span className="text-main-text-muted font-normal">(ঐচ্ছিক)</span>
                  </label>
                  <input
                    id="zeroDisplayName"
                    type="text"
                    maxLength={30}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="যেমন: তানভীর আহমেদ বা ফুচকাখোর রিয়াদ"
                    className="w-full h-11 px-4 rounded-xl bg-page-bg border border-border-muted text-sm font-semibold text-main-text focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all placeholder:font-normal placeholder:text-main-text-muted/70"
                  />
                  <p className="text-[11px] text-main-text-muted leading-relaxed">
                    পোস্টারে নিজের নাম দেখতে চাইলে লিখুন। খালি রাখলে মজাদার কাল্পনিক নাম (যেমন: বিরিয়ানি সম্রাট) বসবে।
                  </p>
                </div>

                <div className="space-y-2">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={isSubmitting}
                    className="w-full justify-center py-3.5 text-base font-extrabold rounded-xl shadow-warm-sm"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>অর্ডার প্রসেস হচ্ছে…</span>
                      </>
                    ) : (
                      <span>কাল্পনিক অর্ডার নিশ্চিত করুন →</span>
                    )}
                  </Button>

                  <p className="text-xs text-center text-main-text-muted leading-relaxed">
                    শুধুই মজার জন্য। কোনো টাকা লাগবে না!
                  </p>
                </div>
              </div>
            )}

            {/* Conditional Payment Section (Shown ONLY for ৳১ or Custom Contribution) */}
            {contributionOption !== 'zero' && (
              <div className="rounded-2xl bg-card-surface border border-border-muted p-5 sm:p-6 shadow-warm-sm space-y-5">
                {/* Section Heading with selected amount */}
                <div className="flex items-center justify-between border-b border-border-muted/60 pb-3">
                  <h2 className="text-base sm:text-lg font-bold text-main-text">
                    আপনার অবদান পাঠান
                  </h2>
                  <span className="font-extrabold text-base sm:text-lg text-brand-primary">
                    {formatPrice(currentContributionBdt)}
                  </span>
                </div>

                {/* Step 1: Choose payment method */}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-main-text-muted block">
                    ১. পেমেন্ট মাধ্যম বেছে নিন <span className="text-brand-primary">*</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {paymentMethods
                      .filter((m) => m.is_active)
                      .map((m) => {
                        const isSelected = selectedMethodCode === m.code;
                        const label =
                          m.code === 'bkash'
                            ? 'bKash'
                            : m.code === 'nagad'
                            ? 'Nagad'
                            : m.code === 'rocket'
                            ? 'Rocket'
                            : m.name_bn;

                        return (
                          <button
                            key={m.code}
                            type="button"
                            onClick={() => {
                              setSelectedMethodCode(m.code);
                              if (errors.paymentMethod) {
                                setErrors((prev) => ({ ...prev, paymentMethod: '' }));
                              }
                            }}
                            className={`flex items-center justify-center py-3 px-2 sm:px-3 rounded-xl border text-center transition-all ${
                              isSelected
                                ? 'border-brand-primary bg-brand-primary/10 text-brand-primary font-bold shadow-xs ring-1 ring-brand-primary'
                                : 'border-border-muted bg-card-surface text-main-text hover:border-brand-primary/40 font-medium'
                            }`}
                          >
                            <span className="text-sm sm:text-base font-bold">{label}</span>
                          </button>
                        );
                      })}
                  </div>
                  {errors.paymentMethod && (
                    <p className="text-xs text-red-600 font-semibold">{errors.paymentMethod}</p>
                  )}
                </div>

                {/* Prompt when no method selected yet */}
                {!selectedMethodCode && (
                  <div className="p-4 rounded-xl bg-page-bg border border-dashed border-border-muted text-center text-xs sm:text-sm text-main-text-muted leading-relaxed">
                    Send Money করতে উপরের তালিকা থেকে <strong>bKash</strong>, <strong>Nagad</strong> অথবা <strong>Rocket</strong> নির্বাচন করুন।
                  </div>
                )}

                {/* When method IS selected: Step 2 & Step 3 */}
                {selectedMethodCode && (
                  <div className="space-y-5 pt-1">
                    {/* Step 2: Send Money Details in One Compact Area */}
                    <div className="rounded-xl bg-page-bg/80 border border-border-muted p-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div>
                          <span className="text-xs font-bold text-main-text-muted block">
                            Send Money করুন ({getMethodBrand(selectedMethodCode)}):
                          </span>
                          <span className="font-mono font-black text-xl sm:text-2xl text-main-text tracking-wider select-all mt-0.5 inline-block">
                            {recipientNumber}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyNumber(recipientNumber)}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-border-muted bg-card-surface hover:border-brand-primary/40 text-xs font-bold text-main-text transition-all self-start sm:self-auto shrink-0 shadow-2xs"
                        >
                          {hasCopiedNumber ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-700">কপি হয়েছে!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-main-text-muted" />
                              <span>নম্বর কপি করুন</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-border-muted/60 text-xs sm:text-sm">
                        <span className="text-main-text-muted font-medium">প্রদেয় অবদানের পরিমাণ:</span>
                        <span className="font-black text-brand-primary text-base">
                          পাঠাতে হবে: ৳{toBengaliNumber(currentContributionBdt)}
                        </span>
                      </div>

                      {/* 3 Short Instructions */}
                      <div className="pt-2 border-t border-border-muted/50 text-xs text-main-text-muted leading-relaxed">
                        <ol className="list-decimal list-inside space-y-1">
                          <li>উপরের নম্বরে নির্বাচিত পরিমাণ Send Money করুন।</li>
                          <li>সফল লেনদেনের পর Transaction ID সংগ্রহ করুন।</li>
                          <li>নিচের ঘরে Transaction ID লিখে অর্ডার নিশ্চিত করুন।</li>
                        </ol>
                      </div>
                    </div>

                    {/* Step 3: Submit Transaction Details */}
                    <div className="space-y-4">
                      {/* Transaction ID input */}
                      <div className="space-y-1.5">
                        <label
                          htmlFor="transactionId"
                          className="block text-xs font-bold uppercase tracking-wider text-main-text-muted"
                        >
                          Transaction ID <span className="text-brand-primary">*</span>
                        </label>
                        <input
                          id="transactionId"
                          type="text"
                          value={transactionId}
                          onChange={(e) => {
                            setTransactionId(e.target.value.toUpperCase());
                            if (errors.transactionId) {
                              setErrors((prev) => ({ ...prev, transactionId: '' }));
                            }
                          }}
                          placeholder="লেনদেনের আইডি লিখুন"
                          className={`w-full h-12 px-4 rounded-xl bg-card-surface border text-sm font-mono font-bold text-main-text uppercase tracking-wide focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all ${
                            errors.transactionId ? 'border-red-400 bg-red-50/20' : 'border-border-muted'
                          }`}
                        />
                        {errors.transactionId && (
                          <p className="text-xs text-red-600 font-semibold">{errors.transactionId}</p>
                        )}
                      </div>

                      {/* Subtle divider & optional identity area */}
                      <div className="pt-3 border-t border-border-muted/60 space-y-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <label htmlFor="displayName" className="block text-xs font-bold text-main-text">
                              লিডারবোর্ডে দেখানোর নাম (ঐচ্ছিক)
                            </label>
                            <button
                              type="button"
                              onClick={() => setDisplayName('Anonymous')}
                              className="text-xs text-brand-primary hover:underline font-semibold"
                            >
                              Anonymous বেছে নিন
                            </button>
                          </div>
                          <input
                            id="displayName"
                            type="text"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            placeholder="আপনার পছন্দের নাম"
                            className="w-full h-11 px-4 rounded-xl bg-card-surface border border-border-muted text-sm text-main-text focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all"
                          />
                          <p className="text-xs text-main-text-muted">
                            নাম না দিতে চাইলে Anonymous বেছে নিন বা খালি রাখুন।
                          </p>
                        </div>

                        {/* Optional donor note */}
                        <div className="space-y-1.5">
                          <label htmlFor="donorNote" className="block text-xs font-bold text-main-text">
                            একটি ছোট্ট বার্তা (ঐচ্ছিক)
                          </label>
                          <input
                            id="donorNote"
                            type="text"
                            maxLength={200}
                            value={donorNote}
                            onChange={(e) => setDonorNote(e.target.value)}
                            placeholder="আপনার মনের কথা লিখুন..."
                            className="w-full h-11 px-4 rounded-xl bg-card-surface border border-border-muted text-sm text-main-text focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Paid Flow Action Button */}
                    <div className="pt-2 space-y-2">
                      <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        disabled={isSubmitting}
                        className="w-full justify-center py-3.5 text-base font-extrabold rounded-xl shadow-warm-sm"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>অর্ডার প্রসেস হচ্ছে…</span>
                          </>
                        ) : (
                          <span>অর্ডার নিশ্চিত করুন →</span>
                        )}
                      </Button>

                      <p className="text-xs text-center text-main-text-muted leading-relaxed">
                        লেনদেন যাচাই হওয়ার পর আপনার অবদান লিডারবোর্ডে গণনা হবে।
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </form>
        </div>

        {/* Right Column: Compact Order Summary (~38% on desktop, col-span-5) */}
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

            {/* Calculations */}
            <div className="space-y-2.5 pt-3 border-t border-border-muted/60 text-xs sm:text-sm">
              <div className="flex justify-between items-center text-main-text-muted">
                <span>কাল্পনিক খাবারের মোট মূল্য</span>
                <span className="font-semibold text-main-text">{formatPrice(subtotalBdt)}</span>
              </div>

              <div className="flex justify-between items-center text-main-text-muted">
                <span>ডেলিভারি ফি (কাল্পনিক)</span>
                <span className="font-semibold text-emerald-700">বিনামূল্যে (৳০)</span>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-border-muted/40">
                <span className="text-main-text font-medium">আপনার অবদান</span>
                <span
                  className={`font-bold ${
                    currentContributionBdt > 0 ? 'text-brand-primary' : 'text-main-text'
                  }`}
                >
                  {formatPrice(currentContributionBdt)}
                </span>
              </div>

              <div className="pt-3 flex justify-between items-baseline border-t border-border-muted">
                <span className="font-bold text-main-text text-base">এখন দিতে হবে</span>
                <span className="text-xl font-black text-brand-primary">
                  {formatPrice(currentContributionBdt)}
                </span>
              </div>
            </div>

            {/* Separating Fictional Food Prices from Real Contributions */}
            <div className="p-3 rounded-xl bg-page-bg border border-border-muted/60 text-xs text-main-text-muted leading-relaxed text-center">
              খাবারের মূল্য পুরোপুরি কাল্পনিক। শুধুমাত্র আপনার নির্বাচিত অবদানের অর্থই বাস্তবে অভাবী মানুষের জন্য দান করা হবে।
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

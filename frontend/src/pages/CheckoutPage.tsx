import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShoppingBag,
  ArrowLeft,
  Copy,
  Check,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

import { api, ApiError } from '../api/client';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice, toBengaliNumber } from '../utils/formatters';
import { recordLocalOrder } from '../utils/streakManager';
import { formatOptionLabel } from '../utils/cartCalculations';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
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

const METHOD_UI_CONFIG: Record<
  string,
  {
    brand: string;
    nameBn: string;
    activeBorder: string;
    activeBg: string;
    badgeText: string;
    hoverBorder: string;
  }
> = {
  bkash: {
    brand: 'bKash',
    nameBn: 'বিকাশ',
    activeBorder: 'border-[#E2136E]',
    activeBg: 'bg-[#E2136E]/10',
    badgeText: 'text-[#E2136E]',
    hoverBorder: 'hover:border-[#E2136E]/60',
  },
  nagad: {
    brand: 'Nagad',
    nameBn: 'নগদ',
    activeBorder: 'border-[#F7941D]',
    activeBg: 'bg-[#F7941D]/10',
    badgeText: 'text-[#D96B00]',
    hoverBorder: 'hover:border-[#F7941D]/60',
  },
  rocket: {
    brand: 'Rocket',
    nameBn: 'রকেট',
    activeBorder: 'border-[#8C3494]',
    activeBg: 'bg-[#8C3494]/10',
    badgeText: 'text-[#8C3494]',
    hoverBorder: 'hover:border-[#8C3494]/60',
  },
};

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

  // Payment states (conditional for ৳1 and custom amount)
  // Default to NO payment method selected as required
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
          // Do NOT automatically select a payment method;
          // Prompt requirement: "Default to no payment method selected. Require the visitor to select a method before showing recipient payment instructions."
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
      try {
        sessionStorage.setItem('last_customer_name', res.pseudonym || 'খাদক');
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

  // Helper for concise instructions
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
        <div className="max-w-md w-full text-center space-y-4 p-8 rounded-3xl bg-card-surface border border-border-muted shadow-warm-sm">
          <div className="w-16 h-16 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center mx-auto">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-main-text">আপনার কার্ট খালি!</h2>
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Header & Back Link */}
      <div className="mb-6 sm:mb-8 space-y-2">
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-main-text-muted hover:text-brand-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>মেনুতে ফিরে যান</span>
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-border-muted/70 pb-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-main-text tracking-tight">
              সহজ চেকআউট
            </h1>
            <p className="text-xs sm:text-sm text-main-text-muted mt-1">
              কোনো ব্যক্তিগত তথ্য ছাড়াই তাৎক্ষণিক কাল্পনিক অর্ডার করুন
            </p>
          </div>
          <span className="text-xs font-bold text-brand-primary bg-brand-primary/10 px-3 py-1 rounded-full self-start sm:self-auto">
            অর্ডার আপনার, হতাশা আমাদের!
          </span>
        </div>
      </div>

      {/* Global Error Banner */}
      {serverError && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs sm:text-sm flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span className="font-semibold">{serverError}</span>
        </div>
      )}

      {/* Two Column Layout on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Contribution Options & Conditional Payment (col-span-7) */}
        <div className="lg:col-span-7 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Contribution Choice Card */}
            <div className="rounded-3xl bg-card-surface border border-border-muted p-5 sm:p-6 shadow-warm-sm space-y-4">
              <div className="border-b border-border-muted/60 pb-3">
                <h2 className="text-base sm:text-lg font-black text-main-text">
                  অর্ডার ও অবদানের ধরন বেছে নিন
                </h2>
                <p className="text-xs text-main-text-muted mt-0.5">
                  খাবার কাল্পনিক হলেও মানুষের জন্য আপনার অবদান হতে পারে বাস্তব
                </p>
              </div>

              {/* 3 Clear Options */}
              <div className="space-y-3">
                {/* Option 1: ৳০ (Default) */}
                <button
                  type="button"
                  onClick={() => {
                    setContributionOption('zero');
                    setErrors({});
                  }}
                  className={`w-full flex items-start justify-between p-4 rounded-2xl border text-left transition-all ${
                    contributionOption === 'zero'
                      ? 'border-brand-primary bg-brand-primary/10 shadow-xs'
                      : 'border-border-muted hover:border-brand-primary/40 bg-page-bg/40'
                  }`}
                >
                  <div className="space-y-1 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-base sm:text-lg text-main-text">
                        ৳০ দিয়ে অর্ডার করুন
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                        বিনামূল্যে
                      </span>
                    </div>
                    <p className="text-xs text-main-text/75 leading-relaxed">
                      “শুধুই মজার জন্য। কোনো টাকা লাগবে না!”
                    </p>
                  </div>
                  <div className="mt-1">
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        contributionOption === 'zero'
                          ? 'border-brand-primary bg-brand-primary text-white'
                          : 'border-main-text/30'
                      }`}
                    >
                      {contributionOption === 'zero' && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                  </div>
                </button>

                {/* Option 2: ৳১ */}
                <button
                  type="button"
                  onClick={() => {
                    setContributionOption('one');
                    setErrors({});
                  }}
                  className={`w-full flex items-start justify-between p-4 rounded-2xl border text-left transition-all ${
                    contributionOption === 'one'
                      ? 'border-brand-primary bg-brand-primary/10 shadow-xs'
                      : 'border-border-muted hover:border-brand-primary/40 bg-page-bg/40'
                  }`}
                >
                  <div className="space-y-1 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-base sm:text-lg text-main-text">
                        ৳১ দিয়ে খাবার দানে অংশ নিন
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-brand-primary/15 text-brand-primary text-[11px] font-bold">
                        ১ টাকার খাদ্য দান
                      </span>
                    </div>
                    <p className="text-xs text-main-text/75 leading-relaxed">
                      “এক টাকার অবদান, মানুষের খাবারের জন্য।”
                    </p>
                  </div>
                  <div className="mt-1">
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        contributionOption === 'one'
                          ? 'border-brand-primary bg-brand-primary text-white'
                          : 'border-main-text/30'
                      }`}
                    >
                      {contributionOption === 'one' && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                  </div>
                </button>

                {/* Option 3: Custom Amount */}
                <button
                  type="button"
                  onClick={() => {
                    setContributionOption('custom');
                    setErrors({});
                  }}
                  className={`w-full flex items-start justify-between p-4 rounded-2xl border text-left transition-all ${
                    contributionOption === 'custom'
                      ? 'border-brand-primary bg-brand-primary/10 shadow-xs'
                      : 'border-border-muted hover:border-brand-primary/40 bg-page-bg/40'
                  }`}
                >
                  <div className="space-y-1 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-base sm:text-lg text-main-text">
                        নিজের পরিমাণ বেছে নিন
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                        ইচ্ছামতো
                      </span>
                    </div>
                    <p className="text-xs text-main-text/75 leading-relaxed">
                      “আপনি যতটুকু অবদান রাখতে চান।”
                    </p>
                  </div>
                  <div className="mt-1">
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        contributionOption === 'custom'
                          ? 'border-brand-primary bg-brand-primary text-white'
                          : 'border-main-text/30'
                      }`}
                    >
                      {contributionOption === 'custom' && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                  </div>
                </button>
              </div>

              {/* Custom Amount Sub-section (Only when Custom is selected) */}
              {contributionOption === 'custom' && (
                <div className="pt-3 border-t border-border-muted/50 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-main-text/80">
                    <span>পরিমাণ নির্বাচন করুন (টাকা)</span>
                    <span className="text-brand-primary font-mono">সর্বোচ্চ ১,০০,০০০ ৳</span>
                  </div>

                  {/* Quick Select Buttons */}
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
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          customAmount === amt
                            ? 'bg-brand-primary text-white shadow-2xs'
                            : 'bg-page-bg border border-border-muted text-main-text/80 hover:border-brand-primary/40'
                        }`}
                      >
                        ৳{toBengaliNumber(amt)}
                      </button>
                    ))}
                  </div>

                  {/* Custom Number Input */}
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-main-text/50 font-bold">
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
                      className={`w-full pl-8 pr-4 py-2.5 rounded-xl bg-page-bg border text-sm font-bold text-main-text focus:outline-none focus:ring-2 focus:ring-brand-primary ${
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

            {/* Zero-Taka Confirmation Button (Shown ONLY when ৳০ is selected) */}
            {contributionOption === 'zero' && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-950/80 flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>
                    <strong>নিশ্চয়তা:</strong> এটি একটি কাল্পনিক ফুড ডেলিভারি সিমুলেটর। বাস্তবে কোনো খাবার ডেলিভারি হবে না।
                  </span>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={isSubmitting}
                  className="w-full justify-center py-4 text-base font-extrabold shadow-warm-sm rounded-2xl"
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
                  শুধুই মজার জন্য। কোনো টাকা লাগবে না!
                </p>
              </div>
            )}

            {/* Conditional Manual Payment Section (Shown ONLY for ৳১ or Custom Amount; NEVER for ৳০) */}
            {contributionOption !== 'zero' && (
              <div className="rounded-3xl bg-card-surface border-2 border-brand-primary/30 p-5 sm:p-6 shadow-warm-sm space-y-5">
                <div className="flex items-center justify-between border-b border-border-muted/60 pb-3">
                  <div className="flex items-center gap-2">
                    <Badge variant="primary" size="sm">
                      <span>ম্যানুয়াল পেমেন্ট</span>
                    </Badge>
                    <span className="font-extrabold text-sm sm:text-base text-main-text">
                      আপনার অবদান পাঠান
                    </span>
                  </div>
                  <span className="font-black text-base text-brand-primary">
                    {formatPrice(currentContributionBdt)}
                  </span>
                </div>

                {/* 1. Payment Method Selector */}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-main-text/80 block">
                    পেমেন্ট মাধ্যম বেছে নিন *
                  </label>
                  <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                    {paymentMethods.map((m) => {
                      const isSelected = selectedMethodCode === m.code;
                      const ui = METHOD_UI_CONFIG[m.code] || {
                        brand: m.code.toUpperCase(),
                        nameBn: m.name_bn,
                        activeBorder: 'border-brand-primary',
                        activeBg: 'bg-brand-primary/10',
                        badgeText: 'text-brand-primary',
                        hoverBorder: 'hover:border-brand-primary/60',
                      };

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
                          className={`relative flex flex-col items-center justify-center p-3 sm:p-3.5 rounded-2xl border text-center transition-all ${
                            isSelected
                              ? `${ui.activeBorder} ${ui.activeBg} ring-2 ring-offset-1 shadow-xs`
                              : `border-border-muted bg-page-bg/60 text-main-text/80 ${ui.hoverBorder}`
                          }`}
                        >
                          <span
                            className={`text-xs sm:text-sm font-black ${
                              isSelected ? ui.badgeText : 'text-main-text'
                            }`}
                          >
                            {ui.brand}
                          </span>
                          <span className="text-[11px] text-main-text-muted mt-0.5">
                            {ui.nameBn}
                          </span>
                          {isSelected && (
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-primary" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {errors.paymentMethod && (
                    <p className="text-xs text-red-600 font-semibold">{errors.paymentMethod}</p>
                  )}
                </div>

                {/* If NO method selected yet, prompt user */}
                {!selectedMethodCode && (
                  <div className="p-4 rounded-2xl bg-page-bg/70 border border-dashed border-border-muted text-center text-xs text-main-text/75 leading-relaxed">
                    Send Money করতে উপরের তালিকা থেকে <strong>bKash</strong>, <strong>Nagad</strong> অথবা <strong>Rocket</strong> নির্বাচন করুন।
                  </div>
                )}

                {/* When method IS selected: Show Recipient Number, Instructions, & TxID */}
                {selectedMethodCode && (
                  <div className="space-y-4 pt-1">
                    {/* 2. Recipient Number & Contribution Amount Box */}
                    <div className="p-4 rounded-2xl bg-page-bg border border-border-muted space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="text-xs font-bold text-main-text-muted">
                            প্রাপকের নম্বর ({getMethodBrand(selectedMethodCode)}):
                          </div>
                          <div className="font-mono font-black text-xl sm:text-2xl text-main-text tracking-wider select-all mt-0.5">
                            {recipientNumber}
                          </div>
                        </div>

                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => handleCopyNumber(recipientNumber)}
                          className="gap-2 shrink-0 self-start sm:self-auto"
                        >
                          {hasCopiedNumber ? (
                            <>
                              <Check className="w-4 h-4 text-emerald-600" />
                              <span className="text-xs font-bold text-emerald-700">কপি হয়েছে!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4 text-main-text/70" />
                              <span className="text-xs font-bold">নম্বর কপি করুন</span>
                            </>
                          )}
                        </Button>
                      </div>

                      <div className="flex items-center justify-between pt-2.5 border-t border-border-muted/60 text-xs sm:text-sm">
                        <span className="font-bold text-main-text/80">নির্বাচিত অবদান:</span>
                        <span className="font-black text-brand-primary text-base">
                          পাঠাতে হবে: ৳{toBengaliNumber(currentContributionBdt)}
                        </span>
                      </div>
                    </div>

                    {/* 3. Short Send Money Instructions */}
                    <div className="space-y-2 text-xs text-main-text/85 bg-page-bg/70 p-3.5 rounded-2xl border border-border-muted/60">
                      <div className="font-bold text-main-text">
                        {getMethodBrand(selectedMethodCode)} Send Money করার নিয়ম:
                      </div>
                      <ol className="space-y-1 list-decimal list-inside text-main-text/80 font-medium">
                        <li>{getMethodBrand(selectedMethodCode)} অ্যাপ খুলুন।</li>
                        <li>Send Money নির্বাচন করুন।</li>
                        <li>উপরের নম্বরে নির্বাচিত অবদানের পরিমাণ পাঠান।</li>
                        <li>সফল লেনদেনের পর Transaction ID সংগ্রহ করুন।</li>
                      </ol>
                    </div>

                    {/* 4. Transaction ID Input */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="transactionId"
                        className="text-xs font-bold uppercase tracking-wider text-main-text/80 block"
                      >
                        Transaction ID *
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
                        placeholder="Send Money করার পর পাওয়া Transaction ID লিখুন"
                        className={`w-full px-4 py-3 rounded-xl bg-page-bg border text-sm font-mono font-bold text-main-text uppercase tracking-wide focus:outline-none focus:ring-2 focus:ring-brand-primary ${
                          errors.transactionId ? 'border-red-400 bg-red-50/20' : 'border-border-muted'
                        }`}
                      />
                      <p className="text-[11px] text-main-text-muted">
                        লেনদেনের তথ্য যাচাই করে আপনার অবদান গ্রহণ করা হবে।
                      </p>
                      {errors.transactionId && (
                        <p className="text-xs text-red-600 font-semibold">{errors.transactionId}</p>
                      )}
                    </div>

                    {/* Optional Leaderboard Name & Note (Always visible) */}
                    <div className="pt-2 border-t border-border-muted/50 space-y-3">
                      <div className="text-xs font-bold text-main-text/75 py-1">
                        লিডারবোর্ডে নাম বা বার্তা দিতে চান? (ঐচ্ছিক)
                      </div>

                      <div className="space-y-1">
                        <label htmlFor="displayName" className="block text-xs font-bold text-main-text/80">
                          লিডারবোর্ডে আপনার নাম
                        </label>
                        <input
                          id="displayName"
                          type="text"
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          placeholder="Assaduzzaman / Anonymous"
                          className="w-full px-3.5 py-2 rounded-xl bg-page-bg border border-border-muted text-xs sm:text-sm text-main-text focus:outline-none focus:ring-2 focus:ring-brand-primary"
                        />
                      </div>

                      <div className="space-y-1">
                        <label htmlFor="donorNote" className="block text-xs font-bold text-main-text/80">
                          একটি ছোট্ট বার্তা (ঐচ্ছিক)
                        </label>
                        <input
                          id="donorNote"
                          type="text"
                          maxLength={200}
                          value={donorNote}
                          onChange={(e) => setDonorNote(e.target.value)}
                          placeholder="আপনার মনের কথা লিখুন…"
                          className="w-full px-3.5 py-2 rounded-xl bg-page-bg border border-border-muted text-xs sm:text-sm text-main-text focus:outline-none focus:ring-2 focus:ring-brand-primary"
                        />
                      </div>
                    </div>

                    {/* 5. Confirm Order Button */}
                    <div className="pt-2 space-y-2">
                      <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        disabled={isSubmitting}
                        className="w-full justify-center py-4 text-base font-extrabold shadow-warm-sm rounded-2xl"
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

                      {/* 6. Payment Verification Notice */}
                      <p className="text-xs text-center text-main-text-muted leading-relaxed">
                        অর্ডার জমা হবে। লেনদেন যাচাই হওয়ার পর আপনার অবদান লিডারবোর্ডে গণনা হবে।
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </form>
        </div>

        {/* Right Column: Compact Order Summary (col-span-5) */}
        <div className="lg:col-span-5 sticky top-24">
          <div className="rounded-3xl bg-card-surface border border-border-muted p-5 sm:p-6 shadow-warm-sm space-y-5">
            <div className="flex items-center justify-between border-b border-border-muted/60 pb-3">
              <h3 className="font-extrabold text-base text-main-text">অর্ডারের সারাংশ</h3>
              <Badge variant="neutral" size="sm">
                <span>{toBengaliNumber(items.length)}টি আইটেম</span>
              </Badge>
            </div>

            {/* Items List */}
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={`${item.foodId}-${JSON.stringify(item.selectedOptions)}`}
                  className="flex items-center justify-between text-xs sm:text-sm gap-2 py-1 border-b border-border-muted/30 last:border-none"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-main-text truncate">{item.nameBn}</div>
                    {item.selectedOptions && item.selectedOptions.length > 0 && (
                      <div className="text-[11px] text-main-text-muted truncate">
                        {item.selectedOptions.map(formatOptionLabel).join(', ')}
                      </div>
                    )}
                    <div className="text-[11px] text-main-text-muted font-mono">
                      পরিমাণ: {toBengaliNumber(item.quantity)}
                    </div>
                  </div>
                  <div className="font-black text-main-text shrink-0">
                    {formatPrice(item.priceBdt * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            {/* Price Calculations */}
            <div className="space-y-2 pt-3 border-t border-border-muted/60 text-xs sm:text-sm">
              <div className="flex justify-between items-center text-main-text/75">
                <span>কাল্পনিক খাবারের মোট মূল্য:</span>
                <span className="font-bold">{formatPrice(subtotalBdt)}</span>
              </div>

              <div className="flex justify-between items-center text-main-text/75">
                <span>ডেলিভারি ফি (কাল্পনিক):</span>
                <span className="font-bold text-emerald-700">বিনামূল্যে (৳০)</span>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-border-muted/40 font-bold">
                <span className="text-main-text">খাদ্য সহায়তায় অবদান:</span>
                <span className={currentContributionBdt > 0 ? 'text-brand-primary font-black' : 'text-main-text'}>
                  {formatPrice(currentContributionBdt)}
                </span>
              </div>

              <div className="pt-3 flex justify-between items-baseline font-black text-base sm:text-lg border-t border-border-muted">
                <span>প্রকৃত প্রদেয় মূল্য:</span>
                <span className="text-brand-primary text-xl font-black">
                  {formatPrice(currentContributionBdt)}
                </span>
              </div>
            </div>

            {/* Transparency Note Badge */}
            <div className="p-3 rounded-2xl bg-page-bg/70 border border-border-muted text-[11px] text-main-text-muted flex items-center justify-center gap-1.5 text-center">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>খাবারের মূল্য: কাল্পনিক · অবদান: বাস্তব</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

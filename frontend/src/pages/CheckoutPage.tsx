import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShoppingBag,
  ArrowLeft,
  ArrowRight,
  MapPin,
  Phone,
  User,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Lock,
} from 'lucide-react';

import { api, ApiError } from '../api/client';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice, toBengaliNumber } from '../utils/formatters';
import { recordLocalOrder } from '../utils/streakManager';
import { formatOptionLabel } from '../utils/cartCalculations';
import { BANGLADESH_DIVISIONS, getDistrictsByDivision } from '../utils/districts';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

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
  const { items, subtotalBdt, deliveryFeeBdt, finalTotalBdt, totalCount, clearCart } =
    useCart();
  const navigate = useNavigate();
  const { showToast } = useToast();

  // Form states
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [district, setDistrict] = useState<string>('ঢাকা');
  const [area, setArea] = useState<string>('');
  const [consentGiven, setConsentGiven] = useState<boolean>(false);
  const [paymentOption, setPaymentOption] = useState<'4242' | 'cod' | 'bkash'>('4242');
  const [isChangingPayment, setIsChangingPayment] = useState<boolean>(false);

  // Status & error states
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const districtsByDivision = getDistrictsByDivision();

  // Client-side field validator
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    const name = customerName.trim();
    if (!name) {
      errors.name = 'অনুগ্রহ করে আপনার নাম লিখুন।';
    } else if (name.length < 2) {
      errors.name = 'নামটি অন্তত ২ অক্ষরের হতে হবে।';
    }

    const cleanPhone = customerPhone.replace(/[\s-]/g, '');
    if (!cleanPhone) {
      errors.phone = 'অনুগ্রহ করে আপনার মোবাইল নম্বর লিখুন।';
    } else if (!/^(?:\+?88)?01[3-9]\d{8}$/.test(cleanPhone)) {
      errors.phone = 'সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 01712345678)।';
    }

    if (!district) {
      errors.district = 'অনুগ্রহ করে আপনার জেলা নির্বাচন করুন।';
    }

    const areaTrimmed = area.trim();
    if (!areaTrimmed) {
      errors.area = 'অনুগ্রহ করে আপনার এলাকা বা থানার নাম লিখুন।';
    } else if (areaTrimmed.length < 2) {
      errors.area = 'এলাকা বা থানার নাম সঠিকভাবে লিখুন।';
    }

    if (!consentGiven) {
      errors.consent = 'অর্ডার সিমুলেশনের জন্য আপনাকে অবশ্যই সম্মতি দিতে হবে।';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (items.length === 0) {
      setServerError('আপনার কার্ট খালি। অন্তত একটি খাবার বাছাই করুন।');
      return;
    }

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const cleanPhone = customerPhone.replace(/[\s-]/g, '');

      // Build payload for POST /api/v1/orders/
      const payload = {
        customer_name: customerName.trim(),
        customer_phone: cleanPhone,
        district,
        area: area.trim(),
        consent_given: consentGiven,
        anonymous_session_id: getAnonymousSessionId(),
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

      // Save safe non-sensitive summary to local history (NO PII: NO name, NO phone, NO district)
      // and update streak / badges
      const itemsSummary = items
        .map((i) => `${i.nameBn} × ${toBengaliNumber(i.quantity)}`)
        .join(', ');

      const { newlyUnlocked } = recordLocalOrder(
        {
          orderCode: res.public_order_code,
          createdAt: res.created_at || new Date().toISOString(),
          itemsSummary,
          itemsCount: res.item_count || totalCount,
          totalBdt: res.display_total_bdt || finalTotalBdt,
          statusDisplayBn: res.status_display_bn || 'অর্ডার গৃহীত হয়েছে',
        },
        items.map((i) => ({ nameBn: i.nameBn, slug: i.slug }))
      );

      if (newlyUnlocked.length > 0) {
        setTimeout(() => {
          showToast('নতুন ব্যাজ আনলক হয়েছে! “আমার অর্ডারসমূহ” পাতায় দেখুন।', 'info');
        }, 1200);
      }

      // Clear cart
      clearCart();

      // Show success toast
      showToast(
        `অর্ডার কোড: ${res.public_order_code}`,
        'success',
        'অর্ডার সফলভাবে সম্পন্ন হয়েছে!'
      );

      // Save customer details for viral poster personalization and auto-download
      try {
        sessionStorage.setItem('last_customer_name', customerName.trim());
        if (district) sessionStorage.setItem('last_customer_district', district.trim());
        if (area) sessionStorage.setItem('last_customer_area', area.trim());
        sessionStorage.setItem('pending_poster_autodownload', res.public_order_code);
      } catch {}

      // Navigate to tracking page with poster celebration state
      navigate(`/track/${res.public_order_code}`, { state: { justOrdered: true } });
    } catch (err) {
      if (err instanceof ApiError && err.data && typeof err.data === 'object') {
        const details = (err.data as Record<string, unknown>).details;
        if (details && typeof details === 'object') {
          const mapped: Record<string, string> = {};
          if ('customer_name' in details) {
            mapped.name = Array.isArray(details.customer_name)
              ? details.customer_name[0]
              : String(details.customer_name);
          }
          if ('customer_phone' in details) {
            mapped.phone = Array.isArray(details.customer_phone)
              ? details.customer_phone[0]
              : String(details.customer_phone);
          }
          if ('district' in details) {
            mapped.district = Array.isArray(details.district)
              ? details.district[0]
              : String(details.district);
          }
          if ('area' in details) {
            mapped.area = Array.isArray(details.area)
              ? details.area[0]
              : String(details.area);
          }
          if ('consent_given' in details) {
            mapped.consent = Array.isArray(details.consent_given)
              ? details.consent_given[0]
              : String(details.consent_given);
          }
          setFieldErrors(mapped);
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

  // If cart is empty, show empty state with link to menu
  if (items.length === 0) {
    return (
      <div className="max-w-md mx-auto text-center py-16 space-y-4">
        <div className="w-20 h-20 rounded-3xl bg-brand-primary/10 flex items-center justify-center text-brand-primary mx-auto shadow-inner">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h1 className="text-2xl font-extrabold text-main-text">
          আপনার কার্ট বর্তমানে খালি
        </h1>
        <p className="text-sm text-main-text/70 leading-relaxed">
          চেকআউট করতে প্রথমে আমাদের সুস্বাদু খাবারের মেনু থেকে যেকোনো লোভনীয় খাবার কার্টে যোগ করুন।
        </p>
        <div className="pt-2">
          <Link to="/food">
            <Button variant="primary" size="lg" className="shadow-warm-sm">
              খাবারের মেনু দেখুন
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16">
      {/* 1. Top Header & Back Button */}
      <div className="flex items-center justify-between">
        <Link
          to="/food"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-main-text/75 hover:text-brand-primary transition-colors focus-visible:outline-none"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>মেনুতে ফিরে যান</span>
        </Link>
        <Badge variant="primary" size="md">
          <span>চেকআউট</span>
        </Badge>
      </div>

      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text tracking-tight">
          অর্ডারের তথ্য
        </h1>
        <p className="text-sm sm:text-base text-main-text/75">
          আপনার তথ্য দিন এবং রাইডারের লাইভ ট্র্যাকিংয়ের নাটক উপভোগ করার জন্য প্রস্তুত হোন!
        </p>
      </div>

      {/* 2. Grid Layout: Left Form + Right Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Checkout Form */}
        <div className="lg:col-span-7 space-y-6">

          {/* Server Error Alert */}
          {serverError && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-900 text-sm flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-state-error shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-3xl bg-card-surface border border-border-muted p-6 sm:p-8 shadow-warm-sm space-y-5"
          >
            {/* Field: Name */}
            <div className="space-y-1.5">
              <label
                htmlFor="customerName"
                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-main-text/80"
              >
                <User className="w-3.5 h-3.5 text-main-text/50" />
                <span>আপনার নাম *</span>
              </label>
              <input
                id="customerName"
                type="text"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: '' }));
                }}
                placeholder="যেমন: তানভীর আহমেদ"
                disabled={isSubmitting}
                className={`w-full px-4 py-3 rounded-2xl bg-page-bg border text-sm text-main-text placeholder:text-main-text/40 focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all ${
                  fieldErrors.name ? 'border-red-400 bg-red-50/30' : 'border-border-muted'
                }`}
              />
              {fieldErrors.name && (
                <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{fieldErrors.name}</span>
                </p>
              )}
            </div>

            {/* Field: Phone */}
            <div className="space-y-1.5">
              <label
                htmlFor="customerPhone"
                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-main-text/80"
              >
                <Phone className="w-3.5 h-3.5 text-main-text/50" />
                <span>মোবাইল নম্বর *</span>
              </label>
              <input
                id="customerPhone"
                type="tel"
                value={customerPhone}
                onChange={(e) => {
                  setCustomerPhone(e.target.value);
                  if (fieldErrors.phone) setFieldErrors((prev) => ({ ...prev, phone: '' }));
                }}
                placeholder="01XXXXXXXXX"
                disabled={isSubmitting}
                className={`w-full px-4 py-3 rounded-2xl bg-page-bg border text-sm text-main-text placeholder:text-main-text/40 focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all ${
                  fieldErrors.phone ? 'border-red-400 bg-red-50/30' : 'border-border-muted'
                }`}
              />
              <span className="text-xs text-main-text-muted block">
                * বাংলাদেশি ১১ ডিজিটের নম্বর দিন। কোনো স্প্যাম বা রিয়েল কল করা হবে না।
              </span>
              {fieldErrors.phone && (
                <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{fieldErrors.phone}</span>
                </p>
              )}
            </div>

            {/* Field: District (64 Districts Selector) */}
            <div className="space-y-1.5">
              <label
                htmlFor="district"
                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-main-text/80"
              >
                <MapPin className="w-3.5 h-3.5 text-main-text/50" />
                <span>জেলা নির্বাচন করুন *</span>
              </label>
              <select
                id="district"
                value={district}
                onChange={(e) => {
                  setDistrict(e.target.value);
                  if (fieldErrors.district) setFieldErrors((prev) => ({ ...prev, district: '' }));
                }}
                disabled={isSubmitting}
                className={`w-full px-4 py-3 rounded-2xl bg-page-bg border text-sm font-semibold text-main-text focus:outline-none focus:ring-2 focus:ring-brand-primary cursor-pointer transition-all ${
                  fieldErrors.district ? 'border-red-400 bg-red-50/30' : 'border-border-muted'
                }`}
              >
                {BANGLADESH_DIVISIONS.map((div) => (
                  <optgroup key={div} label={`— ${div} বিভাগ —`}>
                    {(districtsByDivision[div] || []).map((d) => (
                      <option key={d.nameBn} value={d.nameBn}>
                        {d.nameBn} ({d.nameEn})
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              {fieldErrors.district && (
                <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{fieldErrors.district}</span>
                </p>
              )}
            </div>

            {/* Field: Area / Thana */}
            <div className="space-y-1.5">
              <label
                htmlFor="area"
                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-main-text/80"
              >
                <MapPin className="w-3.5 h-3.5 text-main-text/50" />
                <span>এলাকা / থানা / উপজেলা *</span>
              </label>
              <input
                id="area"
                type="text"
                value={area}
                onChange={(e) => {
                  setArea(e.target.value);
                  if (fieldErrors.area) setFieldErrors((prev) => ({ ...prev, area: '' }));
                }}
                placeholder="যেমন: ধানমন্ডি ২৭, মিরপুর ১০, আগ্রাবাদ"
                disabled={isSubmitting}
                className={`w-full px-4 py-3 rounded-2xl bg-page-bg border text-sm text-main-text placeholder:text-main-text/40 focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all ${
                  fieldErrors.area ? 'border-red-400 bg-red-50/30' : 'border-border-muted'
                }`}
              />
              <span className="text-xs text-main-text-muted block">
                * পূর্ণ ঠিকানা বা বাসার নম্বর দেওয়ার প্রয়োজন নেই; এলাকা বা থানার নামই যথেষ্ট।
              </span>
              {fieldErrors.area && (
                <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{fieldErrors.area}</span>
                </p>
              )}
            </div>

            {/* Playful Payment Method Card (Minimalist Bengali Parody Card matching reference) */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-main-text/75 block">
                পেমেন্ট পদ্ধতি
              </label>

              <div className="p-3.5 sm:p-4 rounded-2xl bg-card-surface border border-border-muted shadow-warm-xs flex items-center justify-between gap-3 hover:border-brand-primary/30 transition-all">
                <div className="flex items-center gap-3 min-w-0">
                  {/* Blue styled card graphic matching reference */}
                  <div className="w-8 h-5.5 rounded bg-gradient-to-b from-sky-400 to-sky-600 border border-sky-300 shadow-2xs flex flex-col justify-between p-1 shrink-0 select-none">
                    <div className="w-full h-1 bg-slate-900/80 rounded-2xs" />
                    <div className="w-2.5 h-1 bg-amber-300 rounded-2xs" />
                  </div>

                  <div className="min-w-0">
                    <div className="font-extrabold text-sm sm:text-base text-main-text leading-tight truncate">
                      {paymentOption === '4242' && '•••• ৪২৪২ দিয়ে পরিশোধ'}
                      {paymentOption === 'cod' && 'ক্যাশ অন ডেলিভারি (০ ৳)'}
                      {paymentOption === 'bkash' && 'কাল্পনিক বিকাশ / নগদ'}
                    </div>
                    <div className="text-xs text-main-text/65 flex items-center gap-1 mt-0.5">
                      <Lock className="w-3 h-3 text-amber-600 shrink-0" />
                      <span className="truncate">
                        {paymentOption === '4242' && 'কাল্পনিক কার্ড · কখনো কোনো চার্জ হবে না'}
                        {paymentOption === 'cod' && 'রাইডার এলে ০ ৳ দিবেন · খাবার অবশ্য আসবে না'}
                        {paymentOption === 'bkash' && 'সিমুলেটর পেমেন্ট · কোনো পিন লাগবে না'}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsChangingPayment((prev) => !prev)}
                  className="text-xs sm:text-sm font-bold text-brand-primary hover:text-brand-primary-hover hover:underline shrink-0 px-2 py-1 rounded-lg focus-visible:outline-none"
                >
                  {isChangingPayment ? 'বন্ধ করুন' : 'পরিবর্তন'}
                </button>
              </div>

              {/* Collapsible payment method switcher */}
              {isChangingPayment && (
                <div className="p-3 rounded-2xl bg-page-bg/80 border border-border-muted space-y-1.5 animate-in fade-in duration-200">
                  <span className="text-[11px] font-bold text-main-text/60 px-1 block uppercase tracking-wider">
                    পেমেন্ট বিকল্পসমূহ (সবগুলোই ০ ৳ ও সম্পূর্ণ কাল্পনিক):
                  </span>
                  {[
                    {
                      id: '4242' as const,
                      title: '•••• ৪২৪২ (কাল্পনিক কার্ড)',
                      desc: 'কোনো আসল টাকা বা ব্যাংক তথ্য লাগবে না',
                    },
                    {
                      id: 'cod' as const,
                      title: 'ক্যাশ অন ডেলিভারি (ফ্রি)',
                      desc: 'রাইডার দরজায় এলে ০ ৳ দিবেন (যদিও সে আসবে না!)',
                    },
                    {
                      id: 'bkash' as const,
                      title: 'কাল্পনিক বিকাশ / নগদ',
                      desc: 'সিমুলেটেড ব্যালেন্স থেকে ০ ৳ পেমেন্ট',
                    },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setPaymentOption(opt.id);
                        setIsChangingPayment(false);
                      }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs transition-all ${
                        paymentOption === opt.id
                          ? 'bg-brand-primary/10 border border-brand-primary/40 font-bold text-brand-primary shadow-2xs'
                          : 'bg-card-surface hover:bg-card-surface/90 text-main-text border border-border-muted/50'
                      }`}
                    >
                      <div>
                        <div className="font-bold">{opt.title}</div>
                        <div className="text-[11px] font-normal text-main-text/60">{opt.desc}</div>
                      </div>
                      {paymentOption === opt.id && (
                        <CheckCircle2 className="w-4 h-4 text-brand-primary shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Clean, short Consent Checkbox with Link */}
            <div className="pt-2 border-t border-border-muted/60 space-y-1.5">
              <label
                htmlFor="consentGiven"
                className="flex items-center gap-2.5 cursor-pointer select-none py-1 group"
              >
                <input
                  id="consentGiven"
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(e) => {
                    setConsentGiven(e.target.checked);
                    if (fieldErrors.consent) setFieldErrors((prev) => ({ ...prev, consent: '' }));
                  }}
                  disabled={isSubmitting}
                  className="w-4 h-4 rounded text-brand-primary focus:ring-brand-primary accent-brand-primary cursor-pointer shrink-0 transition-transform group-hover:scale-105"
                />
                <span className="text-xs sm:text-sm text-main-text/80 leading-normal">
                  আমি ওয়েবসাইটটির{' '}
                  <Link
                    to="/privacy"
                    target="_blank"
                    className="text-brand-primary font-bold underline hover:text-brand-primary-hover"
                    onClick={(e) => e.stopPropagation()}
                  >
                    শর্তাবলী ও নিয়মাবলী
                  </Link>
                  -তে সম্মত।
                </span>
              </label>

              {fieldErrors.consent && (
                <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{fieldErrors.consent}</span>
                </p>
              )}
            </div>

            {/* Submit Action */}
            <div className="pt-3">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                disabled={isSubmitting}
                className="gap-2 py-4 text-base font-extrabold shadow-warm-sm"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>অর্ডার প্রস্তুত হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    <span>অর্ডার নিশ্চিত করুন ({formatPrice(finalTotalBdt)})</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl bg-card-surface border border-border-muted p-6 shadow-warm-sm space-y-5 sticky top-24">
            <div className="flex items-center justify-between pb-3 border-b border-border-muted/60">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-brand-primary" />
                <h3 className="font-extrabold text-base sm:text-lg text-main-text">
                  অর্ডার সারাংশ
                </h3>
              </div>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-brand-primary/10 text-brand-primary">
                {toBengaliNumber(totalCount)}টি খাবার
              </span>
            </div>

            {/* Items List Preview */}
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {items.map((item) => {
                const optionsExtra = item.selectedOptions.reduce(
                  (sum, o) => sum + o.extraPrice,
                  0
                );
                const unitPrice = item.priceBdt + optionsExtra;
                const lineTotal = unitPrice * item.quantity;

                return (
                  <div
                    key={item.id}
                    className="flex justify-between items-start gap-3 text-xs sm:text-sm py-2 border-b border-border-muted/40 last:border-none"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-main-text truncate text-sm sm:text-base">
                        {item.nameBn}
                      </div>
                      <div className="text-xs text-main-text-muted font-medium">
                        {formatPrice(unitPrice)} × {toBengaliNumber(item.quantity)}
                      </div>
                      {item.selectedOptions.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {item.selectedOptions.map((opt, i) => (
                            <span
                              key={i}
                              className="text-xs bg-page-bg px-2 py-0.5 rounded border border-border-muted text-main-text-muted"
                            >
                              {formatOptionLabel(opt)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="font-extrabold text-main-text shrink-0 text-sm sm:text-base">
                      {formatPrice(lineTotal)}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Price Calculations */}
            <div className="pt-3 border-t border-border-muted/60 space-y-2 text-sm sm:text-base">
              <div className="flex justify-between text-main-text-muted">
                <span>খাবারের মোট মূল্য:</span>
                <span className="font-bold text-main-text">{formatPrice(subtotalBdt)}</span>
              </div>
              <div className="flex justify-between text-main-text-muted">
                <span>ডেলিভারি চার্জ:</span>
                <span className="font-bold text-emerald-600">
                  {formatPrice(deliveryFeeBdt)} (ফ্রি)
                </span>
              </div>
              <div className="pt-2 border-t border-border-muted flex justify-between items-baseline">
                <span className="font-bold text-main-text text-base sm:text-lg">সর্বমোট বিল:</span>
                <span className="font-black text-2xl text-brand-primary">
                  {formatPrice(finalTotalBdt)}
                </span>
              </div>
            </div>

            {/* Small reassurance */}
            <p className="text-xs text-center text-main-text-muted pt-1">
              পরবর্তী ধাপে আপনি রাইডারের ট্র্যাকিং ম্যাপ ও কৌতুকপূর্ণ আপডেট দেখতে পাবেন।
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

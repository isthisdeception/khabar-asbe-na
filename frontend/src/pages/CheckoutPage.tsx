import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, ShoppingBag, ArrowLeft, ArrowRight, AlertCircle } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice, toBengaliNumber } from '../utils/formatters';

const BANGLADESH_DISTRICTS = [
  'ঢাকা', 'চট্টগ্রাম', 'সিলেট', 'রাজশাহী', 'খুলনা', 'বরিশাল', 'রংপুর', 'ময়মনসিংহ',
  'কুমিল্লা', 'গাজীপুর', 'নারায়ণগঞ্জ', 'বগুড়া', 'কক্সবাজার', 'ফেনী', 'যশোর', 'দিনাজপুর'
];

export const CheckoutPage: React.FC = () => {
  const { items, subtotalBdt, clearCart } = useCart();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [district, setDistrict] = useState('ঢাকা');
  const [area, setArea] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!customerName.trim()) {
      setValidationError('অনুগ্রহ করে আপনার নাম লিখুন।');
      return;
    }

    const cleanPhone = customerPhone.replace(/\D/g, '');
    if (!/^01\d{9}$/.test(cleanPhone)) {
      setValidationError('সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।');
      return;
    }

    if (!area.trim()) {
      setValidationError('অনুগ্রহ করে আপনার এলাকা বা থানার নাম লিখুন।');
      return;
    }

    if (!consentGiven) {
      setValidationError('কাল্পনিক সিমুলেশনের শর্তাবলীর সাথে সম্মতি প্রদান করুন।');
      return;
    }

    // Generate random fictional order code
    const randomCode = `ORD-BD-${Math.floor(10000 + Math.random() * 90000)}`;

    // Save minimal reference to local history
    try {
      const existingHistory = JSON.parse(localStorage.getItem('khabar_order_history') || '[]');
      const newRecord = {
        orderCode: randomCode,
        createdAt: new Date().toISOString(),
        itemsCount: items.length,
        totalBdt: subtotalBdt,
        district,
      };
      localStorage.setItem('khabar_order_history', JSON.stringify([newRecord, ...existingHistory]));
    } catch {
      // Ignore localStorage error
    }

    clearCart();
    showToast('কাল্পনিক অর্ডার সফলভাবে তৈরি হয়েছে!', 'success');
    navigate(`/track/${randomCode}`);
  };

  if (items.length === 0) {
    return (
      <div className="max-w-md mx-auto text-center py-12 space-y-4">
        <div className="w-16 h-16 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary mx-auto">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-main-text">আপনার কার্ট বর্তমানে খালি</h1>
        <p className="text-sm text-main-text/70">
          চেকআউট করতে প্রথমে মেনু থেকে যেকোনো লোভনীয় খাবার কার্টে যোগ করুন।
        </p>
        <Link to="/food">
          <Button variant="primary" className="mt-2">
            মেনু ব্রাউজ করুন
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <Link
          to="/food"
          className="inline-flex items-center gap-2 text-sm font-semibold text-main-text/70 hover:text-brand-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>মেনুতে ফিরে যান</span>
        </Link>
      </div>

      <div className="space-y-2">
        <Badge variant="primary">কাল্পনিক চেকআউট</Badge>
        <h1 className="text-3xl font-extrabold text-main-text">
          অর্ডার কনফার্মেশন
        </h1>
        <p className="text-sm text-main-text/75">
          মনে রাখবেন, এটি সম্পূর্ণ একটি কাল্পনিক সিমুলেটর। কোনো টাকা কাটা হবে না এবং কোনো খাবার পাঠানো হবে না।
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Form Column */}
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">
          <Card className="p-6 space-y-5">
            <h2 className="text-lg font-bold text-main-text border-b border-border-muted pb-3">
              ডেলিভারি তথ্য (কাল্পনিক)
            </h2>

            {validationError && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-state-error font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="customerName" className="text-sm font-bold text-main-text block">
                আপনার নাম <span className="text-state-error">*</span>
              </label>
              <input
                id="customerName"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="যেমন: সাকিব আল হাসান"
                className="w-full px-4 py-2.5 rounded-xl border border-border-muted bg-page-bg/40 focus:bg-white text-main-text text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="customerPhone" className="text-sm font-bold text-main-text block">
                মোবাইল নম্বর <span className="text-state-error">*</span>
              </label>
              <input
                id="customerPhone"
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="যেমন: 01712345678"
                className="w-full px-4 py-2.5 rounded-xl border border-border-muted bg-page-bg/40 focus:bg-white text-main-text text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary font-mono"
              />
              <span className="text-[11px] text-main-text/60 block">
                * বাংলাদেশি ১১ ডিজিটের নম্বর দিন। কোনো বাস্তব এসএমএস বা কল পাঠানো হবে না।
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="district" className="text-sm font-bold text-main-text block">
                  জেলা <span className="text-state-error">*</span>
                </label>
                <select
                  id="district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border-muted bg-page-bg/40 focus:bg-white text-main-text text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
                >
                  {BANGLADESH_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="area" className="text-sm font-bold text-main-text block">
                  এলাকা / থানা <span className="text-state-error">*</span>
                </label>
                <input
                  id="area"
                  type="text"
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="যেমন: ধানমন্ডি / মিরপুর"
                  className="w-full px-4 py-2.5 rounded-xl border border-border-muted bg-page-bg/40 focus:bg-white text-main-text text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
                />
              </div>
            </div>

            {/* Consent Box */}
            <div className="pt-2">
              <label className="flex items-start gap-3 p-4 rounded-xl bg-amber-50/70 border border-amber-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                  className="w-4 h-4 mt-1 rounded text-brand-primary accent-brand-primary"
                />
                <span className="text-xs text-amber-950 leading-relaxed font-medium">
                  আমি নিশ্চিত করছি যে আমি জানি এটি একটি বিনোদনমূলক কাল্পনিক ফুড ডেলিভারি সিমুলেটর। এখানে কোনো বাস্তব খাবার আসবে না এবং কোনো অর্থ পরিশোধ করতে হবে না।
                </span>
              </label>
            </div>

            <Button variant="primary" fullWidth size="lg" type="submit" className="gap-2">
              <span>কাল্পনিক অর্ডার সাবমিট করুন</span>
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Card>
        </form>

        {/* Order Summary Column */}
        <div className="space-y-4">
          <Card className="p-5 space-y-4">
            <h3 className="font-bold text-base text-main-text border-b border-border-muted pb-3">
              অর্ডারের সংক্ষিপ্ত বিবরণ
            </h3>

            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between items-start text-xs sm:text-sm">
                  <div>
                    <span className="font-semibold text-main-text">{item.nameBn}</span>
                    <span className="text-main-text/60 ml-1">× {toBengaliNumber(item.quantity)}</span>
                  </div>
                  <span className="font-bold text-brand-primary">
                    {formatPrice(item.priceBdt * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-border-muted space-y-2">
              <div className="flex justify-between text-xs text-main-text/75">
                <span>ডেলিভারি চার্জ (কাল্পনিক)</span>
                <span className="font-semibold text-state-success">ফ্রি</span>
              </div>
              <div className="flex justify-between text-base font-bold text-main-text pt-1">
                <span>সর্বমোট কাল্পনিক বিল:</span>
                <span className="text-brand-primary text-xl font-extrabold">
                  {formatPrice(subtotalBdt)}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-green-50 border border-green-200 text-xs text-state-success flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>১০০% নিরাপদ ও কাল্পনিক — কার্ড তথ্যের প্রয়োজন নেই</span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

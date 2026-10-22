import React from 'react';
import { Heart, AlertCircle, ShieldCheck } from 'lucide-react';
import { formatPrice } from '../../utils/formatters';

export type ContributionOptionType = 'zero' | 'one' | 'custom';

export interface ContributionSelectorProps {
  selectedOption: ContributionOptionType;
  onChangeOption: (opt: ContributionOptionType) => void;
  customAmount: number;
  onChangeCustomAmount: (amount: number) => void;
  consentLeaderboard: boolean;
  onChangeConsentLeaderboard: (consent: boolean) => void;
  publicName: string;
  onChangePublicName: (name: string) => void;
  errorMessage?: string;
  disabled?: boolean;
}

const QUICK_AMOUNTS = [20, 50, 100, 200, 500, 1000];
const MAX_AMOUNT = 100000;

export const ContributionSelector: React.FC<ContributionSelectorProps> = ({
  selectedOption,
  onChangeOption,
  customAmount,
  onChangeCustomAmount,
  consentLeaderboard,
  onChangeConsentLeaderboard,
  publicName,
  onChangePublicName,
  errorMessage,
  disabled = false,
}) => {
  return (
    <div className="space-y-4 rounded-3xl bg-card-surface border-2 border-brand-primary/20 p-4 sm:p-6 shadow-warm-xs">
      <div className="flex items-center justify-between gap-2 border-b border-border-muted/60 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
            <Heart className="w-4 h-4 fill-brand-primary" />
          </div>
          <div>
            <h3 className="font-extrabold text-base sm:text-lg text-main-text">
              মানুষের খাবার দানে আপনার অবদান
            </h3>
            <p className="text-xs text-main-text-muted">
              খাবার আসবে না একটি সিমুলেটর, কিন্তু আপনার ইচ্ছায় কারও মুখে খাবার পৌঁছাবে!
            </p>
          </div>
        </div>
      </div>

      {/* 3 Tier Options */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Option A: ৳0 */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChangeOption('zero')}
          className={`flex flex-col text-left p-3.5 rounded-2xl border transition-all relative ${
            selectedOption === 'zero'
              ? 'border-brand-primary bg-brand-primary/10 shadow-2xs'
              : 'border-border-muted hover:border-brand-primary/40 bg-page-bg/50'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="font-extrabold text-lg text-main-text">৳০</span>
            {selectedOption === 'zero' && (
              <span className="w-2.5 h-2.5 rounded-full bg-brand-primary" />
            )}
          </div>
          <div className="font-bold text-sm text-main-text mb-1">
            বিনামূল্যে কাল্পনিক অর্ডার
          </div>
          <p className="text-[11px] text-main-text-muted leading-tight">
            মজা করে অর্ডার করুন। কোনো টাকা দিতে হবে না, তবে বাস্তবে খাবার ডেলিভারি হবে না।
          </p>
        </button>

        {/* Option B: ৳1 */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChangeOption('one')}
          className={`flex flex-col text-left p-3.5 rounded-2xl border transition-all relative ${
            selectedOption === 'one'
              ? 'border-brand-primary bg-brand-primary/10 shadow-2xs'
              : 'border-border-muted hover:border-brand-primary/40 bg-page-bg/50'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg text-brand-primary">৳১</span>
              <span className="px-2 py-0.5 rounded-full bg-brand-primary text-white text-[10px] font-bold">
                জনপ্রিয়
              </span>
            </div>
            {selectedOption === 'one' && (
              <span className="w-2.5 h-2.5 rounded-full bg-brand-primary" />
            )}
          </div>
          <div className="font-bold text-sm text-main-text mb-1">
            ৳১ দিয়ে খাবার দানে অংশ নিন
          </div>
          <p className="text-[11px] text-main-text-muted leading-tight">
            আপনার অবদান মানুষের খাবারের জন্য ব্যবহার করা হবে।
          </p>
        </button>

        {/* Option C: Custom */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChangeOption('custom')}
          className={`flex flex-col text-left p-3.5 rounded-2xl border transition-all relative ${
            selectedOption === 'custom'
              ? 'border-brand-primary bg-brand-primary/10 shadow-2xs'
              : 'border-border-muted hover:border-brand-primary/40 bg-page-bg/50'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="font-extrabold text-lg text-amber-700">নিজের পরিমাণ</span>
            {selectedOption === 'custom' && (
              <span className="w-2.5 h-2.5 rounded-full bg-brand-primary" />
            )}
          </div>
          <div className="font-bold text-sm text-main-text mb-1">
            নিজের পরিমাণ বেছে নিন
          </div>
          <p className="text-[11px] text-main-text-muted leading-tight">
            আপনি যতটুকু অবদান রাখতে চান, সেই পরিমাণ লিখুন।
          </p>
        </button>
      </div>

      {/* Custom Amount Sub-form */}
      {selectedOption === 'custom' && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-page-bg/80 border border-border-muted space-y-3 animate-in fade-in duration-200">
          <label
            htmlFor="customContributionAmount"
            className="block text-xs font-bold text-main-text uppercase tracking-wider"
          >
            অবদানের পরিমাণ লিখুন (টাকা) — সর্বোচ্চ ৳১,০০,০০০
          </label>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-main-text/60 font-extrabold">
                ৳
              </span>
              <input
                id="customContributionAmount"
                type="number"
                min="1"
                max={MAX_AMOUNT}
                value={customAmount || ''}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  onChangeCustomAmount(isNaN(val) ? 0 : Math.min(MAX_AMOUNT, Math.max(0, val)));
                }}
                disabled={disabled}
                placeholder="যেমন: ৫০, ১০০, ৫০০"
                className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-card-surface border border-border-muted text-sm font-bold text-main-text focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>
            {customAmount > 0 && (
              <span className="text-xs font-extrabold text-brand-primary bg-brand-primary/10 px-3 py-2 rounded-xl shrink-0">
                নির্বাচিত: {formatPrice(customAmount)}
              </span>
            )}
          </div>

          {/* Quick Select Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] text-main-text-muted font-bold mr-1">দ্রুত পছন্দ:</span>
            {QUICK_AMOUNTS.map((amt) => (
              <button
                key={amt}
                type="button"
                disabled={disabled}
                onClick={() => onChangeCustomAmount(amt)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                  customAmount === amt
                    ? 'bg-brand-primary text-white shadow-2xs'
                    : 'bg-card-surface text-main-text border border-border-muted hover:border-brand-primary/40'
                }`}
              >
                {formatPrice(amt)}
              </button>
            ))}
          </div>

          {errorMessage && (
            <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMessage}</span>
            </p>
          )}
        </div>
      )}

      {/* Leaderboard Consent & Display Name (Only for contributing options) */}
      {selectedOption !== 'zero' && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-3">
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={consentLeaderboard}
              onChange={(e) => onChangeConsentLeaderboard(e.target.checked)}
              disabled={disabled}
              className="w-4 h-4 mt-0.5 rounded text-brand-primary focus:ring-brand-primary accent-brand-primary cursor-pointer shrink-0"
            />
            <div className="text-xs sm:text-sm text-main-text leading-snug">
              <span className="font-bold">লিডারবোর্ডে নাম দেখাতে সম্মতি দিচ্ছি</span>
              <p className="text-[11px] text-main-text-muted mt-0.5">
                সম্মতি দিলে আপনার যাচাইকৃত অবদান সর্বজনীন লিডারবোর্ডে প্রদর্শিত হবে। আপনার ফোন নম্বর বা ব্যক্তিগত তথ্য কখনো প্রকাশিত হবে না।
              </p>
            </div>
          </label>

          {consentLeaderboard && (
            <div className="space-y-1 pt-1 animate-in fade-in duration-150">
              <label
                htmlFor="publicDisplayName"
                className="block text-xs font-bold text-main-text"
              >
                লিডারবোর্ডে প্রদর্শনের নাম বা ছদ্মনাম (ঐচ্ছিক)
              </label>
              <input
                id="publicDisplayName"
                type="text"
                maxLength={60}
                value={publicName}
                onChange={(e) => onChangePublicName(e.target.value)}
                disabled={disabled}
                placeholder="যেমন: আশিক আহমেদ / শুভাকাঙ্ক্ষী"
                className="w-full px-3.5 py-2 rounded-xl bg-card-surface border border-border-muted text-xs sm:text-sm text-main-text placeholder:text-main-text/40 focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>
          )}
        </div>
      )}

      {/* Transparency & Separate Accounting Note */}
      <div className="flex items-start gap-2 text-[11px] text-main-text-muted bg-page-bg/70 p-3 rounded-xl border border-border-muted/50 leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <span>
          <strong>স্বচ্ছতার অঙ্গীকার:</strong> কার্টের কাল্পনিক খাবার মূল্য ও আপনার দেওয়া স্বেচ্ছাশ্রমিক অবদানের টাকা সম্পূর্ণ আলাদা হিসাবভুক্ত। অবদানের ১০০% অর্থ অভাবী মানুষের খাবারের জন্য ব্যবহৃত হয় এবং কোনো গোপন চার্জ কাটা হয় না।
        </span>
      </div>
    </div>
  );
};

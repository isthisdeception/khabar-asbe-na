import React, { useState, useEffect } from 'react';
import {
  Copy,
  Check,
  ShieldAlert,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Loader2,
  Send,
} from 'lucide-react';
import { api, ApiError } from '../../api/client';
import type { PaymentMethod, ContributionSummary } from '../../types/api';
import { formatPrice } from '../../utils/formatters';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useToast } from '../../context/ToastContext';

export interface PaymentInstructionsPanelProps {
  contribution: ContributionSummary;
  onContributionUpdated?: (updated: ContributionSummary) => void;
  className?: string;
}

export const PaymentInstructionsPanel: React.FC<PaymentInstructionsPanelProps> = ({
  contribution,
  onContributionUpdated,
  className = '',
}) => {
  const { showToast } = useToast();

  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedMethodCode, setSelectedMethodCode] = useState<string>('bkash');
  const [loadingMethods, setLoadingMethods] = useState<boolean>(true);

  // Form states
  const [transactionId, setTransactionId] = useState<string>(contribution.transaction_id || '');
  const [senderPhone, setSenderPhone] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [copiedNumber, setCopiedNumber] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isRetrying, setIsRetrying] = useState<boolean>(false);

  // Fetch configured payment methods from backend
  useEffect(() => {
    let isMounted = true;
    api
      .getPaymentMethods()
      .then((methods) => {
        if (!isMounted) return;
        setPaymentMethods(methods);
        if (methods.length > 0) {
          // Default to method already linked to contribution, or first active
          const existing = methods.find((m) => m.code === contribution.payment_method_code);
          setSelectedMethodCode(existing ? existing.code : methods[0].code);
        }
      })
      .catch(() => {
        // Handled gracefully in UI
      })
      .finally(() => {
        if (isMounted) setLoadingMethods(false);
      });

    return () => {
      isMounted = false;
    };
  }, [contribution.payment_method_code]);

  const selectedMethod = paymentMethods.find((m) => m.code === selectedMethodCode);

  const handleCopyNumber = () => {
    if (!selectedMethod?.recipient_number) return;
    navigator.clipboard.writeText(selectedMethod.recipient_number);
    setCopiedNumber(true);
    showToast('প্রাপকের নম্বর কপি করা হয়েছে!', 'success');
    setTimeout(() => setCopiedNumber(false), 2000);
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanTx = transactionId.trim().toUpperCase();
    if (!cleanTx || cleanTx.length < 4) {
      setErrorMsg('সঠিক ট্রানজ্যাকশন আইডি (কমপক্ষে ৪ অক্ষর) লিখুন।');
      return;
    }

    if (!selectedMethodCode) {
      setErrorMsg('পেমেন্ট পদ্ধতি নির্বাচন করুন।');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.submitContributionPayment(contribution.public_code, {
        payment_method: selectedMethodCode,
        transaction_id: cleanTx,
        sender_phone: senderPhone.trim() || undefined,
      });

      showToast(res.message_bn, 'success');
      setIsRetrying(false);
      if (onContributionUpdated) {
        onContributionUpdated(res.contribution);
      }
    } catch (err) {
      if (err instanceof ApiError && err.data && typeof err.data === 'object') {
        const d = err.data as Record<string, unknown>;
        const details = d.details as Record<string, unknown> | undefined;
        if (details && details.transaction_id) {
          setErrorMsg(Array.isArray(details.transaction_id) ? details.transaction_id[0] : String(details.transaction_id));
        } else if (d.error) {
          setErrorMsg(String(d.error));
        } else {
          setErrorMsg('লেনদেন তথ্য জমা দিতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
        }
      } else {
        setErrorMsg('নেটওয়ার্ক সমস্যার কারণে জমা দেওয়া যায়নি। আবার চেষ্টা করুন।');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Status: VERIFIED
  if (contribution.status === 'VERIFIED') {
    return (
      <div className={`rounded-3xl bg-emerald-500/10 border-2 border-emerald-500/30 p-5 sm:p-7 shadow-warm-xs space-y-4 ${className}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shrink-0 shadow-xs">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <Badge variant="success" size="md">
              <span>অবদান যাচাই হয়েছে!</span>
            </Badge>
            <h3 className="font-extrabold text-lg sm:text-xl text-emerald-950 mt-1">
              আপনার {formatPrice(contribution.amount_bdt)} অবদান সফলভাবে গৃহিত হয়েছে
            </h3>
          </div>
        </div>
        <p className="text-sm text-emerald-900/85 leading-relaxed">
          ধন্যবাদ! আপনার এই স্বেচ্ছাশ্রমিক অবদানের ১০০% অর্থ অভাবী মানুষের মুখে আহার তুলে দিতে ব্যবহার করা হবে। আপনার অবদান লিডারবোর্ড ও সর্বজনীন হিসাব ড্যাশবোর্ডে যুক্ত হয়েছে।
        </p>
        <div className="text-xs text-emerald-800/80 bg-white/70 p-3 rounded-xl border border-emerald-500/20 flex flex-wrap gap-x-6 gap-y-1">
          <span>
            <strong>অবদান রেফারেন্স:</strong> {contribution.public_code}
          </span>
          {contribution.transaction_id && (
            <span>
              <strong>ট্রানজ্যাকশন আইডি:</strong> {contribution.transaction_id}
            </span>
          )}
        </div>
      </div>
    );
  }

  // Status: PENDING_VERIFICATION (unless user clicks to retry/edit)
  if (contribution.status === 'PENDING_VERIFICATION' && !isRetrying) {
    return (
      <div className={`rounded-3xl bg-amber-500/10 border-2 border-amber-500/30 p-5 sm:p-7 shadow-warm-xs space-y-4 ${className}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 flex items-center justify-center text-white shrink-0 shadow-xs">
              <Clock className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <Badge variant="accent" size="md">
                <span>লেনদেন যাচাইয়ের অপেক্ষায়</span>
              </Badge>
              <h3 className="font-extrabold text-lg sm:text-xl text-amber-950 mt-1">
                আপনার লেনদেনের তথ্য জমা হয়েছে
              </h3>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsRetrying(true)}
            className="gap-1.5 text-amber-900 hover:bg-amber-500/20 text-xs shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>সংশোধন করুন</span>
          </Button>
        </div>

        <p className="text-sm text-amber-900/85 leading-relaxed">
          আপনার প্রদত্ত ট্রানজ্যাকশন আইডি (<strong className="font-mono text-amber-950">{contribution.transaction_id}</strong>) অ্যাডমিন যাচাইয়ের জন্য প্রক্রিয়াধীন রয়েছে। যাচাই সম্পন্ন হওয়া মাত্রই আপনার অবদান লিডারবোর্ডে গণনা শুরু হবে।
        </p>

        <div className="text-xs text-amber-900/80 bg-white/70 p-3 rounded-xl border border-amber-500/20 flex flex-wrap gap-x-6 gap-y-1">
          <span>
            <strong>অবদানের পরিমাণ:</strong> {formatPrice(contribution.amount_bdt)}
          </span>
          <span>
            <strong>রেফারেন্স কোড:</strong> {contribution.public_code}
          </span>
          {contribution.payment_method_name && (
            <span>
              <strong>পেমেন্ট মাধ্যম:</strong> {contribution.payment_method_name}
            </span>
          )}
        </div>
      </div>
    );
  }

  // Status: REJECTED banner (if rejected and not retrying yet)
  const isRejectedState = contribution.status === 'REJECTED' && !isRetrying;

  return (
    <div className={`rounded-3xl bg-card-surface border-2 border-brand-primary/30 p-5 sm:p-7 shadow-warm-sm space-y-6 ${className}`}>
      {/* Rejection notice if previously rejected */}
      {isRejectedState && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 space-y-2 animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            <h4 className="font-extrabold text-sm sm:text-base text-rose-800">
              লেনদেন যাচাই করা যায়নি
            </h4>
          </div>
          <p className="text-xs sm:text-sm text-rose-700 leading-relaxed">
            {contribution.rejection_reason_bn || 'প্রদত্ত লেনদেন আইডিটি মেলানো যায়নি। অনুগ্রহ করে সঠিক ট্রানজ্যাকশন আইডি দিয়ে পুনরায় চেষ্টা করুন।'}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsRetrying(true)}
            className="gap-1.5 border-rose-300 text-rose-800 hover:bg-rose-100 text-xs mt-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>লেনদেনের তথ্য সংশোধন করুন</span>
          </Button>
        </div>
      )}

      {/* Main Send Money Panel Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-muted/70 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-primary animate-pulse" />
            <h3 className="font-extrabold text-xl text-main-text">
              আপনার অবদান পাঠান
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-main-text-muted">
            নিচের নম্বরে নির্বাচিত পরিমাণ Send Money করুন। এরপর লেনদেনের তথ্য জমা দিন। যাচাই সম্পন্ন হলে আপনার অবদান লিডারবোর্ডে গণনা হবে।
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto bg-brand-primary/10 px-4 py-2 rounded-2xl border border-brand-primary/20 shrink-0">
          <span className="text-xs font-bold text-main-text/70">নির্বাচিত অবদান:</span>
          <span className="text-lg font-black text-brand-primary">
            {formatPrice(contribution.amount_bdt)}
          </span>
        </div>
      </div>

      {/* Loading state for methods */}
      {loadingMethods ? (
        <div className="flex items-center justify-center py-8 text-main-text-muted gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>পেমেন্ট মাধ্যমগুলো লোড হচ্ছে...</span>
        </div>
      ) : paymentMethods.length === 0 ? (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-900 text-xs sm:text-sm">
          ⚠️ বর্তমানে কোনো পেমেন্ট মাধ্যম কনফিগার করা নেই। অনুগ্রহ করে কিছু সময় পর চেষ্টা করুন।
        </div>
      ) : (
        <div className="space-y-6">
          {/* Method Selector Tabs */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-main-text/80">
              ১. পছন্দের পেমেন্ট মাধ্যম নির্বাচন করুন:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {paymentMethods.map((m) => {
                const isSelected = selectedMethodCode === m.code;
                const hasNumber = Boolean(m.recipient_number?.trim());

                return (
                  <button
                    key={m.code}
                    type="button"
                    onClick={() => {
                      if (hasNumber) {
                        setSelectedMethodCode(m.code);
                        setErrorMsg(null);
                      }
                    }}
                    disabled={!hasNumber}
                    className={`flex items-center justify-between p-3 rounded-2xl border text-left transition-all ${
                      isSelected
                        ? 'border-brand-primary bg-brand-primary/10 shadow-2xs'
                        : hasNumber
                        ? 'border-border-muted hover:border-brand-primary/40 bg-page-bg/40'
                        : 'opacity-50 border-dashed border-border-muted bg-page-bg/20 cursor-not-allowed'
                    }`}
                  >
                    <div>
                      <div className="font-extrabold text-sm text-main-text">
                        {m.name_bn}
                      </div>
                      <div className="text-[10px] text-main-text-muted">
                        {hasNumber ? 'Send Money প্রস্তুত' : 'সাময়িক অনুপলব্ধ'}
                      </div>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 text-brand-primary shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Method Recipient Number & Instructions Card */}
          {selectedMethod && (
            <div className="rounded-2xl bg-page-bg/80 border border-border-muted p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card-surface p-3.5 sm:p-4 rounded-xl border border-border-muted/80 shadow-2xs">
                <div>
                  <span className="text-xs font-bold text-main-text-muted uppercase tracking-wider block">
                    {selectedMethod.name_bn} প্রাপকের নম্বর (Personal / Send Money)
                  </span>
                  <span className="text-lg sm:text-2xl font-black font-mono tracking-wider text-main-text select-all">
                    {selectedMethod.recipient_number}
                  </span>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleCopyNumber}
                  className="gap-2 shrink-0 self-start sm:self-auto"
                >
                  {copiedNumber ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-300" />
                      <span>কপি হয়েছে!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>নম্বর কপি করুন</span>
                    </>
                  )}
                </Button>
              </div>

              {/* Instructions steps */}
              <div className="space-y-1.5 text-xs text-main-text/85">
                <span className="font-bold text-main-text block">সহজ ৫টি ধাপ:</span>
                <ol className="list-decimal list-inside space-y-1 leading-relaxed pl-1">
                  <li>পছন্দের payment method নির্বাচন করুন।</li>
                  <li>
                    প্রদর্শিত প্রাপকের নম্বরে সঠিক পরিমাণ (
                    <strong>{formatPrice(contribution.amount_bdt)}</strong>) Send Money করুন।
                  </li>
                  <li>সফল লেনদেনের transaction ID সংগ্রহ করুন।</li>
                  <li>নিচের ফর্মে transaction ID জমা দিন।</li>
                  <li>যাচাই সম্পন্ন না হওয়া পর্যন্ত অবদানের অবস্থা অপেক্ষমাণ থাকবে।</li>
                </ol>
              </div>

              {/* Security Warning Badge */}
              <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 text-amber-900 p-3 rounded-xl text-xs leading-relaxed">
                <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  <strong>নিরাপত্তা সতর্কবার্তা:</strong> কখনোই আপনার বিকাশ, নগদ বা রকেটের গোপন পিন (PIN) বা ওটিপি (OTP) কাউকে জানাবেন না। আমরা কেবল TrxID দিয়ে পেমেন্ট মিলিয়ে দেখি।
                </span>
              </div>
            </div>
          )}

          {/* Submission Form */}
          <form onSubmit={handleSubmitPayment} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <label
                htmlFor="transactionIdInput"
                className="block text-xs font-bold text-main-text uppercase tracking-wider"
              >
                লেনদেনের Transaction ID (TrxID) দিন *
              </label>
              <input
                id="transactionIdInput"
                type="text"
                required
                value={transactionId}
                onChange={(e) => {
                  setTransactionId(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                disabled={isSubmitting}
                placeholder="যেমন: BKH981A72F বা 9G8H7K2L"
                className="w-full px-4 py-3 rounded-2xl bg-page-bg border border-border-muted font-mono font-bold text-base text-main-text placeholder:text-main-text/40 focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
              <span className="text-[11px] text-main-text-muted block">
                * Send Money সফল হওয়ার পর যে TrxID পেয়েছেন তা ইংরেজি অক্ষরে লিখুন।
              </span>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="senderPhoneInput"
                className="block text-xs font-bold text-main-text uppercase tracking-wider"
              >
                প্রেরকের মোবাইল নম্বর (ঐচ্ছিক — দ্রুত মেলানোর সুবিধার্থে)
              </label>
              <input
                id="senderPhoneInput"
                type="text"
                value={senderPhone}
                onChange={(e) => setSenderPhone(e.target.value)}
                disabled={isSubmitting}
                placeholder="যে নম্বর থেকে টাকা পাঠিয়েছেন (যেমন: 01XXXXXXXXX)"
                className="w-full px-4 py-2.5 rounded-2xl bg-page-bg border border-border-muted text-sm text-main-text placeholder:text-main-text/40 focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>

            {errorMsg && (
              <p className="text-xs font-semibold text-red-600 flex items-center gap-1.5 p-2.5 rounded-xl bg-red-50 border border-red-200">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={isSubmitting || !transactionId.trim()}
              className="gap-2 py-3.5 shadow-warm-sm font-extrabold text-base"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>তথ্য জমা হচ্ছে...</span>
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  <span>পেমেন্টের তথ্য জমা দিন</span>
                </>
              )}
            </Button>
          </form>
        </div>
      )}
    </div>
  );
};

import React, { useRef, useState, useEffect } from 'react';
import {
  Download,
  Share2,
  Copy,
  Check,
  Loader2,
  RefreshCw,
  ExternalLink,
  Sparkles,
  User,
  Sliders,
} from 'lucide-react';
import {
  OrderSharePoster,
  type PosterOrderItem,
} from './OrderSharePoster';
import {
  getPosterJoke,
  generatePosterCaption,
  downloadPosterPng,
  sharePosterFile,
  copyCaptionToClipboard,
  formatShortOrderCode,
  FOODIE_TITLES,
} from '../../utils/posterExport';
import { useToast } from '../../context/ToastContext';

export interface OrderShareSectionProps {
  orderCode: string;
  items: PosterOrderItem[];
  totalBdt: number;
  riderJoke?: string;
  autoDownload?: boolean;
  className?: string;
}

export const OrderShareSection: React.FC<OrderShareSectionProps> = ({
  orderCode,
  items,
  totalBdt,
  riderJoke: providedRiderJoke,
  autoDownload = false,
  className = '',
}) => {
  const { showToast } = useToast();

  // Personalization states (initialized from session storage or defaults)
  const [customerName, setCustomerName] = useState<string>(() => {
    try {
      return sessionStorage.getItem('last_customer_name') || '';
    } catch {
      return '';
    }
  });

  const [foodieTitle, setFoodieTitle] = useState<string>(FOODIE_TITLES[0]);

  const [area, setArea] = useState<string>(() => {
    try {
      return sessionStorage.getItem('last_customer_area') || '';
    } catch {
      return '';
    }
  });

  const [showPersonalizeControls, setShowPersonalizeControls] = useState<boolean>(true);

  // Pick deterministic joke if not explicitly provided
  const riderJoke = providedRiderJoke || getPosterJoke(orderCode);
  const shortCode = formatShortOrderCode(orderCode);

  // First item name for caption
  const firstItemName = items[0]?.food_name_bn || 'খাবার';
  const caption = generatePosterCaption(
    firstItemName,
    riderJoke,
    orderCode,
    customerName,
    foodieTitle
  );

  // Hidden full-size 1080x1350 DOM node reference for export
  const exportPosterRef = useRef<HTMLDivElement>(null);

  // Visible preview container reference for responsive scaling
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number>(0.35);

  // Action states
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [hasCopiedCaption, setHasCopiedCaption] = useState<boolean>(false);
  const [hasDownloaded, setHasDownloaded] = useState<boolean>(false);
  const hasAutoDownloadedRef = useRef<boolean>(false);

  // Calculate responsive scale factor for the preview
  useEffect(() => {
    const updateScale = () => {
      if (previewContainerRef.current) {
        const containerWidth = previewContainerRef.current.clientWidth;
        // Poster is 1080px wide. Scale = containerWidth / 1080
        const calculatedScale = Math.min(containerWidth / 1080, 0.45);
        setScale(calculatedScale);
      }
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  // Automatic download on order placement
  useEffect(() => {
    let triggerAuto = autoDownload;
    try {
      const pending = sessionStorage.getItem('pending_poster_autodownload');
      if (pending === orderCode) {
        triggerAuto = true;
        sessionStorage.removeItem('pending_poster_autodownload');
      }
    } catch {}

    // Guard against repeated downloads on reload
    const sessionKey = `khabar_poster_autodownloaded_${orderCode}`;
    try {
      if (sessionStorage.getItem(sessionKey)) {
        triggerAuto = false;
      }
    } catch {}

    if (!triggerAuto || hasAutoDownloadedRef.current) return;
    hasAutoDownloadedRef.current = true;
    try {
      sessionStorage.setItem(sessionKey, 'true');
    } catch {}

    // Short delay to allow fonts and offscreen DOM to mount cleanly
    const timer = setTimeout(async () => {
      if (!exportPosterRef.current) return;
      setIsExporting(true);
      try {
        await downloadPosterPng(exportPosterRef.current, orderCode);
        setHasDownloaded(true);
        showToast('আপনার অর্ডার পোস্টারটি স্বয়ংক্রিয়ভাবে ডাউনলোড হয়েছে!', 'success', 'স্বয়ংক্রিয় ডাউনলোড');
        setTimeout(() => setHasDownloaded(false), 3500);
      } catch (err) {
        console.error('Auto download failed:', err);
      } finally {
        setIsExporting(false);
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [autoDownload, orderCode, showToast]);

  // 1. Download PNG
  const handleDownload = async () => {
    if (!exportPosterRef.current || isExporting) return;
    setIsExporting(true);
    setExportError(null);

    try {
      await downloadPosterPng(exportPosterRef.current, orderCode);
      setHasDownloaded(true);
      showToast('পোস্টার সফলভাবে ডাউনলোড হয়েছে!', 'success', 'ছবি প্রস্তুত');
      setTimeout(() => setHasDownloaded(false), 3000);
    } catch (err) {
      console.error('Failed to download poster:', err);
      setExportError('পোস্টার ডাউনলোড করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
      showToast('পোস্টার তৈরি করা যায়নি। আবার চেষ্টা করুন।', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  // 2. Native Share / Fallback Share
  const handleShare = async () => {
    if (!exportPosterRef.current || isExporting) return;
    setIsExporting(true);
    setExportError(null);

    try {
      const result = await sharePosterFile(exportPosterRef.current, orderCode, caption);

      if (result.shared) {
        showToast('পোস্টার সফলভাবে শেয়ার করা হয়েছে!', 'success');
      } else if (result.downloaded) {
        // Fallback: file downloaded & caption copied
        await copyCaptionToClipboard(caption);
        showToast(
          'পোস্টার ডাউনলোড হয়েছে এবং ক্যাপশন কপি হয়েছে! ফেসবুকে পোস্ট করুন।',
          'success',
          'শেয়ারিং প্রস্তুত'
        );
      }
    } catch (err) {
      console.error('Failed to share poster:', err);
      setExportError('শেয়ার করতে সমস্যা হয়েছে।');
      showToast('শেয়ার করতে সমস্যা হয়েছে। ছবি ডাউনলোড করে নিন।', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  // 3. Copy Caption
  const handleCopyCaption = async () => {
    const success = await copyCaptionToClipboard(caption);
    if (success) {
      setHasCopiedCaption(true);
      showToast('ব্যক্তিগত ক্যাপশন কপি করা হয়েছে!', 'success');
      setTimeout(() => setHasCopiedCaption(false), 2500);
    } else {
      showToast('ক্যাপশন কপি করা সম্ভব হয়নি।', 'error');
    }
  };

  // Direct Facebook Web Share fallback URL
  const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    'https://khabarasbena.com'
  )}&quote=${encodeURIComponent(caption)}`;

  return (
    <div
      className={`rounded-3xl bg-card-surface border border-border-muted p-6 sm:p-8 shadow-warm-md space-y-6 ${className}`}
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border-muted">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E9523615] text-[#E95236] border border-[#E9523630]">
              সোশ্যাল মিডিয়া পোস্টার
            </span>
            <span className="text-xs font-mono font-bold text-main-text/60">
              #{shortCode}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-main-text mt-1">
            আপনার পার্সোনালাইজড অর্ডার পোস্টার
          </h2>
          <p className="text-xs sm:text-sm text-main-text/75 mt-0.5">
            নিজের বা বন্ধুর নাম দিয়ে কাস্টমাইজ করুন এবং ফেসবুকে শেয়ার করে ট্রোল করুন!
          </p>
        </div>

        {/* Small Facebook Quick Action */}
        <a
          href={facebookShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-[#1877F2] hover:bg-[#166fe5] transition-all self-start sm:self-auto shadow-xs active:scale-95"
          title="ফেসবুকে পোস্ট করুন"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>ফেসবুকে শেয়ার</span>
        </a>
      </div>

      {/* ============================================================== */}
      {/* Personalization Controls: Custom Name, Foodie Title & Area    */}
      {/* ============================================================== */}
      <div className="rounded-2xl bg-page-bg border border-border-muted p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#E95236]" />
            <h3 className="text-sm font-bold text-main-text">
              পোস্টার পার্সোনালাইজ করুন (নাম ও উপাধি পরিবর্তন)
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowPersonalizeControls((prev) => !prev)}
            className="text-xs font-semibold text-main-text/60 hover:text-main-text flex items-center gap-1"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{showPersonalizeControls ? 'লুকান' : 'এডিট করুন'}</span>
          </button>
        </div>

        {showPersonalizeControls && (
          <div className="space-y-4 pt-1 border-t border-border-muted/60">
            {/* Name Input & Area */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-main-text/80 mb-1">
                  পোস্টারে কার নাম দেখাতে চান?
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-main-text/40 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="নিজের বা বন্ধুর নাম লিখুন (যেমন: তানভীর)"
                    maxLength={30}
                    className="w-full pl-9 pr-3 py-2 text-sm font-bold bg-card-surface border border-border-muted rounded-xl focus:border-[#E95236] focus:outline-none transition-colors"
                  />
                </div>
                <p className="text-[11px] text-main-text/50 mt-1">
                  💡 টিপস: বন্ধুদের ট্রোল করতে বন্ধুর নামও লিখে শেয়ার করতে পারেন!
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-main-text/80 mb-1">
                  এলাকা / গন্তব্য:
                </label>
                <input
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="এলাকা (যেমন: ধানমন্ডি / মিরপুর)"
                  maxLength={40}
                  className="w-full px-3 py-2 text-sm font-bold bg-card-surface border border-border-muted rounded-xl focus:border-[#E95236] focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Foodie Title Chips */}
            <div>
              <label className="block text-xs font-bold text-main-text/80 mb-1.5">
                মজাদার উপাধি নির্বাচন করুন:
              </label>
              <div className="flex flex-wrap gap-1.5">
                {FOODIE_TITLES.map((title) => (
                  <button
                    key={title}
                    type="button"
                    onClick={() => setFoodieTitle(title)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition-all active:scale-95 ${
                      foodieTitle === title
                        ? 'bg-[#E95236] text-white shadow-xs'
                        : 'bg-card-surface text-main-text/80 border border-border-muted hover:border-main-text/40'
                    }`}
                  >
                    {title}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* Responsive Poster Preview Container (Scales 1080x1350 cleanly) */}
      {/* ============================================================== */}
      <div className="flex justify-center items-center py-2">
        <div
          ref={previewContainerRef}
          className="relative w-full max-w-[420px] rounded-3xl overflow-hidden shadow-warm border border-border-muted bg-[#FFF8F0]"
          style={{
            aspectRatio: '4 / 5',
          }}
        >
          {/* Scaled Poster Content */}
          <div
            style={{
              width: '1080px',
              height: '1350px',
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
              pointerEvents: 'none',
            }}
          >
            <OrderSharePoster
              orderCode={orderCode}
              items={items}
              totalBdt={totalBdt}
              riderJoke={riderJoke}
              customerName={customerName}
              foodieTitle={foodieTitle}
              area={area}
              id="order-share-poster-preview"
            />
          </div>

          {/* Loading Overlay when generating image */}
          {isExporting && (
            <div className="absolute inset-0 bg-[#FFF8F0]/90 backdrop-blur-xs flex flex-col items-center justify-center gap-3 z-30">
              <Loader2 className="w-10 h-10 text-[#E95236] animate-spin" />
              <p className="text-sm font-bold text-main-text">
                আপনার পোস্টার তৈরি হচ্ছে…
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Export Error Message with Retry */}
      {exportError && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
          <span>{exportError}</span>
          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center gap-1 font-bold underline hover:text-rose-900"
          >
            <RefreshCw className="w-3.5 h-3.5" /> আবার চেষ্টা করুন
          </button>
        </div>
      )}

      {/* ============================================================== */}
      {/* Three Polished Bengali Action Controls                         */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
        {/* 1. Download Image */}
        <button
          type="button"
          onClick={handleDownload}
          disabled={isExporting}
          aria-label="ছবি ডাউনলোড করুন"
          className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-bold text-sm text-white bg-[#E95236] hover:bg-[#D44327] transition-all shadow-warm-sm active:scale-95 disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E95236]/40"
        >
          {isExporting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : hasDownloaded ? (
            <Check className="w-4 h-4 text-white" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          <span>{hasDownloaded ? 'ছবি ডাউনলোড হয়েছে!' : 'ছবি ডাউনলোড করুন'}</span>
        </button>

        {/* 2. Share with Friends */}
        <button
          type="button"
          onClick={handleShare}
          disabled={isExporting}
          aria-label="বন্ধুদের সঙ্গে শেয়ার করুন"
          className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-bold text-sm text-main-text bg-[#FFC857] hover:bg-[#f0ba4a] transition-all shadow-warm-sm active:scale-95 disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857]/40"
        >
          {isExporting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Share2 className="w-4 h-4" />
          )}
          <span>বন্ধুদের সঙ্গে শেয়ার করুন</span>
        </button>

        {/* 3. Copy Caption */}
        <button
          type="button"
          onClick={handleCopyCaption}
          disabled={isExporting}
          aria-label="ক্যাপশন কপি করুন"
          className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-bold text-sm text-main-text bg-page-bg hover:bg-[#E9D8CC]/50 border border-border-muted transition-all shadow-xs active:scale-95 disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
        >
          {hasCopiedCaption ? (
            <Check className="w-4 h-4 text-emerald-600" />
          ) : (
            <Copy className="w-4 h-4 text-main-text/70" />
          )}
          <span>{hasCopiedCaption ? 'ক্যাপশন কপি হয়েছে!' : 'ক্যাপশন কপি করুন'}</span>
        </button>
      </div>

      {/* Suggested Caption Preview Box */}
      <div className="rounded-2xl p-4 bg-page-bg border border-border-muted text-xs space-y-1.5">
        <div className="flex items-center justify-between text-main-text/60 font-semibold">
          <span>সোশ্যাল মিডিয়ার জন্য ব্যক্তিগত ক্যাপশন:</span>
          <button
            type="button"
            onClick={handleCopyCaption}
            className="text-[#E95236] hover:underline font-bold"
          >
            কপি করুন
          </button>
        </div>
        <p className="text-main-text/85 font-medium whitespace-pre-line leading-relaxed italic bg-card-surface p-2.5 rounded-xl border border-border-muted/50">
          {caption}
        </p>
      </div>

      {/* ============================================================== */}
      {/* Hidden Full-Size (1080x1350) Poster for Zero-Distortion Export */}
      {/* ============================================================== */}
      <div
        className="fixed -left-[9999px] top-0 pointer-events-none opacity-100 z-[-1] overflow-hidden"
        aria-hidden="true"
      >
        <div ref={exportPosterRef}>
          <OrderSharePoster
            orderCode={orderCode}
            items={items}
            totalBdt={totalBdt}
            riderJoke={riderJoke}
            customerName={customerName}
            foodieTitle={foodieTitle}
            area={area}
            id="order-share-poster-export-node"
          />
        </div>
      </div>
    </div>
  );
};

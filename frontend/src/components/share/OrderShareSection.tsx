import React, { useRef, useState, useEffect } from 'react';
import {
  Download,
  Share2,
  Check,
  Loader2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import {
  OrderSharePoster,
  type PosterOrderItem,
} from './OrderSharePoster';
import { FacebookPageCard } from './FacebookPageCard';
import {
  getPosterJoke,
  generatePosterCaption,
  downloadPosterPng,
  sharePosterFile,
  copyCaptionToClipboard,
  HEADLINE_VARIANTS,
  POSTER_THEMES,
  type PosterThemeId,
} from '../../utils/posterExport';
import { useToast } from '../../context/ToastContext';

export interface OrderShareSectionProps {
  orderCode: string;
  items: PosterOrderItem[];
  totalBdt: number;
  riderJoke?: string;
  pseudonym?: string;
  contributionAmount?: number;
  verifiedContributionAmount?: number;
  autoDownload?: boolean;
  className?: string;
}

export const OrderShareSection: React.FC<OrderShareSectionProps> = ({
  orderCode,
  items,
  totalBdt,
  riderJoke: providedRiderJoke,
  pseudonym = '',
  contributionAmount,
  verifiedContributionAmount,
  autoDownload = false,
  className = '',
}) => {
  const { showToast } = useToast();

  // Default liked theme + headline customization
  const [selectedTheme, setSelectedTheme] = useState<PosterThemeId>('spice');
  const [headlineIndex, setHeadlineIndex] = useState<number>(0);

  const selectedJoke = providedRiderJoke?.trim() || getPosterJoke(orderCode);
  const selectedHeadline = HEADLINE_VARIANTS[headlineIndex % HEADLINE_VARIANTS.length];
  const customerName = pseudonym;

  // Hidden full-size 1080x1350 DOM node reference for PNG export
  const exportPosterRef = useRef<HTMLDivElement>(null);

  // Visible preview container reference for responsive scaling
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number>(0.38);

  // Action states
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [hasDownloaded, setHasDownloaded] = useState<boolean>(false);
  const hasAutoDownloadedRef = useRef<boolean>(false);

  const firstItemName = items[0]?.food_name_bn || 'খাবার';

  // Dynamic social caption
  const caption = generatePosterCaption(
    firstItemName,
    selectedJoke,
    orderCode,
    customerName
  );

  // Calculate responsive scale factor for the preview
  useEffect(() => {
    const updateScale = () => {
      if (previewContainerRef.current) {
        const containerWidth = previewContainerRef.current.clientWidth;
        // Poster canvas width is 1080px. Scale = containerWidth / 1080
        const calculatedScale = Math.min(containerWidth / 1080, 0.46);
        setScale(calculatedScale);
      }
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  // Automatic download only once if triggered by order placement
  useEffect(() => {
    let triggerAuto = autoDownload;
    try {
      const pending = sessionStorage.getItem('pending_poster_autodownload');
      if (pending === orderCode) {
        triggerAuto = true;
        sessionStorage.removeItem('pending_poster_autodownload');
      }
    } catch {}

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

    const timer = setTimeout(async () => {
      if (!exportPosterRef.current) return;
      setIsExporting(true);
      try {
        await downloadPosterPng(exportPosterRef.current, orderCode);
        setHasDownloaded(true);
        showToast('আপনার অর্ডার পোস্টারটি স্বয়ংক্রিয়ভাবে ডাউনলোড হয়েছে!', 'success', 'ছবি প্রস্তুত');
        setTimeout(() => setHasDownloaded(false), 3500);
      } catch (err) {
        console.error('Auto download failed:', err);
      } finally {
        setIsExporting(false);
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [autoDownload, orderCode, showToast]);

  // 1. Download PNG Action
  const handleDownload = async () => {
    if (!exportPosterRef.current || isExporting) return;
    setIsExporting(true);
    setExportError(null);

    try {
      await downloadPosterPng(exportPosterRef.current, orderCode);
      setHasDownloaded(true);
      showToast('ছবি ডাউনলোড হয়েছে! এবার ফেসবুকে পোস্ট করুন।', 'success', 'ডাউনলোড সফল');
      setTimeout(() => setHasDownloaded(false), 3000);
    } catch (err) {
      console.error('Failed to download poster:', err);
      setExportError('পোস্টার ডাউনলোড করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
      showToast('পোস্টার তৈরি করা যায়নি। আবার চেষ্টা করুন।', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  // 2. Share Action (Web Share API or Fallback)
  const handleShare = async () => {
    if (!exportPosterRef.current || isExporting) return;
    setIsExporting(true);
    setExportError(null);

    try {
      const result = await sharePosterFile(exportPosterRef.current, orderCode, caption);

      if (result.shared) {
        showToast('পোস্টার সফলভাবে শেয়ার করা হয়েছে!', 'success');
      } else if (result.downloaded) {
        await copyCaptionToClipboard(caption);
        showToast(
          'ছবি ডাউনলোড হয়েছে এবং ক্যাপশন কপি হয়েছে! ফেসবুকে পোস্ট করুন।',
          'success',
          'শেয়ারিং প্রস্তুত'
        );
      }
    } catch (err) {
      console.error('Failed to share poster:', err);
      setExportError('শেয়ার করতে সমস্যা হয়েছে। ছবি ডাউনলোড করে নিন।');
      showToast('শেয়ার করতে সমস্যা হয়েছে। ছবি ডাউনলোড করে নিন।', 'error');
    } finally {
      setIsExporting(false);
    }
  };


  return (
    <div className={`space-y-6 ${className}`}>
      {/* ============================================================== */}
      {/* 1. Large, Prominent Poster Preview Container                   */}
      {/* ============================================================== */}
      <div className="flex flex-col items-center">
        <div
          ref={previewContainerRef}
          className="relative w-full max-w-[420px] sm:max-w-[460px] md:max-w-[480px] rounded-3xl overflow-hidden shadow-warm-lg border border-border-muted bg-[#FFF9F2]"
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
              headlineLine1={selectedHeadline.line1}
              headlineLine2={selectedHeadline.line2}
              customerName={customerName}
              theme={selectedTheme}
              contributionAmount={contributionAmount}
              verifiedContributionAmount={verifiedContributionAmount}
              hideAmount={false}
              id="order-share-poster-preview"
            />
          </div>

          {/* Loading Overlay during PNG rendering */}
          {isExporting && (
            <div className="absolute inset-0 bg-[#FFF9F2]/90 backdrop-blur-sm flex flex-col items-center justify-center gap-3 z-30">
              <Loader2 className="w-10 h-10 text-brand-primary animate-spin" />
              <p className="text-base font-bold text-main-text">
                ছবি তৈরি হচ্ছে...
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 1.5 Compact Theme & Headline Customizer                        */}
      {/* ============================================================== */}
      <div className="max-w-md sm:max-w-xl mx-auto">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {POSTER_THEMES.map((t) => {
            const isActive = selectedTheme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedTheme(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
                  isActive
                    ? 'bg-main-text text-white border-main-text shadow-warm-sm'
                    : 'bg-card-surface text-main-text border-border-muted hover:border-brand-primary/50'
                }`}
              >
                <span>{t.emoji}</span>
                <span>{t.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setHeadlineIndex((prev) => prev + 1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-page-bg border border-border-muted text-main-text hover:border-brand-primary/50 hover:text-brand-primary transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-brand-primary" />
            <span>হেডলাইন: {selectedHeadline.label}</span>
          </button>
        </div>
      </div>

      {/* Export Error Message with Retry */}
      {exportError && (
        <div className="max-w-xl mx-auto p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-center justify-between shadow-xs">
          <span>{exportError}</span>
          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center gap-1 font-bold underline hover:text-rose-900 ml-2 shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" /> আবার চেষ্টা করুন
          </button>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. Direct Sharing Actions & Privacy Toggle                     */}
      {/* ============================================================== */}
      <div className="max-w-md sm:max-w-xl mx-auto space-y-3.5">
        <div className="max-w-md mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Action 1: Download Image */}
          <button
            type="button"
            onClick={handleDownload}
            disabled={isExporting}
            className="flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl font-bold text-sm sm:text-base text-white bg-brand-primary hover:bg-brand-primary-hover transition-all shadow-warm-sm active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
          >
            {isExporting ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : hasDownloaded ? (
              <Check className="w-5 h-5 text-white" />
            ) : (
              <Download className="w-5 h-5" />
            )}
            <span>{hasDownloaded ? 'ছবি ডাউনলোড হয়েছে!' : 'ছবি ডাউনলোড করুন'}</span>
          </button>

          {/* Action 2: Share */}
          <button
            type="button"
            onClick={handleShare}
            disabled={isExporting}
            className="flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl font-bold text-sm sm:text-base text-main-text bg-brand-accent hover:bg-brand-accent-hover transition-all shadow-warm-sm active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
          >
            {isExporting ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Share2 className="w-5 h-5" />
            )}
            <span>শেয়ার করুন</span>
          </button>
        </div>

        {/* Facebook Sharing Guide Tip */}
        <p className="text-center text-xs text-main-text-muted">
          💡 ফেসবুকে শেয়ার করতে <strong>ছবি ডাউনলোড করুন</strong> অথবা সরাসরি <strong>শেয়ার</strong> করুন!
        </p>

        {/* Assaduzzaman Creator & Facebook Page Follow Card */}
        <div className="pt-1.5">
          <FacebookPageCard />
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. Hidden Full-Size (1080x1350) Poster for PNG Export Node     */}
      {/* ============================================================== */}
      <div
        className="fixed -left-[9999px] top-0 pointer-events-none opacity-100 z-[-1] overflow-hidden"
        style={{ width: '1080px', height: '1350px' }}
        aria-hidden="true"
      >
        <div ref={exportPosterRef} style={{ width: '1080px', height: '1350px' }}>
          <OrderSharePoster
            orderCode={orderCode}
            items={items}
            totalBdt={totalBdt}
            headlineLine1={selectedHeadline.line1}
            headlineLine2={selectedHeadline.line2}
            customerName={customerName}
            theme={selectedTheme}
            contributionAmount={contributionAmount}
            verifiedContributionAmount={verifiedContributionAmount}
            hideAmount={false}
            id="order-share-poster-export-node"
          />
        </div>
      </div>
    </div>
  );
};

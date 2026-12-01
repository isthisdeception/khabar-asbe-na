import React, { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { toBengaliNumber, formatPrice } from '../../utils/formatters';
import {
  formatShortOrderCode,
  type PosterThemeId,
} from '../../utils/posterExport';

export interface PosterOrderItem {
  food_name_bn: string;
  quantity: number;
  unit_price_bdt?: number;
  line_total_bdt?: number;
  image_url?: string;
}

export interface OrderSharePosterProps {
  orderCode: string;
  items: PosterOrderItem[];
  totalBdt: number;
  riderJoke?: string;
  headlineLine1?: string;
  headlineLine2?: string;
  customerName?: string;
  foodieTitle?: string;
  theme?: PosterThemeId;
  contributionAmount?: number;
  verifiedContributionAmount?: number;
  hideAmount?: boolean;
  id?: string;
}

interface ThemeTokens {
  canvasBackground: string;
  dotColor: string;
  outerBorder: string;
  outerShadow: string;
  cornerColor: string;
  ink: string;
  inkMuted: string;
  accent: string;
  brandIconBg: string;
  brandIconText: string;
  pillBg: string;
  pillBorder: string;
  cardBg: string;
  cardBorder: string;
  cardShadow: string;
  itemBg: string;
  itemBorder: string;
  indexBg: string;
  indexText: string;
  qtyBg: string;
  qtyText: string;
  priceBadgeBg: string;
  priceBadgeBorder: string;
  stampBg: string;
  stampBorder: string;
  stampText: string;
  riderBg: string;
  riderBorder: string;
  riderBadgeBg: string;
  riderBadgeText: string;
  riderLiveBg: string;
  riderLiveText: string;
  donationBg: string;
  donationBorder: string;
  donationShadow: string;
  donationIconBg: string;
  donationAmountBg: string;
  donationAmountBorder: string;
  donationAmountText: string;
  dividerColor: string;
  notchBg: string;
  barcodeColor: string;
  footerLinkColor: string;
}

const THEME_CONFIG: Record<PosterThemeId, ThemeTokens> = {
  classic: {
    canvasBackground: 'linear-gradient(160deg, #FFF9F2 0%, #FDF1E4 100%)',
    dotColor: 'rgba(29, 37, 32, 0.045)',
    outerBorder: '3px solid #DFCFC0',
    outerShadow: 'inset 0 0 0 4px #FFF9F2, inset 0 0 0 6px rgba(232, 93, 63, 0.12)',
    cornerColor: '#E85D3F',
    ink: '#1D2520',
    inkMuted: '#536058',
    accent: '#E85D3F',
    brandIconBg: '#E85D3F',
    brandIconText: '#FFFFFF',
    pillBg: '#FFFFFF',
    pillBorder: '#1D2520',
    cardBg: '#FFFFFF',
    cardBorder: '2px solid #E5D7C8',
    cardShadow: '0 14px 32px -12px rgba(29, 37, 32, 0.10)',
    itemBg: '#FFF9F2',
    itemBorder: '1.5px solid #EAE0D5',
    indexBg: '#1D2520',
    indexText: '#FFFFFF',
    qtyBg: 'rgba(232, 93, 63, 0.12)',
    qtyText: '#D44C2F',
    priceBadgeBg: 'rgba(255, 255, 255, 0.96)',
    priceBadgeBorder: '#E5D7C8',
    stampBg: 'rgba(254, 242, 242, 0.95)',
    stampBorder: '#DC2626',
    stampText: '#DC2626',
    riderBg: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)',
    riderBorder: '2px solid #F5C85B',
    riderBadgeBg: '#1D2520',
    riderBadgeText: '#F5C85B',
    riderLiveBg: '#E85D3F',
    riderLiveText: '#FFFFFF',
    donationBg: 'linear-gradient(90deg, #F0FDF4 0%, #DCFCE7 50%, #F0FDF4 100%)',
    donationBorder: '2px solid #6EE7B7',
    donationShadow: '0 14px 28px -10px rgba(16, 185, 129, 0.22)',
    donationIconBg: '#FFFFFF',
    donationAmountBg: '#FFFFFF',
    donationAmountBorder: '#34D399',
    donationAmountText: '#047857',
    dividerColor: '#D8C8B8',
    notchBg: '#F6EAE0',
    barcodeColor: '#1D2520',
    footerLinkColor: '#1877F2',
  },
  midnight: {
    canvasBackground: 'linear-gradient(155deg, #131916 0%, #1C2621 55%, #241915 100%)',
    dotColor: 'rgba(245, 200, 91, 0.065)',
    outerBorder: '3px solid rgba(245, 200, 91, 0.30)',
    outerShadow: 'inset 0 0 0 4px rgba(19, 25, 22, 0.9), inset 0 0 0 6px rgba(255, 112, 77, 0.14)',
    cornerColor: '#F5C85B',
    ink: '#F8F5F0',
    inkMuted: '#B8C4BC',
    accent: '#FF7857',
    brandIconBg: '#FF7857',
    brandIconText: '#FFFFFF',
    pillBg: '#232F29',
    pillBorder: '#F5C85B',
    cardBg: '#1E2823',
    cardBorder: '2px solid rgba(255, 255, 255, 0.13)',
    cardShadow: '0 18px 36px -12px rgba(0, 0, 0, 0.45)',
    itemBg: '#27342D',
    itemBorder: '1.5px solid rgba(255, 255, 255, 0.10)',
    indexBg: '#F5C85B',
    indexText: '#1D2520',
    qtyBg: 'rgba(255, 120, 87, 0.20)',
    qtyText: '#FF987E',
    priceBadgeBg: 'rgba(24, 32, 28, 0.96)',
    priceBadgeBorder: 'rgba(245, 200, 91, 0.45)',
    stampBg: 'rgba(127, 29, 29, 0.38)',
    stampBorder: '#F87171',
    stampText: '#FCA5A5',
    riderBg: 'linear-gradient(135deg, #2A2317 0%, #332717 100%)',
    riderBorder: '2px solid rgba(245, 200, 91, 0.45)',
    riderBadgeBg: '#F5C85B',
    riderBadgeText: '#1D2520',
    riderLiveBg: '#FF7857',
    riderLiveText: '#FFFFFF',
    donationBg: 'linear-gradient(90deg, #102B20 0%, #163C2D 50%, #102B20 100%)',
    donationBorder: '2px solid #34D399',
    donationShadow: '0 16px 32px -10px rgba(16, 185, 129, 0.25)',
    donationIconBg: '#1B4332',
    donationAmountBg: '#064E3B',
    donationAmountBorder: '#34D399',
    donationAmountText: '#A7F3D0',
    dividerColor: 'rgba(245, 200, 91, 0.32)',
    notchBg: '#121815',
    barcodeColor: '#E5E0D8',
    footerLinkColor: '#60A5FA',
  },
  spice: {
    canvasBackground: 'linear-gradient(155deg, #FFF5D6 0%, #FFE4B5 100%)',
    dotColor: 'rgba(29, 37, 32, 0.055)',
    outerBorder: '4px solid #1D2520',
    outerShadow: 'inset 0 0 0 5px #FFF5D6, inset 0 0 0 8px rgba(29, 37, 32, 0.14)',
    cornerColor: '#1D2520',
    ink: '#1D2520',
    inkMuted: '#414D46',
    accent: '#D94322',
    brandIconBg: '#1D2520',
    brandIconText: '#F5C85B',
    pillBg: '#FFFFFF',
    pillBorder: '#1D2520',
    cardBg: '#FFFFFF',
    cardBorder: '3px solid #1D2520',
    cardShadow: '7px 7px 0px #1D2520',
    itemBg: '#FFFDF7',
    itemBorder: '2px solid #1D2520',
    indexBg: '#E85D3F',
    indexText: '#FFFFFF',
    qtyBg: '#FEF3C7',
    qtyText: '#92400E',
    priceBadgeBg: '#FFFFFF',
    priceBadgeBorder: '#1D2520',
    stampBg: '#FFF1F2',
    stampBorder: '#DC2626',
    stampText: '#DC2626',
    riderBg: 'linear-gradient(135deg, #FFFDF7 0%, #FEF08A 100%)',
    riderBorder: '3px solid #1D2520',
    riderBadgeBg: '#1D2520',
    riderBadgeText: '#FFFFFF',
    riderLiveBg: '#DC2626',
    riderLiveText: '#FFFFFF',
    donationBg: 'linear-gradient(90deg, #DCFCE7 0%, #BBF7D0 100%)',
    donationBorder: '3px solid #1D2520',
    donationShadow: '6px 6px 0px #1D2520',
    donationIconBg: '#FFFFFF',
    donationAmountBg: '#FFFFFF',
    donationAmountBorder: '#1D2520',
    donationAmountText: '#047857',
    dividerColor: '#1D2520',
    notchBg: '#F9DCAC',
    barcodeColor: '#1D2520',
    footerLinkColor: '#1D4ED8',
  },
};

const BARCODE_BARS = [
  4, 2, 1, 3, 2, 1, 4, 1, 2, 3, 1, 2, 4, 2, 1, 3, 2, 1, 2, 4, 1, 3, 2, 1, 4, 2,
];

const FALLBACK_FOOD_IMAGE = '/images/foods/puran-dhaka-kacchi-biryani.jpg';

export const OrderSharePoster: React.FC<OrderSharePosterProps> = ({
  orderCode,
  items,
  totalBdt,
  headlineLine1 = 'অর্ডার কনফার্ম!',
  headlineLine2 = 'কিন্তু খাবার আসবে না! 💀',
  customerName,
  theme = 'spice',
  contributionAmount,
  verifiedContributionAmount,
  hideAmount = false,
  id = 'order-share-poster-export',
}) => {
  const tokens = THEME_CONFIG[theme] || THEME_CONFIG.spice;
  const primaryItem = items[0];
  const secondaryItem = items[1];
  const primaryImageUrl = primaryItem?.image_url;

  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const markFailed = (url?: string) => {
    if (!url) return;
    setFailedUrls((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  };

  const effectiveContribution = verifiedContributionAmount || contributionAmount || 0;
  const shortCode = formatShortOrderCode(orderCode);
  const totalItemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const displayItems = items.slice(0, 3);
  const remainingCount = items.length - displayItems.length;

  const displayName = customerName?.trim() || 'একজন আশাবাদী ভোজনরসিক';

  const heroSrc =
    primaryImageUrl && !failedUrls[primaryImageUrl]
      ? primaryImageUrl
      : FALLBACK_FOOD_IMAGE;
  const secondaryImageUrl = secondaryItem?.image_url;
  const showSecondaryThumb = Boolean(
    secondaryImageUrl && !failedUrls[secondaryImageUrl]
  );

  return (
    <div
      id={id}
      style={{
        width: '1080px',
        height: '1350px',
        minWidth: '1080px',
        minHeight: '1350px',
        background: tokens.canvasBackground,
        color: tokens.ink,
        fontFamily: '"Hind Siliguri", "Noto Sans Bengali", sans-serif',
      }}
      className="relative flex flex-col justify-between px-12 py-12 box-border overflow-hidden select-none"
    >
      {/* Subtle Paper Dot Texture */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(${tokens.dotColor} 1.75px, transparent 1.75px)`,
          backgroundSize: '24px 24px',
        }}
      />

      {/* Outer Decorative Ticket Border */}
      <div
        className="absolute inset-5 rounded-[40px] pointer-events-none"
        style={{
          border: tokens.outerBorder,
          boxShadow: tokens.outerShadow,
        }}
      />

      {/* Corner Accents */}
      <div
        className="absolute top-8 left-8 w-8 h-8 border-t-4 border-l-4 rounded-tl-xl pointer-events-none"
        style={{ borderColor: tokens.cornerColor }}
      />
      <div
        className="absolute top-8 right-8 w-8 h-8 border-t-4 border-r-4 rounded-tr-xl pointer-events-none"
        style={{ borderColor: tokens.cornerColor }}
      />
      <div
        className="absolute bottom-8 left-8 w-8 h-8 border-b-4 border-l-4 rounded-bl-xl pointer-events-none"
        style={{ borderColor: tokens.cornerColor }}
      />
      <div
        className="absolute bottom-8 right-8 w-8 h-8 border-b-4 border-r-4 rounded-br-xl pointer-events-none"
        style={{ borderColor: tokens.cornerColor }}
      />

      {/* ============================================================== */}
      {/* SECTION A: Brand Header & Ticket Metadata                      */}
      {/* ============================================================== */}
      <header
        className="relative z-10 flex items-center justify-between gap-4 pb-5"
        style={{ borderBottom: `2px dashed ${tokens.dividerColor}` }}
      >
        <div className="flex items-center gap-4 shrink-0">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-md shrink-0"
            style={{ backgroundColor: tokens.brandIconBg, color: tokens.brandIconText }}
          >
            <UtensilsCrossed className="w-9 h-9" />
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-black tracking-tight leading-snug whitespace-nowrap">
              খাবার আসবে না
            </h1>
            <p className="text-base font-bold leading-snug whitespace-nowrap" style={{ color: tokens.inkMuted }}>
              কাল্পনিক অর্ডারে বাস্তব মানবিকতা
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <span
              className="px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider whitespace-nowrap shrink-0"
              style={{
                backgroundColor: tokens.riderLiveBg,
                color: tokens.riderLiveText,
              }}
            >
              ⏳ রাইডার নিখোঁজ
            </span>
            <div
              className="flex items-center gap-1.5 px-3.5 py-1 rounded-full shadow-sm whitespace-nowrap shrink-0"
              style={{
                backgroundColor: tokens.cardBg,
                border: `1.5px solid ${tokens.dividerColor}`,
              }}
            >
              <span className="text-xs font-bold" style={{ color: tokens.inkMuted }}>
                রসিদ:
              </span>
              <span className="text-sm font-mono font-black">#{shortCode}</span>
            </div>
          </div>
          <span
            className="text-lg font-black font-mono tracking-tight whitespace-nowrap"
            style={{ color: tokens.accent }}
          >
            khabarasbena.site
          </span>
        </div>
      </header>

      {/* ============================================================== */}
      {/* SECTION B: Customer Pill, Headline & Rubber Stamp              */}
      {/* ============================================================== */}
      <section className="relative z-10 text-center py-2">
        {/* Customer Name Pill */}
        <div className="flex items-center justify-center mb-4">
          <div
            className="inline-flex items-center gap-2.5 px-7 py-2 rounded-full shadow-sm whitespace-nowrap"
            style={{
              backgroundColor: tokens.pillBg,
              border: `2.5px solid ${tokens.pillBorder}`,
            }}
          >
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: tokens.accent }}
            />
            <span className="text-base font-bold whitespace-nowrap" style={{ color: tokens.inkMuted }}>
              অর্ডারকারী:
            </span>
            <span
              className="text-xl font-black whitespace-nowrap max-w-[660px] truncate leading-normal py-0.5"
              style={{ color: tokens.accent }}
            >
              {displayName}
            </span>
          </div>
        </div>

        {/* Big Viral Headline + Rotated Rubber Stamp */}
        <div className="relative pt-1">
          <div
            className="absolute right-0 -top-3 px-4 py-1.5 rounded-xl font-black text-xs tracking-wide uppercase pointer-events-none shadow-sm whitespace-nowrap"
            style={{
              transform: 'rotate(7deg)',
              backgroundColor: tokens.stampBg,
              border: `2.5px dashed ${tokens.stampBorder}`,
              color: tokens.stampText,
            }}
          >
            🚫 ১০০% কাল্পনিক
          </div>

          <div className="space-y-1">
            <div className="text-4xl font-black tracking-tight leading-snug whitespace-nowrap">
              {headlineLine1}
            </div>
            <div
              className="text-5xl font-black tracking-tight leading-snug whitespace-nowrap"
              style={{ color: tokens.accent }}
            >
              {headlineLine2}
            </div>
          </div>
        </div>

        <p className="text-base font-bold pt-2 whitespace-nowrap" style={{ color: tokens.inkMuted }}>
          ধৈর্যের সর্বোচ্চ পরীক্ষায় অবতীর্ণ হওয়ার জন্য অভিনন্দন!
        </p>
      </section>

      {/* ============================================================== */}
      {/* SECTION C: Food Showcase & Detailed Receipt Box                */}
      {/* ============================================================== */}
      <section
        className="relative z-10 rounded-[28px] p-7"
        style={{
          backgroundColor: tokens.cardBg,
          border: tokens.cardBorder,
          boxShadow: tokens.cardShadow,
        }}
      >
        <div
          className="flex items-center justify-between gap-4 pb-3.5 mb-6"
          style={{ borderBottom: `1.5px solid ${tokens.dividerColor}` }}
        >
          <div className="flex items-center gap-2.5 shrink-0">
            <span
              className="w-9 h-9 rounded-full flex items-center justify-center text-base font-bold shrink-0"
              style={{ backgroundColor: '#F5C85B', color: '#1D2520' }}
            >
              🍽️
            </span>
            <h2 className="text-2xl font-black tracking-tight whitespace-nowrap">আজকের কাল্পনিক মেনু</h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className="px-4 py-1 rounded-full text-sm font-extrabold whitespace-nowrap"
              style={{
                backgroundColor: tokens.qtyBg,
                color: tokens.qtyText,
              }}
            >
              মোট {toBengaliNumber(totalItemCount)}টি আইটেম
            </span>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6 items-center">
          {/* Hero Dish Collage */}
          <div className="col-span-4 flex items-center justify-center">
            <div className="relative">
              <div
                className="w-56 h-56 rounded-3xl overflow-hidden relative shadow-md"
                style={{
                  border: `3px solid ${tokens.dividerColor}`,
                  backgroundColor: tokens.itemBg,
                }}
              >
                <img
                  src={heroSrc}
                  alt={primaryItem?.food_name_bn || 'খাবার'}
                  onError={() => markFailed(primaryImageUrl)}
                  crossOrigin="anonymous"
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0) 50%)',
                  }}
                />
                <div
                  className="absolute bottom-3 right-3 px-4 py-1.5 rounded-2xl text-right shadow-md whitespace-nowrap"
                  style={{
                    backgroundColor: tokens.priceBadgeBg,
                    border: `2px solid ${tokens.priceBadgeBorder}`,
                  }}
                >
                  <div
                    className="text-xs font-extrabold leading-tight whitespace-nowrap"
                    style={{ color: tokens.inkMuted }}
                  >
                    কাল্পনিক বিল
                  </div>
                  <div className="text-xl font-black mt-0.5 whitespace-nowrap" style={{ color: tokens.ink }}>
                    {formatPrice(totalBdt)}
                  </div>
                </div>
              </div>

              {/* Mini floating 2nd food card if multiple dishes ordered */}
              {showSecondaryThumb && secondaryImageUrl && (
                <div
                  className="absolute -top-2.5 -left-2.5 rounded-2xl overflow-hidden shadow-lg pointer-events-none"
                  style={{
                    width: '72px',
                    height: '72px',
                    transform: 'rotate(-7deg)',
                    border: `3px solid ${tokens.cardBg}`,
                    backgroundColor: tokens.itemBg,
                  }}
                >
                  <img
                    src={secondaryImageUrl}
                    alt={secondaryItem?.food_name_bn || 'খাবার'}
                    onError={() => markFailed(secondaryImageUrl)}
                    crossOrigin="anonymous"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Right: Food Items with Thumbnails + Reality Stats */}
          <div className="col-span-8 flex flex-col justify-center space-y-3">
            {displayItems.map((item, idx) => (
              <div
                key={`${item.food_name_bn}-${idx}`}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl"
                style={{
                  backgroundColor: tokens.itemBg,
                  border: tokens.itemBorder,
                }}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.food_name_bn}
                      crossOrigin="anonymous"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      className="w-11 h-11 rounded-xl object-cover shrink-0 border border-black/10"
                    />
                  ) : (
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black shrink-0"
                      style={{
                        backgroundColor: tokens.indexBg,
                        color: tokens.indexText,
                      }}
                    >
                      {toBengaliNumber(idx + 1)}
                    </span>
                  )}
                  <span className="text-base font-extrabold leading-normal truncate py-1">
                    {item.food_name_bn}
                  </span>
                </div>

                <span
                  className="px-3 py-1 rounded-xl text-sm font-black shrink-0 whitespace-nowrap"
                  style={{
                    backgroundColor: tokens.qtyBg,
                    color: tokens.qtyText,
                  }}
                >
                  × {toBengaliNumber(item.quantity)}
                </span>
              </div>
            ))}

            {remainingCount > 0 && (
              <p className="text-sm font-extrabold pl-1 whitespace-nowrap" style={{ color: tokens.accent }}>
                + আরও {toBengaliNumber(remainingCount)}টি কাল্পনিক খাবার তালিকায় রয়েছে
              </p>
            )}

            {/* Reality Status Grid */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div
                className="px-4 py-2.5 rounded-2xl"
                style={{
                  backgroundColor: tokens.itemBg,
                  border: tokens.itemBorder,
                }}
              >
                <span className="text-xs font-bold block whitespace-nowrap" style={{ color: tokens.inkMuted }}>
                  ডেলিভারির সম্ভাবনা:
                </span>
                <span className="text-base font-black whitespace-nowrap" style={{ color: tokens.accent }}>
                  ০% (অনিশ্চিত জ্যাম)
                </span>
              </div>

              <div
                className="px-4 py-2.5 rounded-2xl"
                style={{
                  backgroundColor: tokens.itemBg,
                  border: tokens.itemBorder,
                }}
              >
                <span className="text-xs font-bold block whitespace-nowrap" style={{ color: tokens.inkMuted }}>
                  পকেট থেকে খরচ:
                </span>
                <span className="text-base font-black whitespace-nowrap">৳০ (সম্পূর্ণ ফ্রি!)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION E: Creator Food Fund Contribution Banner               */}
      {/* ============================================================== */}
      <section
        className="relative z-10 flex items-center justify-between gap-4 px-7 py-5 rounded-[28px]"
        style={{
          background: tokens.donationBg,
          border: tokens.donationBorder,
          boxShadow: tokens.donationShadow,
        }}
      >
        <div className="flex items-center gap-4 min-w-0">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shrink-0 shadow-sm"
            style={{
              backgroundColor: tokens.donationIconBg,
              border: `2px solid ${tokens.donationAmountBorder}`,
            }}
          >
            💚
          </div>
          <div className="space-y-1.5">
            <p className="text-lg font-black leading-snug whitespace-nowrap">
              এই ফান অর্ডারের জন্য খাদ্য তহবিলে
            </p>
            <div className="flex items-center gap-3">
              <span
                className="text-2xl font-black px-4 py-0.5 rounded-xl font-mono shadow-sm whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: tokens.donationAmountBg,
                  border: `2px solid ${tokens.donationAmountBorder}`,
                  color: tokens.donationAmountText,
                }}
              >
                {hideAmount
                  ? '৳***'
                  : effectiveContribution > 0
                  ? `+৳${toBengaliNumber(effectiveContribution)}`
                  : '+০.০৫ ৳'}
              </span>
              <span className="text-lg font-black leading-snug whitespace-nowrap">অনুদান জমা হয়েছে!</span>
            </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div
            className="inline-block px-4 py-2 rounded-xl text-xs font-extrabold leading-snug"
            style={{
              backgroundColor: tokens.donationAmountBg,
              border: `1.5px solid ${tokens.donationAmountBorder}`,
              color: tokens.donationAmountText,
            }}
          >
            <span className="block whitespace-nowrap">একদিকে হাসি,</span>
            <span className="block whitespace-nowrap">অন্যদিকে একমুঠো আহার ❤️</span>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION F: Perforated Ticket Stub & Barcode Footer             */}
      {/* ============================================================== */}
      <footer className="relative z-10 pt-4">
        {/* Perforated Tear Line with Ticket Notches */}
        <div className="relative flex items-center mb-3.5">
          <div
            className="w-7 h-7 rounded-full -ml-14 shrink-0"
            style={{
              backgroundColor: tokens.notchBg,
              borderRight: `2px solid ${tokens.dividerColor}`,
            }}
          />
          <div
            className="flex-1 mx-2"
            style={{ borderTop: `2px dashed ${tokens.dividerColor}` }}
          />
          <div
            className="w-7 h-7 rounded-full -mr-14 shrink-0"
            style={{
              backgroundColor: tokens.notchBg,
              borderLeft: `2px solid ${tokens.dividerColor}`,
            }}
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          {/* Decorative Receipt Barcode */}
          <div className="flex items-end gap-[3px] h-10 opacity-85 shrink-0" aria-hidden="true">
            {BARCODE_BARS.map((barWidth, i) => (
              <span
                key={i}
                style={{
                  width: `${barWidth * 2}px`,
                  height: i % 5 === 0 ? '40px' : '34px',
                  backgroundColor: tokens.barcodeColor,
                  borderRadius: '1px',
                }}
              />
            ))}
          </div>

          <div className="text-center flex-1 min-w-0">
            <p className="text-2xl font-black leading-snug mb-1 whitespace-nowrap">
              “ক্ষুধা সত্যি, অর্ডার কাল্পনিক!”
            </p>
            <div className="flex items-center justify-center gap-2.5 text-base font-bold font-mono whitespace-nowrap">
              <span style={{ color: tokens.accent }}>khabarasbena.site</span>
              <span style={{ color: tokens.inkMuted }}>•</span>
              <span style={{ color: tokens.footerLinkColor }}>fb.com/me.assaduzzaman</span>
            </div>
          </div>

          <div
            className="px-3.5 py-1.5 rounded-xl font-mono text-xs font-extrabold text-right shrink-0 whitespace-nowrap"
            style={{
              border: `1.5px solid ${tokens.dividerColor}`,
              color: tokens.inkMuted,
            }}
          >
            ORDER TICKET
            <div className="text-sm font-black" style={{ color: tokens.ink }}>
              #{shortCode}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

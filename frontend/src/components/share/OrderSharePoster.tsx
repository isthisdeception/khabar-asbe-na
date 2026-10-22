import React, { useState } from 'react';
import { UtensilsCrossed, AlertCircle } from 'lucide-react';
import { toBengaliNumber, formatPrice } from '../../utils/formatters';
import { formatShortOrderCode } from '../../utils/posterExport';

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
  riderJoke: string;
  headlineLine1?: string;
  headlineLine2?: string;
  customerName?: string;
  contributionAmount?: number;
  verifiedContributionAmount?: number;
  id?: string;
}

export const OrderSharePoster: React.FC<OrderSharePosterProps> = ({
  orderCode,
  items,
  totalBdt,
  riderJoke,
  headlineLine1 = 'অর্ডার কনফার্ম!',
  headlineLine2 = 'কিন্তু খাবার আসবে না! 💀',
  customerName,
  contributionAmount,
  verifiedContributionAmount,
  id = 'order-share-poster-export',
}) => {
  const [imageError, setImageError] = useState(false);

  const effectiveContribution = verifiedContributionAmount || contributionAmount || 0;
  const shortCode = formatShortOrderCode(orderCode);
  const totalItemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  // Take top items for clean, balanced display
  const displayItems = items.slice(0, 3);
  const remainingCount = items.length - displayItems.length;

  // Primary food item & image
  const primaryItem = items[0];
  const primaryImageUrl = primaryItem?.image_url;
  const displayName = customerName?.trim() || '';

  return (
    <div
      id={id}
      style={{
        width: '1080px',
        height: '1350px',
        minWidth: '1080px',
        minHeight: '1350px',
        backgroundColor: '#FFF9F2',
        color: '#1D2520',
        fontFamily: '"Hind Siliguri", "Noto Sans Bengali", sans-serif',
      }}
      className="relative flex flex-col justify-between p-12 box-border overflow-hidden select-none"
    >
      {/* Decorative Outer Border Frame */}
      <div
        className="absolute inset-5 rounded-[44px] pointer-events-none"
        style={{
          border: '3px solid #E8DFD5',
          boxShadow: 'inset 0 0 0 4px #FFF9F2, inset 0 0 0 6px rgba(232, 93, 63, 0.08)',
        }}
      />

      {/* Decorative Corner Accents */}
      <div className="absolute top-8 left-8 w-7 h-7 border-t-4 border-l-4 rounded-tl-xl border-[#E85D3F]" />
      <div className="absolute top-8 right-8 w-7 h-7 border-t-4 border-r-4 rounded-tr-xl border-[#E85D3F]" />
      <div className="absolute bottom-8 left-8 w-7 h-7 border-b-4 border-l-4 rounded-bl-xl border-[#E85D3F]" />
      <div className="absolute bottom-8 right-8 w-7 h-7 border-b-4 border-r-4 rounded-br-xl border-[#E85D3F]" />

      {/* ============================================================== */}
      {/* SECTION A: Brand Header                                        */}
      {/* ============================================================== */}
      <header className="relative z-10 flex items-center justify-between pb-5 border-b border-[#E8DFD5]">
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-md"
            style={{ backgroundColor: '#E85D3F' }}
          >
            <UtensilsCrossed className="w-9 h-9" />
          </div>
          <div>
            <h1 className="text-4xl font-black tracking-tight text-[#1D2520] leading-none mb-1">
              খাবার আসবে না
            </h1>
            <p className="text-xl font-semibold text-[#1D2520]/75">
              অর্ডার আপনার, হতাশা আমাদের!
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <span
            className="px-4 py-1.5 rounded-full text-base font-bold tracking-wide shadow-2xs"
            style={{ backgroundColor: '#F5C85B', color: '#1D2520' }}
          >
            ১০০% কাল্পনিক ফুড ডেলিভারি
          </span>
          <span className="text-sm font-bold text-[#E85D3F] font-mono tracking-wider">
            khabarasbena.com
          </span>
        </div>
      </header>

      {/* ============================================================== */}
      {/* SECTION B: Main Meme Headline                                  */}
      {/* ============================================================== */}
      <section className="relative z-10 my-2 text-center space-y-1">
        {displayName && (
          <div className="inline-flex items-center gap-2.5 px-6 py-2 rounded-full bg-white border-2 border-[#1D2520] shadow-sm mb-2 text-sm font-extrabold text-[#1D2520]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E85D3F] animate-pulse" />
            <span className="text-[#1D2520]/75 font-bold">অর্ডার করেছেন:</span>
            <span className="text-[#E85D3F] font-black text-lg">{displayName}</span>
          </div>
        )}

        <div className="space-y-0.5">
          <div className="text-5xl font-black tracking-tight text-[#1D2520]">
            {headlineLine1}
          </div>
          <div className="text-6xl font-black tracking-tight text-[#E85D3F]">
            {headlineLine2}
          </div>
        </div>

        <p className="text-base font-semibold text-[#1D2520]/65 pt-1">
          ধৈর্যের সর্বোচ্চ পরীক্ষায় অবতীর্ণ হওয়ার জন্য অভিনন্দন!
        </p>
      </section>

      {/* ============================================================== */}
      {/* SECTION C: Actual Food Order & Hero Visual                     */}
      {/* ============================================================== */}
      <section
        className="relative z-10 rounded-3xl p-6 shadow-sm"
        style={{
          backgroundColor: '#FFFFFF',
          border: '2px solid #E8DFD5',
        }}
      >
        <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-[#E8DFD5]">
          <div className="flex items-center gap-2.5">
            <span
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
              style={{ backgroundColor: '#F5C85B', color: '#1D2520' }}
            >
              🍽️
            </span>
            <h2 className="text-2xl font-black text-[#1D2520]">
              আজকের কাল্পনিক মেনু
            </h2>
          </div>

          <span
            className="px-4 py-1 rounded-full text-sm font-bold"
            style={{
              backgroundColor: '#FFF9F2',
              color: '#E85D3F',
              border: '1px solid #E8DFD5',
            }}
          >
            মোট {toBengaliNumber(totalItemCount)}টি আইটেম
          </span>
        </div>

        <div className="grid grid-cols-12 gap-6 items-center">
          {/* Hero Food Photography */}
          <div className="col-span-5 flex items-center justify-center">
            <div
              className="w-52 h-52 rounded-2xl overflow-hidden relative border-2 shadow-sm bg-[#FFF9F2]"
              style={{ borderColor: '#E8DFD5' }}
            >
              <img
                src={
                  !imageError && primaryImageUrl
                    ? primaryImageUrl
                    : '/dhaka_kacchi_biryani.jpg'
                }
                alt={primaryItem?.food_name_bn || 'খাবার'}
                onError={() => setImageError(true)}
                crossOrigin="anonymous"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-2.5 right-2.5 px-3 py-1 rounded-xl bg-white/95 backdrop-blur-md border border-[#E8DFD5] text-right shadow-xs">
                <div className="text-[10px] font-bold text-[#1D2520]/60 leading-none">
                  কাল্পনিক মূল্য
                </div>
                <div className="text-sm font-black text-[#1D2520] mt-0.5">
                  {formatPrice(totalBdt)}
                </div>
              </div>
            </div>
          </div>

          {/* Ordered Food Items List & Status Chips */}
          <div className="col-span-7 flex flex-col justify-center space-y-2.5">
            {displayItems.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 rounded-xl"
                style={{ backgroundColor: '#FFF9F2', border: '1px solid #E8DFD5' }}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black text-white"
                    style={{ backgroundColor: '#1D2520' }}
                  >
                    {toBengaliNumber(idx + 1)}
                  </span>
                  <span className="text-lg font-bold text-[#1D2520]">
                    {item.food_name_bn}
                  </span>
                </div>
                <span
                  className="px-2.5 py-0.5 rounded-lg text-sm font-extrabold"
                  style={{ backgroundColor: 'rgba(232, 93, 63, 0.1)', color: '#E85D3F' }}
                >
                  × {toBengaliNumber(item.quantity)}
                </span>
              </div>
            ))}

            {remainingCount > 0 && (
              <p className="text-xs font-bold text-[#1D2520]/70 pl-2">
                + আরও {toBengaliNumber(remainingCount)}টি কাল্পনিক খাবার তালিকায় রয়েছে
              </p>
            )}

            {/* Simulation Status Badges */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="p-2.5 rounded-xl bg-[#FFF9F2] border border-[#E8DFD5] text-xs">
                <span className="text-[#1D2520]/60 font-semibold block">ডেলিভারির সম্ভাবনা:</span>
                <span className="font-extrabold text-[#E85D3F]">০% (অনন্তকাল অপেক্ষা)</span>
              </div>
              {effectiveContribution > 0 ? (
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs">
                  <span className="text-emerald-900/80 font-bold block">মানবতায় অনুদান:</span>
                  <span className="font-black text-emerald-700 text-sm">
                    ৳{toBengaliNumber(effectiveContribution)} 💚
                  </span>
                </div>
              ) : (
                <div className="p-2.5 rounded-xl bg-[#FFF9F2] border border-[#E8DFD5] text-xs">
                  <span className="text-[#1D2520]/60 font-semibold block">পরিশোধিত অর্থ:</span>
                  <span className="font-extrabold text-[#1D2520]">৳০ (সম্পূর্ণ ফ্রি)</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION D: Relatable Funny Delivery Excuse & Motifs             */}
      {/* ============================================================== */}
      <section
        className="relative z-10 rounded-3xl p-5 shadow-sm"
        style={{
          backgroundColor: '#FFFFFF',
          border: '2px solid #1D2520',
        }}
      >
        <div className="grid grid-cols-12 gap-5 items-center">
          {/* Stylized Dhaka Delivery Detour Route Illustration */}
          <div className="col-span-4 flex items-center justify-center">
            <svg
              viewBox="0 0 240 130"
              className="w-full h-24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Dotted Detour Route */}
              <path
                d="M 20 90 Q 60 30 100 70 T 170 50 Q 210 100 220 40"
                stroke="#E85D3F"
                strokeWidth="4"
                strokeDasharray="6 6"
              />

              {/* Start: Kitchen */}
              <circle cx="20" cy="90" r="10" fill="#1D2520" />
              <text x="20" y="115" fontSize="11" fontWeight="bold" fill="#1D2520" textAnchor="middle">
                রান্নাঘর
              </text>

              {/* Detour: Tea Stall */}
              <circle cx="100" cy="70" r="14" fill="#F5C85B" />
              <text x="100" y="75" fontSize="14" textAnchor="middle">☕</text>
              <text x="100" y="98" fontSize="10" fontWeight="bold" fill="#1D2520" textAnchor="middle">
                টং দোকান
              </text>

              {/* Traffic Jam Signal */}
              <rect x="155" y="25" width="16" height="34" rx="4" fill="#1D2520" />
              <circle cx="163" cy="35" r="4" fill="#E85D3F" />
              <circle cx="163" cy="47" r="4" fill="#F5C85B" opacity="0.4" />
              <text x="163" y="72" fontSize="10" fontWeight="bold" fill="#E85D3F" textAnchor="middle">
                জ্যাম ৯৯৯ মি.
              </text>

              {/* Rider on Bike */}
              <g transform="translate(60, 38)">
                <circle cx="12" cy="14" r="12" fill="#E85D3F" />
                <text x="12" y="19" fontSize="14" textAnchor="middle">🛵</text>
              </g>

              {/* Destination Point */}
              <circle cx="220" cy="40" r="12" fill="#E8DFD5" stroke="#1D2520" strokeWidth="2" />
              <text x="220" y="45" fontSize="12" fontWeight="bold" fill="#1D2520" textAnchor="middle">
                ?
              </text>
              <text x="220" y="66" fontSize="10" fontWeight="bold" fill="#1D2520" textAnchor="middle">
                আপনার বাসা
              </text>
            </svg>
          </div>

          {/* Delivery Excuse Speech Callout */}
          <div className="col-span-8 flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xl">🛵</span>
              <span className="text-xs font-black uppercase tracking-wider text-[#E85D3F]">
                রাইডারের লাইভ বার্তা
              </span>
            </div>
            <p className="text-2xl font-black text-[#1D2520] leading-snug">
              “{riderJoke}”
            </p>
            <p className="text-xs font-semibold text-[#1D2520]/60 mt-1">
              ম্যাপে দেখাচ্ছে ২ মিনিট • কিন্তু বাস্তব দূরত্ব অনন্তকাল!
            </p>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION E: Inspiring Proud Donor Banner or Free Order Badge     */}
      {/* ============================================================== */}
      {effectiveContribution > 0 ? (
        <div className="relative z-10 flex items-center justify-between p-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-emerald-500/10 to-amber-500/15 border-2 border-emerald-600/40 shadow-xs">
          <div className="flex items-center gap-3.5">
            <span className="text-3xl">💚</span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-emerald-800 uppercase tracking-wider">
                  {verifiedContributionAmount ? 'যাচাইকৃত অনুদান' : 'মানবিক সহায়তায় অবদান'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-black shadow-2xs">
                  গর্বিত দাতা 🌟
                </span>
              </div>
              <p className="text-base font-black text-[#1D2520] mt-0.5">
                {displayName ? `${displayName} ` : ''}অনাহারীদের খাবারের তহবিলে <span className="text-emerald-700 font-black text-lg">৳{toBengaliNumber(effectiveContribution)}</span> অনুদান দিয়েছেন!
              </p>
            </div>
          </div>
          <div className="text-right text-xs font-bold text-[#1D2520]/75 pl-4 border-l border-emerald-600/30 shrink-0">
            <span className="block text-[#1D2520]/60">খাবার কাল্পনিক হলেও</span>
            <strong className="text-emerald-800 text-sm font-black">পাশে দাঁড়ানো বাস্তব!</strong>
          </div>
        </div>
      ) : (
        <div className="relative z-10 flex items-center justify-between px-6 py-2.5 rounded-2xl bg-[#FFF9F2] border border-[#E8DFD5] text-xs font-bold text-[#1D2520]/80">
          <div className="flex items-center gap-2">
            <span className="text-base">💸</span>
            <span>কাল্পনিক খাবারে কোনো টাকা খরচ হয়নি — <strong>১০০% ফ্রি বিনোদন!</strong></span>
          </div>
          <span className="px-3 py-1 rounded-xl bg-white border border-[#E8DFD5] text-[#E85D3F] font-black font-mono">
            খরচ: ৳০ (ফ্রি)
          </span>
        </div>
      )}

      {/* ============================================================== */}
      {/* SECTION F: Footer                                              */}
      {/* ============================================================== */}
      <footer className="relative z-10 flex items-center justify-between pt-4 border-t border-[#E8DFD5]">
        <div>
          <p className="text-2xl font-black text-[#1D2520] leading-none mb-1">
            “ক্ষুধা সত্যি, অর্ডার কাল্পনিক!”
          </p>
          <p className="text-base font-bold text-[#E85D3F] font-mono">
            khabarasbena.com
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono font-bold text-[#1D2520]/60 bg-white px-3 py-1 rounded-xl border border-[#E8DFD5]">
            #{shortCode}
          </span>

          <div
            className="flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-bold"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E8DFD5',
              color: '#1D2520',
            }}
          >
            <AlertCircle className="w-4 h-4 text-[#E85D3F]" />
            <span>শুধুই মজা · বাস্তবে খাবার ডেলিভারি হয় না</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

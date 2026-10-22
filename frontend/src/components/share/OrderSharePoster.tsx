import React, { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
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
  riderJoke?: string;
  headlineLine1?: string;
  headlineLine2?: string;
  customerName?: string;
  contributionAmount?: number;
  verifiedContributionAmount?: number;
  hideAmount?: boolean;
  id?: string;
}

export const OrderSharePoster: React.FC<OrderSharePosterProps> = ({
  orderCode,
  items,
  totalBdt,
  headlineLine1 = 'অর্ডার কনফার্ম!',
  headlineLine2 = 'কিন্তু খাবার আসবে না! 💀',
  customerName,
  contributionAmount,
  verifiedContributionAmount,
  hideAmount = false,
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
          <div className="flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white border border-[#E8DFD5] shadow-2xs">
            <span className="text-xs font-bold text-[#1D2520]/60">অর্ডার আইডি:</span>
            <span className="text-sm font-mono font-black text-[#1D2520]">
              #{shortCode}
            </span>
          </div>
          <span className="text-xl font-black text-[#E85D3F] font-mono tracking-tight">
            khabarasbena.com
          </span>
        </div>
      </header>

      {/* ============================================================== */}
      {/* SECTION B: Main Meme Headline                                  */}
      {/* ============================================================== */}
      <section className="relative z-10 my-2 text-center space-y-1">
        {displayName && (
          <div className="inline-flex items-center gap-3 px-8 py-2.5 rounded-full bg-white border-[3px] border-[#1D2520] shadow-warm-sm mb-3">
            <span className="w-3 h-3 rounded-full bg-[#E85D3F] animate-pulse shrink-0" />
            <span className="text-lg font-black text-[#1D2520]/80 tracking-tight">
              অর্ডার করেছেন:
            </span>
            <span className="text-2xl font-black text-[#E85D3F] tracking-tight">
              {displayName}
            </span>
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
              <div className="p-2.5 rounded-xl bg-[#FFF9F2] border border-[#E8DFD5] text-xs">
                <span className="text-[#1D2520]/60 font-semibold block">পরিশোধিত অর্থ:</span>
                <span className="font-extrabold text-[#1D2520]">৳০ (সম্পূর্ণ ফ্রি)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION D: Inspiring Proud Donor Banner or Free Order Badge     */}
      {/* ============================================================== */}
      {effectiveContribution > 0 || hideAmount ? (
        <div
          className="relative z-10 flex items-center justify-between p-8 px-10 rounded-[36px]"
          style={{
            background: 'linear-gradient(135deg, #F0FDF4 0%, #ECFDF5 50%, #DCFCE7 100%)',
            border: '2.5px solid #86EFAC',
            boxShadow: '0 16px 36px -10px rgba(16, 185, 129, 0.22), 0 6px 14px -4px rgba(16, 185, 129, 0.12)',
            color: '#1D2520',
          }}
        >
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-3xl bg-white border-2 border-[#86EFAC] flex items-center justify-center text-4xl shrink-0 shadow-sm">
              💚
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-black text-[#1D2520] leading-snug tracking-tight">
                এই অর্ডারের সাথে আপনি মানুষের খাবারের জন্য
              </p>
              <div className="flex items-center gap-2.5 pt-0.5">
                <span className="text-[#047857] text-3xl font-black bg-[#DCFCE7] px-4 py-0.5 rounded-2xl border-2 border-[#86EFAC] shadow-2xs font-mono">
                  {hideAmount ? '৳***' : `৳${toBengaliNumber(effectiveContribution)}`}
                </span>
                <span className="text-2xl font-black text-[#1D2520]">
                  অবদান রেখেছেন!
                </span>
              </div>
            </div>
          </div>
          <div className="text-right text-xs font-bold text-[#1D2520] pl-7 border-l-2 border-[#86EFAC] shrink-0 hidden sm:block">
            <span className="block text-[#065F46]/80 text-xs font-medium">খাবার কাল্পনিক হলেও</span>
            <strong className="text-[#047857] text-xl font-black tracking-wide block mt-1">
              পাশে দাঁড়ানো বাস্তব!
            </strong>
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
      <footer className="relative z-10 flex flex-col items-center justify-center text-center pt-4 border-t border-[#E8DFD5]">
        <p className="text-2xl font-black text-[#1D2520] leading-none mb-1">
          “ক্ষুধা সত্যি, অর্ডার কাল্পনিক!”
        </p>
        <p className="text-base font-bold text-[#E85D3F] font-mono">
          khabarasbena.com
        </p>
      </footer>
    </div>
  );
};

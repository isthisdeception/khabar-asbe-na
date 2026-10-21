import React, { useState } from 'react';
import { UtensilsCrossed, AlertCircle, Award, MapPin } from 'lucide-react';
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
  customerName?: string;
  foodieTitle?: string;
  area?: string;
  id?: string;
}

export const OrderSharePoster: React.FC<OrderSharePosterProps> = ({
  orderCode,
  items,
  totalBdt,
  riderJoke,
  customerName,
  foodieTitle = 'প্রধান আশাবাদী খাদক 👑',
  area,
  id = 'order-share-poster-export',
}) => {
  const [imageError, setImageError] = useState(false);

  const shortCode = formatShortOrderCode(orderCode);
  const totalItemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  // Safe slice of items (max 3 for clean visual layout)
  const displayItems = items.slice(0, 3);
  const remainingCount = items.length - displayItems.length;

  // Primary food item for visual highlight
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
        backgroundColor: '#FFF8F0',
        color: '#292521',
        fontFamily: '"Hind Siliguri", "Noto Sans Bengali", sans-serif',
      }}
      className="relative flex flex-col justify-between p-12 box-border overflow-hidden select-none"
    >
      {/* Decorative Warm Border Frame */}
      <div
        className="absolute inset-5 rounded-[40px] pointer-events-none"
        style={{
          border: '3px solid #E9D8CC',
          boxShadow: 'inset 0 0 0 4px #FFF8F0, inset 0 0 0 6px #E9523615',
        }}
      />

      {/* Decorative Corner Accents */}
      <div className="absolute top-8 left-8 w-6 h-6 border-t-4 border-l-4 rounded-tl-lg border-[#E95236]" />
      <div className="absolute top-8 right-8 w-6 h-6 border-t-4 border-r-4 rounded-tr-lg border-[#E95236]" />
      <div className="absolute bottom-8 left-8 w-6 h-6 border-b-4 border-l-4 rounded-bl-lg border-[#E95236]" />
      <div className="absolute bottom-8 right-8 w-6 h-6 border-b-4 border-r-4 rounded-br-lg border-[#E95236]" />

      {/* ============================================================== */}
      {/* SECTION A: Brand Header                                        */}
      {/* ============================================================== */}
      <header className="relative z-10 flex items-center justify-between pb-5 border-b border-[#E9D8CC]">
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-md"
            style={{ backgroundColor: '#E95236' }}
          >
            <UtensilsCrossed className="w-9 h-9" />
          </div>
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-[#292521] leading-none mb-1">
              খাবার আসবে না
            </h1>
            <p className="text-xl font-medium text-[#292521]/75">
              অর্ডার আপনার, হতাশা আমাদের!
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <span
            className="px-4 py-1.5 rounded-full text-base font-bold tracking-wide shadow-2xs"
            style={{ backgroundColor: '#FFC857', color: '#292521' }}
          >
            কাল্পনিক ফুড সিমুলেটর
          </span>
          <span className="text-sm font-semibold text-[#292521]/60 tracking-wider">
            khabarasbena.com
          </span>
        </div>
      </header>

      {/* ============================================================== */}
      {/* SECTION B: Main Headline & Personalized Recipient Badge        */}
      {/* ============================================================== */}
      <section className="relative z-10 my-3 text-center">
        {/* Personalized Recipient Pill */}
        <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-[#FFFFFF] border-2 border-[#E9D8CC] shadow-xs mb-3">
          <div className="flex items-center gap-1.5">
            <span className="text-lg">👤</span>
            <span className="text-lg font-bold text-[#292521]/70">ভোজনরসিক:</span>
            <span className="text-2xl font-black text-[#E95236]">
              {displayName || 'বিশেষ খাদক'}
            </span>
          </div>

          <span className="w-1.5 h-1.5 rounded-full bg-[#E9D8CC]" />

          <div className="flex items-center gap-1.5">
            <Award className="w-4 h-4 text-[#FFC857]" />
            <span className="text-base font-extrabold text-[#292521]">
              {foodieTitle}
            </span>
          </div>
        </div>

        <p className="text-3xl font-bold text-[#292521]/80 mb-2">
          {displayName ? `${displayName} অর্ডারটা তো দিলেন…` : 'অর্ডারটা তো করেছেন…'}
        </p>

        <div className="inline-flex items-center justify-center flex-wrap gap-4">
          <span className="text-6xl font-black tracking-tight text-[#292521]">
            কিন্তু খাবার
          </span>
          {/* Sticker Banner for "আসবে না!" */}
          <div
            className="inline-flex items-center gap-2 px-8 py-3 rounded-2xl shadow-xl transform -rotate-2"
            style={{
              backgroundColor: '#E95236',
              boxShadow: '0 12px 24px rgba(233, 82, 54, 0.35), 0 4px 0 #B9321A',
            }}
          >
            <span className="text-6xl font-black text-white tracking-wide">
              আসবে না!
            </span>
            <span className="text-5xl">💀</span>
          </div>
        </div>
        <p className="mt-2.5 text-base font-semibold text-[#292521]/65">
          ধৈর্যের সর্বোচ্চ পরীক্ষায় অবতীর্ণ হওয়ার জন্য অভিনন্দন!
        </p>
      </section>

      {/* ============================================================== */}
      {/* SECTION C: The User's Actual Food Order & Personal Stats      */}
      {/* ============================================================== */}
      <section
        className="relative z-10 rounded-3xl p-6 shadow-md"
        style={{
          backgroundColor: '#FFFFFF',
          border: '2px solid #E9D8CC',
        }}
      >
        <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-[#E9D8CC]/80">
          <div className="flex items-center gap-2.5">
            <span
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
              style={{ backgroundColor: '#FFC857', color: '#292521' }}
            >
              🍽️
            </span>
            <h2 className="text-2xl font-extrabold text-[#292521]">
              আজকের কাল্পনিক অর্ডার
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {area && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-[#E9D8CC]/50 text-[#292521]">
                <MapPin className="w-3.5 h-3.5 text-[#E95236]" />
                <span>{area}</span>
              </span>
            )}
            <span
              className="px-3.5 py-1 rounded-full text-sm font-bold"
              style={{ backgroundColor: '#FFF8F0', color: '#E95236', border: '1px solid #E9D8CC' }}
            >
              মোট {toBengaliNumber(totalItemCount)}টি আইটেম
            </span>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-5 items-center">
          {/* Food Image / Branded Fallback Visual */}
          <div className="col-span-4 flex items-center justify-center">
            {primaryImageUrl && !imageError ? (
              <div
                className="w-44 h-44 rounded-2xl overflow-hidden border-2 shadow-sm"
                style={{ borderColor: '#E9D8CC' }}
              >
                <img
                  src={primaryImageUrl}
                  alt={primaryItem?.food_name_bn || 'খাবার'}
                  onError={() => setImageError(true)}
                  crossOrigin="anonymous"
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div
                className="w-44 h-44 rounded-2xl flex flex-col items-center justify-center p-3 text-center"
                style={{
                  backgroundColor: '#FFF8F0',
                  border: '2px dashed #E9D8CC',
                }}
              >
                <span className="text-6xl mb-1">🍛</span>
                <span className="text-base font-bold text-[#292521] line-clamp-1">
                  {primaryItem?.food_name_bn || 'শাহী বিরিয়ানি'}
                </span>
                <span className="text-xs text-[#292521]/60 mt-1">
                  (শুধুই কল্পনায় রান্না)
                </span>
              </div>
            )}
          </div>

          {/* Ordered Food Items List & Hunger Meter */}
          <div className="col-span-8 flex flex-col justify-center space-y-2.5">
            {displayItems.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 rounded-xl"
                style={{ backgroundColor: '#FFF8F0', border: '1px solid #E9D8CC' }}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black text-white"
                    style={{ backgroundColor: '#292521' }}
                  >
                    {toBengaliNumber(idx + 1)}
                  </span>
                  <span className="text-lg font-bold text-[#292521]">
                    {item.food_name_bn}
                  </span>
                </div>
                <span
                  className="px-2.5 py-0.5 rounded-lg text-sm font-extrabold"
                  style={{ backgroundColor: '#E9523615', color: '#E95236' }}
                >
                  × {toBengaliNumber(item.quantity)}
                </span>
              </div>
            ))}

            {remainingCount > 0 && (
              <p className="text-xs font-bold text-[#292521]/70 pl-2">
                + আরও {toBengaliNumber(remainingCount)}টি কাল্পনিক আইটেম তালিকায় রয়েছে
              </p>
            )}

            {/* Personalized Hunger & Patience Indicator */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="p-2 rounded-xl bg-[#FFF8F0] border border-[#E9D8CC] text-xs">
                <span className="text-[#292521]/60 font-semibold block">ক্ষুধার তীব্রতা:</span>
                <span className="font-extrabold text-[#E95236]">১০০% (অপেক্ষা অনন্তকাল)</span>
              </div>
              <div className="p-2 rounded-xl bg-[#FFF8F0] border border-[#E9D8CC] text-xs">
                <span className="text-[#292521]/60 font-semibold block">কাল্পনিক বিল:</span>
                <span className="font-extrabold text-[#292521]">{formatPrice(totalBdt)} (টাকা কাটা হয়নি)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION D: Funny Delivery Status Illustration & Excuse         */}
      {/* ============================================================== */}
      <section
        className="relative z-10 rounded-3xl p-5 shadow-md"
        style={{
          backgroundColor: '#FFF8F0',
          border: '2px solid #E9D8CC',
        }}
      >
        <div className="grid grid-cols-12 gap-4 items-center">
          {/* Lightweight Stylized SVG Illustration of Dhaka Delivery Detour */}
          <div className="col-span-4 flex items-center justify-center">
            <svg
              viewBox="0 0 240 140"
              className="w-full h-28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Road / Dotted Detour Route */}
              <path
                d="M 20 100 Q 60 40 100 80 T 170 60 Q 210 110 220 50"
                stroke="#E95236"
                strokeWidth="4"
                strokeDasharray="6 6"
              />

              {/* Start Point: Kitchen */}
              <circle cx="20" cy="100" r="10" fill="#292521" />
              <text x="20" y="125" fontSize="11" fontWeight="bold" fill="#292521" textAnchor="middle">
                রান্নাঘর
              </text>

              {/* Detour: Tea Stall */}
              <circle cx="100" cy="80" r="14" fill="#FFC857" />
              <text x="100" y="85" fontSize="14" textAnchor="middle">☕</text>
              <text x="100" y="108" fontSize="10" fontWeight="bold" fill="#292521" textAnchor="middle">
                টং দোকান
              </text>

              {/* Traffic Jam Signal */}
              <rect x="155" y="30" width="16" height="34" rx="4" fill="#292521" />
              <circle cx="163" cy="40" r="4" fill="#E95236" />
              <circle cx="163" cy="52" r="4" fill="#FFC857" opacity="0.4" />
              <text x="163" y="78" fontSize="10" fontWeight="bold" fill="#E95236" textAnchor="middle">
                জ্যাম ৯৯৯ মি.
              </text>

              {/* Rider on Bike */}
              <g transform="translate(60, 48)">
                <circle cx="12" cy="14" r="12" fill="#E95236" />
                <text x="12" y="19" fontSize="14" textAnchor="middle">🛵</text>
              </g>

              {/* Destination Point */}
              <circle cx="220" cy="50" r="12" fill="#E9D8CC" stroke="#292521" strokeWidth="2" />
              <text x="220" y="55" fontSize="12" fontWeight="bold" fill="#292521" textAnchor="middle">
                ?
              </text>
              <text x="220" y="76" fontSize="10" fontWeight="bold" fill="#292521" textAnchor="middle">
                {area ? `${area}` : 'আপনার বাসা'}
              </text>
            </svg>
          </div>

          {/* Delivery Excuse Speech Callout */}
          <div className="col-span-8 flex flex-col justify-center">
            <div
              className="relative p-4 rounded-2xl shadow-sm"
              style={{
                backgroundColor: '#FFFFFF',
                border: '2px solid #292521',
              }}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">📢</span>
                <span className="text-xs font-black uppercase tracking-wider text-[#E95236]">
                  রাইডারের ব্যক্তিগত বার্তা
                </span>
              </div>
              <p className="text-xl font-black text-[#292521] leading-snug">
                “{displayName ? `${displayName} ভাই, ` : ''}{riderJoke}”
              </p>
              <p className="text-xs font-semibold text-[#292521]/60 mt-1">
                {area ? `${area}-তে খাবার পৌঁছাতে পৌঁছাতে রাত কাবার!` : 'ম্যাপে দেখাচ্ছে ২ মিনিট • কিন্তু বাস্তব দূরত্ব অনন্তকাল!'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION E: Order Reference & Parody Stamp                      */}
      {/* ============================================================== */}
      <section className="relative z-10 flex items-center justify-between px-6 py-3 rounded-2xl"
        style={{
          backgroundColor: '#FFFFFF',
          border: '1.5px solid #E9D8CC',
        }}
      >
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-[#292521]/75">
            অর্ডার রেফারেন্স:
          </span>
          <span
            className="px-3.5 py-0.5 rounded-xl text-base font-black tracking-wider font-mono text-white"
            style={{ backgroundColor: '#292521' }}
          >
            #{shortCode}
          </span>
        </div>

        {/* Circular Parody Stamp */}
        <div className="px-3.5 py-1 rounded-full border-2 border-[#E95236] bg-[#E9523610] text-[#E95236] text-xs font-black tracking-wider uppercase transform -rotate-2">
          ✓ APPROVED: ১০০% ভুয়া ডেলিভারি
        </div>

        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full animate-ping" style={{ backgroundColor: '#E95236' }} />
          <span className="text-base font-extrabold text-[#E95236]">
            অবস্থা: অপেক্ষায় থাকুন 😭
          </span>
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION F: Footer                                              */}
      {/* ============================================================== */}
      <footer className="relative z-10 flex items-center justify-between pt-4 border-t border-[#E9D8CC]">
        <div>
          <p className="text-xl font-extrabold text-[#292521] leading-none mb-1">
            “অর্ডার আপনার, হতাশা আমাদের!”
          </p>
          <p className="text-sm font-bold text-[#292521]/70">
            khabarasbena.com
          </p>
        </div>

        <div
          className="flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-bold"
          style={{
            backgroundColor: '#FFF8F0',
            border: '1px solid #E9D8CC',
            color: '#292521',
          }}
        >
          <AlertCircle className="w-4 h-4 text-[#E95236]" />
          <span>শুধুই মজা • বাস্তব ডেলিভারি নয়</span>
        </div>
      </footer>
    </div>
  );
};

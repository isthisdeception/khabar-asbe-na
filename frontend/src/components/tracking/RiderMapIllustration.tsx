import React from 'react';
import { Bike, MapPin, Coffee, AlertTriangle, Home, Compass } from 'lucide-react';

interface RiderMapIllustrationProps {
  progressPercent: number; // 0 to 100
  isPunchline: boolean;
  statusNote: string;
}

export const RiderMapIllustration: React.FC<RiderMapIllustrationProps> = ({
  progressPercent,
  isPunchline,
  statusNote,
}) => {
  // Clamp progress
  const progress = Math.min(100, Math.max(0, progressPercent));

  return (
    <div className="relative w-full rounded-3xl bg-gradient-to-br from-amber-50 via-emerald-50/40 to-orange-50 border border-border-muted p-5 sm:p-7 overflow-hidden shadow-warm-sm">
      {/* Map Header / Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-border-muted/60 text-xs font-bold text-main-text/75">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-brand-primary animate-spin-slow motion-reduce:animate-none" />
          <span>কাল্পনিক জিপিএস লাইভ রুট ম্যাপ</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping motion-reduce:animate-none" />
          <span className="text-emerald-800">ট্রাফিক জ্যাম পর্যবেক্ষণ চলছে</span>
        </div>
      </div>

      {/* Stylized SVG Roads & Landmarks */}
      <div className="relative my-6 py-4">
        {/* Road Track Line */}
        <div className="relative h-4 bg-border-muted/80 rounded-full overflow-hidden shadow-inner flex items-center">
          {/* Active Progress Trail */}
          <div
            className="h-full bg-gradient-to-r from-brand-secondary via-brand-primary to-brand-accent transition-all duration-700 ease-out motion-reduce:transition-none"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Road Dashes (visual detail) */}
        <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 flex justify-between px-2 pointer-events-none">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className="w-2 h-0.5 bg-white/70 rounded-full" />
          ))}
        </div>

        {/* Landmarks along the road */}
        <div className="relative -mt-2 flex justify-between items-center text-center text-xs">
          {/* Start Point */}
          <div className="flex flex-col items-center gap-1 -ml-2">
            <div className="w-8 h-8 rounded-full bg-brand-primary text-white flex items-center justify-center shadow-warm-xs">
              🍛
            </div>
            <span className="font-bold text-[11px] text-main-text">রান্নাঘর</span>
          </div>

          {/* Landmark: Signal Jam */}
          <div className="flex flex-col items-center gap-1">
            <div className="w-7 h-7 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center border border-rose-300">
              <AlertTriangle className="w-3.5 h-3.5" />
            </div>
            <span className="font-semibold text-[10px] text-main-text/70">বিজয় সরণি জ্যাম</span>
          </div>

          {/* Landmark: Tea Stall */}
          <div className="flex flex-col items-center gap-1">
            <div className="w-7 h-7 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center border border-amber-300">
              <Coffee className="w-3.5 h-3.5" />
            </div>
            <span className="font-semibold text-[10px] text-main-text/70">চায়ের টং</span>
          </div>

          {/* Destination */}
          <div className="flex flex-col items-center gap-1 -mr-2">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-warm-xs">
              <Home className="w-4 h-4" />
            </div>
            <span className="font-bold text-[11px] text-main-text">আপনার বাসা</span>
          </div>
        </div>

        {/* Moving Animated Rider Marker */}
        <div
          className="absolute -top-7 transition-all duration-700 ease-out transform -translate-x-1/2 pointer-events-none motion-reduce:transition-none"
          style={{ left: `${Math.max(5, Math.min(95, progress))}%` }}
        >
          <div className="flex flex-col items-center">
            {/* Rider Tooltip / Dialogue */}
            <div className="px-2.5 py-1 rounded-xl bg-card-surface border border-border-muted text-[11px] font-bold text-main-text shadow-warm-md whitespace-nowrap mb-1 animate-bounce motion-reduce:animate-none">
              {isPunchline ? '❌ আর আসবেন না!' : '🛵 রফিক ভাই (কাছেই আছি!)'}
            </div>

            {/* Rider Avatar Icon */}
            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center text-white shadow-warm-sm ${
              isPunchline ? 'bg-rose-600' : 'bg-brand-primary'
            }`}>
              <Bike className="w-5 h-5 animate-pulse motion-reduce:animate-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Status Bar */}
      <div className="mt-4 p-3 rounded-2xl bg-card-surface/90 border border-border-muted/80 flex items-center gap-2.5 shadow-xs">
        <MapPin className="w-4 h-4 text-brand-primary shrink-0" />
        <p className="text-xs sm:text-sm font-semibold text-main-text/85 truncate">
          <strong>বর্তমান অবস্থান:</strong> {statusNote}
        </p>
      </div>
    </div>
  );
};

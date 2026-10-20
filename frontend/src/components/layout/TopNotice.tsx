import React from 'react';
import { Sparkles } from 'lucide-react';

export const TopNotice: React.FC = () => {
  return (
    <aside
      aria-label="সতর্কবার্তা"
      className="bg-brand-secondary text-white text-xs md:text-sm py-2 px-4 text-center font-medium shadow-inner"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-brand-accent shrink-0 animate-pulse" />
        <span>
          <strong>বিনোদনমূলক সিমুলেটর:</strong> এটি একটি কাল্পনিক প্ল্যাটফর্ম। এখানে কোনো খাবার বাস্তবে আসবে না এবং কোনো টাকা কাটা হয় না।
        </span>
      </div>
    </aside>
  );
};

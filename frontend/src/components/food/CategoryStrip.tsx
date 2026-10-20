import React from 'react';
import type { FoodCategory } from '../../types/api';
import { toBengaliNumber } from '../../utils/formatters';

interface CategoryStripProps {
  categories: FoodCategory[];
  activeCategory: string;
  onSelectCategory: (slug: string) => void;
  totalFoodCount?: number;
}

export const CategoryStrip: React.FC<CategoryStripProps> = ({
  categories,
  activeCategory,
  onSelectCategory,
  totalFoodCount,
}) => {
  return (
    <div className="w-full overflow-x-auto pb-2 scrollbar-none">
      <div className="flex items-center gap-2.5 min-w-max px-0.5 py-1">
        {/* All items chip */}
        <button
          type="button"
          onClick={() => onSelectCategory('all')}
          className={`flex items-center gap-2 px-4.5 py-2.5 rounded-2xl text-sm sm:text-base font-bold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary ${
            activeCategory === 'all'
              ? 'bg-brand-primary text-white shadow-warm-sm scale-[1.02]'
              : 'bg-card-surface border border-border-muted text-main-text hover:bg-brand-primary/10 hover:text-brand-primary'
          }`}
        >
          <span>সব খাবার</span>
          {totalFoodCount !== undefined && (
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                activeCategory === 'all'
                  ? 'bg-white/20 text-white'
                  : 'bg-page-bg text-main-text-muted'
              }`}
            >
              {toBengaliNumber(totalFoodCount)}
            </span>
          )}
        </button>

        {/* Category chips */}
        {categories.map((cat) => {
          const isActive = activeCategory === cat.slug;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.slug)}
              className={`flex items-center gap-2 px-4.5 py-2.5 rounded-2xl text-sm sm:text-base font-bold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary ${
                isActive
                  ? 'bg-brand-primary text-white shadow-warm-sm scale-[1.02]'
                  : 'bg-card-surface border border-border-muted text-main-text hover:bg-brand-primary/10 hover:text-brand-primary'
              }`}
            >
              <span>{cat.name_bn}</span>
              {cat.foods_count > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-page-bg text-main-text-muted'
                  }`}
                >
                  {toBengaliNumber(cat.foods_count)}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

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
    <div className="w-full overflow-x-auto pb-2 scrollbar-none no-scrollbar">
      <div className="flex items-center gap-2.5 min-w-max px-2.5 py-1.5">
        {/* All items chip */}
        <button
          type="button"
          onClick={() => onSelectCategory('all')}
          className={`group inline-flex items-center gap-2 px-4 py-2 sm:px-4.5 sm:py-2.5 rounded-2xl text-sm sm:text-base font-bold border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary whitespace-nowrap select-none ${
            activeCategory === 'all'
              ? 'bg-brand-primary text-white border-brand-primary shadow-warm-xs hover:bg-brand-primary-hover hover:border-brand-primary-hover'
              : 'bg-card-surface border-border-muted text-main-text hover:border-brand-primary/40 hover:bg-brand-primary/10 hover:text-brand-primary hover:shadow-2xs active:bg-brand-primary/15'
          }`}
        >
          <span>সব খাবার</span>
          {totalFoodCount !== undefined && (
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold transition-colors ${
                activeCategory === 'all'
                  ? 'bg-white/20 text-white'
                  : 'bg-page-bg text-main-text-muted group-hover:bg-brand-primary/20 group-hover:text-brand-primary'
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
              className={`group inline-flex items-center gap-2 px-4 py-2 sm:px-4.5 sm:py-2.5 rounded-2xl text-sm sm:text-base font-bold border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary whitespace-nowrap select-none ${
                isActive
                  ? 'bg-brand-primary text-white border-brand-primary shadow-warm-xs hover:bg-brand-primary-hover hover:border-brand-primary-hover'
                  : 'bg-card-surface border-border-muted text-main-text hover:border-brand-primary/40 hover:bg-brand-primary/10 hover:text-brand-primary hover:shadow-2xs active:bg-brand-primary/15'
              }`}
            >
              <span>{cat.name_bn}</span>
              {cat.foods_count > 0 && (
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold transition-colors ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-page-bg text-main-text-muted group-hover:bg-brand-primary/20 group-hover:text-brand-primary'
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

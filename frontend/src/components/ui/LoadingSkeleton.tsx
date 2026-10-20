import React from 'react';

export const LoadingSkeleton: React.FC<{ count?: number; className?: string }> = ({
  count = 3,
  className = '',
}) => {
  return (
    <div
      role="status"
      aria-label="ডাটা লোড হচ্ছে..."
      className={`grid grid-cols-1 md:grid-cols-3 gap-6 ${className}`}
    >
      <span className="sr-only">ডাটা লোড হচ্ছে...</span>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="bg-card-surface border border-border-muted rounded-2xl p-4 shadow-warm-sm animate-pulse motion-reduce:animate-none space-y-4"
        >
          <div className="w-full h-44 bg-border-muted/60 rounded-xl" />
          <div className="space-y-2">
            <div className="h-5 bg-border-muted/80 rounded w-3/4" />
            <div className="h-4 bg-border-muted/50 rounded w-full" />
            <div className="h-4 bg-border-muted/50 rounded w-1/2" />
          </div>
          <div className="pt-2 flex justify-between items-center">
            <div className="h-6 bg-border-muted/70 rounded w-1/4" />
            <div className="h-9 bg-border-muted/60 rounded-xl w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
};

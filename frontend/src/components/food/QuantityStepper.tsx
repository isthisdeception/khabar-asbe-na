import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { toBengaliNumber } from '../../utils/formatters';

interface QuantityStepperProps {
  quantity: number;
  min?: number;
  max?: number;
  onChange: (newQuantity: number) => void;
  size?: 'sm' | 'md' | 'lg';
}

export const QuantityStepper: React.FC<QuantityStepperProps> = ({
  quantity,
  min = 1,
  max = 50,
  onChange,
  size = 'md',
}) => {
  const handleDecrement = () => {
    if (quantity > min) {
      onChange(quantity - 1);
    }
  };

  const handleIncrement = () => {
    if (quantity < max) {
      onChange(quantity + 1);
    }
  };

  const sizeClasses = {
    sm: 'h-8 text-xs',
    md: 'h-10 text-sm',
    lg: 'h-12 text-base',
  };

  const btnClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };

  return (
    <div
      role="group"
      aria-label="খাবারের পরিমাণ পরিবর্তন করুন"
      className={`inline-flex items-center rounded-2xl border border-border-muted bg-card-surface shadow-xs overflow-hidden ${sizeClasses[size]}`}
    >
      <button
        type="button"
        onClick={handleDecrement}
        disabled={quantity <= min}
        className={`flex items-center justify-center text-main-text/70 hover:text-main-text hover:bg-page-bg active:bg-border-muted/50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary ${btnClasses[size]}`}
        aria-label="পরিমাণ এক কমান"
      >
        <Minus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
      </button>

      <span
        aria-live="polite"
        className="min-w-8 sm:min-w-10 text-center font-extrabold text-main-text select-none px-2"
      >
        {toBengaliNumber(quantity)}
      </span>

      <button
        type="button"
        onClick={handleIncrement}
        disabled={quantity >= max}
        className={`flex items-center justify-center text-main-text/70 hover:text-main-text hover:bg-page-bg active:bg-border-muted/50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary ${btnClasses[size]}`}
        aria-label="পরিমাণ এক বাড়ান"
      >
        <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
      </button>
    </div>
  );
};

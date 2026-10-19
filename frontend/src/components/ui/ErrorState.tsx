import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'একটি সমস্যা দেখা দিয়েছে',
  message = 'সার্ভার থেকে তথ্য সংগ্রহ করা সম্ভব হয়নি। অনুগ্রহ করে আপনার ইন্টারনেট সংযোগ পরীক্ষা করুন।',
  onRetry,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 bg-red-50/60 border border-red-200 rounded-2xl">
      <div className="w-14 h-14 rounded-2xl bg-red-100 flex items-center justify-center text-state-error mb-4">
        <AlertCircle className="w-7 h-7" />
      </div>
      <h3 className="text-xl font-bold text-red-950 mb-2">{title}</h3>
      <p className="text-red-800/80 max-w-md text-sm md:text-base leading-relaxed mb-6">
        {message}
      </p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry} className="gap-2 border-red-300 hover:bg-red-100/50">
          <RefreshCw className="w-4 h-4" />
          <span>পুনরায় চেষ্টা করুন</span>
        </Button>
      )}
    </div>
  );
};

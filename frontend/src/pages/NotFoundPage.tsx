import React from 'react';
import { Link } from 'react-router-dom';
import { UtensilsCrossed, Home, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 space-y-6">
      <div className="w-20 h-20 rounded-3xl bg-brand-primary/10 text-brand-primary flex items-center justify-center mx-auto shadow-warm-sm">
        <UtensilsCrossed className="w-10 h-10" />
      </div>

      <div className="space-y-2 max-w-md">
        <span className="text-4xl sm:text-6xl font-black text-brand-primary tracking-widest block font-mono">
          ৪০৪
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-main-text">
          পৃষ্ঠাটি খুঁজে পাওয়া যায়নি!
        </h1>
        <p className="text-sm sm:text-base text-main-text/75 leading-relaxed">
          যেমন খাবার আসবে না, তেমনই এই পাতাও হারিয়ে গেছে ঢাকার কোনো অচেনা গলির গোলকধাঁধায়।
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link to="/">
          <Button variant="primary" size="md" className="gap-2">
            <Home className="w-4 h-4" />
            <span>হোমপেজে ফিরুন</span>
          </Button>
        </Link>
        <Link to="/food">
          <Button variant="outline" size="md" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            <span>খাবার মেনু দেখুন</span>
          </Button>
        </Link>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Bike, Clock, MapPin, CheckCircle2, AlertTriangle, BookOpen, Utensils } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

const SIMULATED_STEPS = [
  { title: 'অর্ডার গৃহীত হয়েছে', time: '০ মিনিট', status: 'completed' },
  { title: 'শেফ কাচ্চির হাঁড়ি খুলেছেন', time: '৫ মিনিট', status: 'completed' },
  { title: 'রাইডার রওয়ানা দিয়েছে', time: '১২ মিনিট', status: 'active' },
  { title: 'রাইডার সিগন্যালে জ্যামে আটকে আছে', time: '২৫ মিনিট', status: 'pending' },
  { title: 'রাইডার বলছে: “ভাই আর ২ মিনিট লাগবে”', time: '৪০ মিনিট', status: 'pending' },
  { title: 'খাবার আসে না! (কারণ এটি কাল্পনিক)', time: 'অনন্তকাল', status: 'final' },
];

export const TrackOrderPage: React.FC = () => {
  const { orderCode } = useParams<{ orderCode: string }>();
  const [currentStep, setCurrentStep] = useState(2);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentStep((prev) => (prev < SIMULATED_STEPS.length - 1 ? prev + 1 : prev));
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-3">
        <Badge variant="primary">লাইভ কাল্পনিক ট্র্যাকিং</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text">
          রাইডার ট্র্যাকিং স্ট্যাটাস
        </h1>
        <p className="text-sm font-mono text-main-text/70 bg-card-surface inline-block px-4 py-1.5 rounded-full border border-border-muted shadow-xs">
          অর্ডার ট্র্যাকিং কোড: <strong className="text-brand-primary">{orderCode || 'ORD-BD-DEMO'}</strong>
        </p>
      </div>

      {/* Simulated Map / Rider Stage Card */}
      <Card className="p-6 md:p-8 bg-gradient-to-b from-card-surface to-brand-primary-light/40 border border-border-muted space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-border-muted">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-brand-primary text-white flex items-center justify-center animate-bounce">
              <Bike className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-main-text">রাইডার: করিম চাচা (কাল্পনিক)</h2>
              <p className="text-xs text-main-text/70 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-brand-primary" />
                <span>বর্তমান অবস্থান: ঢাকার কোনো এক গলির মুখে জ্যামে</span>
              </p>
            </div>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-brand-accent/20 text-[#8C6D1F] font-bold">
            লাইভ সিমুলেশন
          </span>
        </div>

        {/* Timeline Events */}
        <div className="space-y-4 pt-2">
          {SIMULATED_STEPS.map((step, idx) => {
            const isPassed = idx <= currentStep;
            const isCurrent = idx === currentStep;

            return (
              <div key={idx} className="flex items-start gap-4">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      isPassed
                        ? idx === SIMULATED_STEPS.length - 1
                          ? 'bg-state-error text-white ring-4 ring-red-100'
                          : 'bg-state-success text-white ring-4 ring-green-100'
                        : 'bg-border-muted text-main-text/50'
                    }`}
                  >
                    {isPassed ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </div>
                  {idx < SIMULATED_STEPS.length - 1 && (
                    <div
                      className={`w-0.5 h-8 my-1 transition-colors ${
                        idx < currentStep ? 'bg-state-success' : 'bg-border-muted'
                      }`}
                    />
                  )}
                </div>

                <div className="flex-1 pt-0.5">
                  <div className="flex items-center justify-between">
                    <h4
                      className={`text-sm md:text-base font-bold ${
                        isCurrent
                          ? 'text-brand-primary'
                          : isPassed
                          ? 'text-main-text'
                          : 'text-main-text/50'
                      }`}
                    >
                      {step.title}
                    </h4>
                    <span className="text-xs text-main-text/50 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {step.time}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Final Punchline Box */}
      {currentStep === SIMULATED_STEPS.length - 1 && (
        <Card className="p-6 md:p-8 bg-amber-50 border-2 border-amber-300 text-center space-y-4 animate-in zoom-in-95 duration-300">
          <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-extrabold text-amber-950">
              খাবার আসে না! কিন্তু পেট তো ভরবে না?
            </h3>
            <p className="text-sm text-amber-900/80 max-w-md mx-auto leading-relaxed">
              যেমনটা আমরা শুরুতেই বলেছিলাম—এটি একটি কাল্পনিক সিমুলেটর! আপনি কোনো টাকা দেননি, তাই খাবারও আসেনি। তবে আসল খাবারের ক্ষুধা মেটাতে আমাদের রেসিপি সেকশনে দেখে নিন কীভাবে ঘরেই রান্না করবেন।
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/recipes">
              <Button variant="primary" className="gap-2">
                <BookOpen className="w-4 h-4" />
                <span>বাঙালি রেসিপি দেখুন</span>
              </Button>
            </Link>
            <Link to="/food">
              <Button variant="outline" className="gap-2">
                <Utensils className="w-4 h-4" />
                <span>নতুন অর্ডার দিন</span>
              </Button>
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
};

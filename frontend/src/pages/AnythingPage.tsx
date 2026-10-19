import { useState } from 'react';
import { Sparkles, Utensils, RefreshCw } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice } from '../utils/formatters';

const RECOMMENDATIONS = [
  {
    id: 1,
    nameBn: 'পুরান ঢাকার বিরিয়ানি ও ঠান্ডা বোরহানি',
    categoryBn: 'বিরিয়ানি',
    priceBdt: 380,
    reasonBn: 'আপনার মেজাজের জন্য রাজকীয় কাচ্চি ছাড়া আর কোনো বিকল্প নেই!',
    slug: 'dhaka-kacchi-biryani',
  },
  {
    id: 2,
    nameBn: 'ঝাল ঝাল ফুচকা ও ঘন তেঁতুলের টক',
    categoryBn: 'স্ট্রিট ফুড',
    priceBdt: 120,
    reasonBn: 'আলসেমি দূর করতে মুচমুচে ফুচকার টক-ঝাল স্পর্শ সবচেয়ে কার্যকর।',
    slug: 'special-fuchka-platter',
  },
  {
    id: 3,
    nameBn: 'মাটির ভাঁড়ে এলাচ মালাই চা ও সিঙ্গারা',
    categoryBn: 'নাশতা',
    priceBdt: 60,
    reasonBn: 'বৃষ্টি হোক কিংবা রোদ্দুর, এক কাপ কড়া চা আর গরম সিঙ্গারাই ভরসা।',
    slug: 'masala-doodh-cha',
  },
];

export const AnythingPage: React.FC = () => {
  const [mood, setMood] = useState('ভারী খাবার');
  const [spice, setSpice] = useState('মাঝারি');
  const [resultIndex, setResultIndex] = useState(0);
  const [isGenerated, setIsGenerated] = useState(false);

  const { addItem } = useCart();
  const { showToast } = useToast();

  const handleGenerate = () => {
    const nextIdx = (resultIndex + 1) % RECOMMENDATIONS.length;
    setResultIndex(nextIdx);
    setIsGenerated(true);
  };

  const currentDish = RECOMMENDATIONS[resultIndex];

  const handleAddToCart = () => {
    addItem({
      foodId: currentDish.id,
      slug: currentDish.slug,
      nameBn: currentDish.nameBn,
      priceBdt: currentDish.priceBdt,
      quantity: 1,
      selectedOptions: [],
    });
    showToast(`${currentDish.nameBn} কার্টে যোগ করা হয়েছে!`, 'success');
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-3">
        <Badge variant="accent">পরামর্শক উইজার্ড</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text">
          কি খাব বুঝতে পারছি না?
        </h1>
        <p className="text-base text-main-text/75 leading-relaxed">
          সিদ্ধান্তহীনতায় ভুগছেন? নিচের ৩টি সহজ প্রশ্নের উত্তর দিন, আমাদের কাল্পনিক শেফ আপনার জন্য সঠিক খাবারটি ঠিক করে দেবে!
        </p>
      </div>

      {/* Questionnaire Form */}
      <Card className="p-6 md:p-8 space-y-6">
        <div className="space-y-3">
          <label className="font-bold text-main-text block text-sm sm:text-base">
            ১. এখন কেমন খাবার খেতে ইচ্ছে করছে?
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {['ভারী খাবার', 'হালকা নাশতা', 'মিষ্টি কিছু', 'শুধু পানীয়'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMood(m)}
                className={`p-3 rounded-xl text-sm font-semibold border transition-all text-center ${
                  mood === m
                    ? 'border-brand-primary bg-brand-primary text-white shadow-sm'
                    : 'border-border-muted bg-page-bg text-main-text hover:bg-white'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <label className="font-bold text-main-text block text-sm sm:text-base">
            ২. ঝাল কতটা সহ্য করতে পারেন?
          </label>
          <div className="grid grid-cols-3 gap-2">
            {['একদম কম', 'মাঝারি', 'আগুন ঝাল'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpice(s)}
                className={`p-3 rounded-xl text-sm font-semibold border transition-all text-center ${
                  spice === s
                    ? 'border-brand-secondary bg-brand-secondary text-white shadow-sm'
                    : 'border-border-muted bg-page-bg text-main-text hover:bg-white'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2">
          <Button
            variant="primary"
            fullWidth
            size="lg"
            onClick={handleGenerate}
            className="gap-2"
          >
            <Sparkles className="w-5 h-5" />
            <span>আমার জন্য খাবার ঠিক করো</span>
          </Button>
        </div>
      </Card>

      {/* Result Card */}
      {isGenerated && (
        <Card className="p-6 md:p-8 border-2 border-brand-primary/40 bg-gradient-to-br from-card-surface to-brand-primary/5 space-y-5 animate-in fade-in duration-300">
          <div className="flex items-center justify-between">
            <Badge variant="primary" size="md">
              আমাদের সুপারিশকৃত খাবার
            </Badge>
            <span className="text-lg font-bold text-brand-primary">
              {formatPrice(currentDish.priceBdt)}
            </span>
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl font-extrabold text-main-text">
              {currentDish.nameBn}
            </h3>
            <p className="text-sm text-main-text/80 leading-relaxed italic bg-white/80 p-3 rounded-xl border border-border-muted">
              💡 “{currentDish.reasonBn}”
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button variant="primary" onClick={handleAddToCart} className="gap-2">
              <Utensils className="w-4 h-4" />
              <span>এটিই কার্টে নেব</span>
            </Button>
            <Button variant="outline" onClick={handleGenerate} className="gap-2">
              <RefreshCw className="w-4 h-4" />
              <span>আরেকটি দেখাও</span>
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};

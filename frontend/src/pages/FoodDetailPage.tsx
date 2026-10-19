import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Utensils, Plus, BookOpen } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice } from '../utils/formatters';

export const FoodDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { addItem, openCart } = useCart();
  const { showToast } = useToast();

  const [portion, setPortion] = useState<'ছোট' | 'মাঝারি' | 'বড়'>('মাঝারি');
  const [spice, setSpice] = useState<'কম' | 'মাঝারি' | 'বেশি'>('মাঝারি');
  const [extraEgg, setExtraEgg] = useState(false);
  const [extraAloo, setExtraAloo] = useState(false);

  const basePrice = 380;
  const portionExtra = portion === 'ছোট' ? -50 : portion === 'বড়' ? 100 : 0;
  const eggPrice = extraEgg ? 30 : 0;
  const alooPrice = extraAloo ? 20 : 0;
  const totalPrice = basePrice + portionExtra + eggPrice + alooPrice;

  const handleAddToCart = () => {
    const selectedOptions = [
      { groupName: 'পরিমাণ', optionName: portion, extraPrice: portionExtra },
      { groupName: 'ঝাল', optionName: spice, extraPrice: 0 },
      ...(extraEgg ? [{ groupName: 'অতিরিক্ত', optionName: 'সিদ্ধ ডিম', extraPrice: 30 }] : []),
      ...(extraAloo ? [{ groupName: 'অতিরিক্ত', optionName: 'ভাজা আলু', extraPrice: 20 }] : []),
    ];

    addItem({
      foodId: 1,
      slug: slug || 'dhaka-kacchi-biryani',
      nameBn: 'পুরান ঢাকার ঐতিহ্যবাহী খাসির কাচ্চি',
      priceBdt: basePrice,
      quantity: 1,
      selectedOptions,
    });

    showToast('খাবারটি আপনার কার্টে যোগ করা হয়েছে!', 'success');
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Back button */}
      <div>
        <Link
          to="/food"
          className="inline-flex items-center gap-2 text-sm font-semibold text-main-text/70 hover:text-brand-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>মেনুতে ফিরে যান</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Visual column */}
        <div className="space-y-4">
          <div className="w-full h-72 sm:h-96 rounded-3xl bg-gradient-to-tr from-brand-primary/20 via-brand-accent/20 to-brand-secondary/20 flex flex-col items-center justify-center p-8 text-center border border-border-muted shadow-warm-sm">
            <Utensils className="w-20 h-20 text-brand-primary mb-4 opacity-70" />
            <Badge variant="primary" size="md">
              খাসির কাচ্চি
            </Badge>
            <p className="text-xs text-main-text/60 mt-2 font-mono">
              আইডি: {slug || 'default-dish'}
            </p>
          </div>

          <Card className="p-4 bg-brand-secondary/5 border-brand-secondary/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-brand-secondary" />
              <div>
                <h4 className="text-sm font-bold text-main-text">ঘরে রাঁধতে চান?</h4>
                <p className="text-xs text-main-text/70">এই খাবারের আসল রেসিপি দেখে নিন</p>
              </div>
            </div>
            <Link to="/recipes/kacchi-biryani">
              <Button variant="secondary" size="sm">
                রেসিপি দেখুন
              </Button>
            </Link>
          </Card>
        </div>

        {/* Customization Details Column */}
        <div className="space-y-6">
          <div className="space-y-2">
            <Badge variant="neutral">বিরিয়ানি ও কাচ্চি</Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-main-text">
              পুরান ঢাকার ঐতিহ্যবাহী খাসির কাচ্চি
            </h1>
            <p className="text-sm text-main-text/75 leading-relaxed">
              ঘিয়ে ভাজা আলু, নরম সুগন্ধি খাসির মাংস এবং জাফরানি বাসমতী চালের যুগলবন্দী। সাথে থাকে স্পেশাল বোরহানি ও সালাদের কাল্পনিক স্পর্শ।
            </p>
          </div>

          {/* Portion Selection */}
          <div className="space-y-3 pt-2">
            <label className="text-sm font-bold text-main-text block">
              পরিমাণ নির্ধারণ করুন:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['ছোট', 'মাঝারি', 'বড়'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPortion(p)}
                  className={`py-2 px-3 rounded-xl text-sm font-semibold border transition-all text-center ${
                    portion === p
                      ? 'border-brand-primary bg-brand-primary text-white shadow-sm'
                      : 'border-border-muted bg-card-surface text-main-text hover:bg-page-bg'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Spice Selection */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-main-text block">ঝালের মাত্রা:</label>
            <div className="grid grid-cols-3 gap-2">
              {(['কম', 'মাঝারি', 'বেশি'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpice(s)}
                  className={`py-2 px-3 rounded-xl text-sm font-semibold border transition-all text-center ${
                    spice === s
                      ? 'border-brand-secondary bg-brand-secondary text-white shadow-sm'
                      : 'border-border-muted bg-card-surface text-main-text hover:bg-page-bg'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Extras */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-main-text block">অতিরিক্ত আইটেম:</label>
            <div className="space-y-2">
              <label className="flex items-center justify-between p-3 rounded-xl border border-border-muted bg-card-surface cursor-pointer hover:bg-page-bg transition">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={extraEgg}
                    onChange={(e) => setExtraEgg(e.target.checked)}
                    className="w-4 h-4 text-brand-primary rounded accent-brand-primary"
                  />
                  <span className="text-sm font-medium text-main-text">সিদ্ধ ডিম (+৳ ৩০)</span>
                </div>
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl border border-border-muted bg-card-surface cursor-pointer hover:bg-page-bg transition">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={extraAloo}
                    onChange={(e) => setExtraAloo(e.target.checked)}
                    className="w-4 h-4 text-brand-primary rounded accent-brand-primary"
                  />
                  <span className="text-sm font-medium text-main-text">ভাজা বড় আলু (+৳ ২০)</span>
                </div>
              </label>
            </div>
          </div>

          {/* Price & Add to Cart */}
          <div className="p-5 rounded-2xl bg-card-surface border border-border-muted shadow-warm-sm space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-main-text/70">মোট আনুমানিক মূল্য:</span>
              <span className="text-2xl font-bold text-brand-primary">
                {formatPrice(totalPrice)}
              </span>
            </div>
            <div className="flex gap-3">
              <Button
                variant="primary"
                fullWidth
                size="lg"
                onClick={handleAddToCart}
                className="gap-2"
              >
                <Plus className="w-5 h-5" />
                <span>কার্টে যোগ করুন</span>
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={openCart}
                title="কার্ট দেখুন"
              >
                কার্ট
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

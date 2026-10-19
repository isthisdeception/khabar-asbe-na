import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Utensils, Plus } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice } from '../utils/formatters';

const SAMPLE_CATEGORIES = [
  'সব খাবার',
  'বিরিয়ানি ও কাচ্চি',
  'খিচুড়ি ও তেহারি',
  'ভাত ও ভর্তা',
  'স্ট্রিট ফুড ও নাশতা',
  'বার্গার ও ফাস্টফুড',
  'মিষ্টি ও ডেজার্ট',
  'চা ও পানীয়',
];

const SAMPLE_FOODS = [
  {
    id: 1,
    slug: 'dhaka-kacchi-biryani',
    nameBn: 'পুরান ঢাকার ঐতিহ্যবাহী খাসির কাচ্চি',
    categoryBn: 'বিরিয়ানি ও কাচ্চি',
    priceBdt: 380,
    descBn: 'সুগন্ধি বাসমতী চাল, আলুবোখারা ও নরম খাসির মাংসের সাথে নিখুঁত দমে রান্না করা কাচ্চি।',
    spiceLevel: 'মাঝারি',
  },
  {
    id: 2,
    slug: 'chittagong-kala-bhuna',
    nameBn: 'চট্টগ্রামের স্পেশাল মেজবানি কালাভুনা',
    categoryBn: 'ভাত ও ভর্তা',
    priceBdt: 320,
    descBn: 'খাঁটি সরিষার তেলে ভাজা কালো রঙের ঘন মসলাদার গরুর মাংসের ঐতিহ্যবাহী পদ।',
    spiceLevel: 'ঝাল',
  },
  {
    id: 3,
    slug: 'special-fuchka-platter',
    nameBn: 'টক-ঝাল-মিষ্টি স্পেশাল ফুচকা প্ল্যাটার',
    categoryBn: 'স্ট্রিট ফুড ও নাশতা',
    priceBdt: 120,
    descBn: 'মুচমুচে ১০টি ফুচকা, ডিম কুচি, চটপটি মসলা এবং তিন রঙের তেঁতুলের টক জল।',
    spiceLevel: 'ঝাল',
  },
  {
    id: 4,
    slug: 'masala-doodh-cha',
    nameBn: 'মাটির ভাঁড়ের মালাই মসলা চা',
    categoryBn: 'চা ও পানীয়',
    priceBdt: 40,
    descBn: 'জাফরান, এলাচ ও ঘন দুধ দিয়ে তৈরি গরম গরম স্পেশাল মালাই চা।',
    spiceLevel: 'মিষ্টি',
  },
];

export const FoodMenuPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState('সব খাবার');
  const [searchQuery, setSearchQuery] = useState('');
  const { addItem } = useCart();
  const { showToast } = useToast();

  const handleQuickAdd = (food: typeof SAMPLE_FOODS[0]) => {
    addItem({
      foodId: food.id,
      slug: food.slug,
      nameBn: food.nameBn,
      priceBdt: food.priceBdt,
      quantity: 1,
      selectedOptions: [],
    });
    showToast(`${food.nameBn} কার্টে যোগ করা হয়েছে!`, 'success');
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="space-y-3">
        <Badge variant="primary">ক্যাটালগ</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text">
          সম্পূর্ণ খাবার মেনু
        </h1>
        <p className="text-base text-main-text/75 max-w-2xl leading-relaxed">
          আপনার পছন্দের লোভনীয় পদ বেছে নিন। প্রতিটি খাবার খাঁটি দেশি রেসিপি অনুযায়ী প্রদর্শিত, তবে মনে রাখবেন—এটি শুধু দেখার ও কল্পনার জন্য!
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between bg-card-surface p-4 rounded-2xl border border-border-muted shadow-warm-sm">
        <div className="relative flex-1">
          <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-main-text/40" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="খাবারের নাম বা উপাদান দিয়ে খুঁজুন..."
            className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-border-muted bg-page-bg/50 focus:bg-white text-main-text text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
          />
        </div>
        <div className="flex items-center gap-2 text-sm text-main-text/70 shrink-0">
          <Filter className="w-4 h-4 text-brand-primary" />
          <span className="font-medium">ফিল্টার সক্রিয়</span>
        </div>
      </div>

      {/* Category Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {SAMPLE_CATEGORIES.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold shrink-0 transition-all ${
              selectedCategory === category
                ? 'bg-brand-primary text-white shadow-sm'
                : 'bg-card-surface border border-border-muted text-main-text/80 hover:bg-page-bg'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Food Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {SAMPLE_FOODS.map((food) => (
          <Card key={food.id} hoverable className="flex flex-col justify-between p-5 space-y-4">
            <div className="space-y-3">
              <div className="w-full h-40 rounded-xl bg-gradient-to-tr from-brand-primary/10 via-brand-accent/20 to-brand-secondary/10 flex items-center justify-center text-brand-primary">
                <Utensils className="w-12 h-12 stroke-1 opacity-80" />
              </div>
              <div className="flex items-center justify-between">
                <Badge variant="neutral" size="sm">
                  {food.categoryBn}
                </Badge>
                <span className="text-xs text-brand-secondary font-medium">
                  {food.spiceLevel}
                </span>
              </div>
              <Link to={`/food/${food.slug}`} className="block group">
                <h3 className="font-bold text-lg text-main-text group-hover:text-brand-primary transition-colors line-clamp-1">
                  {food.nameBn}
                </h3>
              </Link>
              <p className="text-xs text-main-text/70 line-clamp-2 leading-relaxed">
                {food.descBn}
              </p>
            </div>

            <div className="pt-3 border-t border-border-muted flex items-center justify-between">
              <div>
                <span className="text-[11px] text-main-text/60 block">কাল্পনিক মূল্য</span>
                <span className="text-lg font-bold text-brand-primary">
                  {formatPrice(food.priceBdt)}
                </span>
              </div>
              <div className="flex gap-2">
                <Link to={`/food/${food.slug}`}>
                  <Button variant="outline" size="sm">
                    বিস্তারিত
                  </Button>
                </Link>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleQuickAdd(food)}
                  className="gap-1"
                  aria-label={`${food.nameBn} কার্টে যোগ করুন`}
                >
                  <Plus className="w-4 h-4" />
                  <span>যোগ</span>
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

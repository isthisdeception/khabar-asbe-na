import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Users, ChefHat, ArrowRight, Search } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { toBengaliNumber } from '../utils/formatters';

const SAMPLE_RECIPES = [
  {
    id: 1,
    slug: 'kacchi-biryani',
    titleBn: 'ঘরোয়া স্পেশাল খাসির কাচ্চি বিরিয়ানি',
    summaryBn: 'দমে রান্না করা নরম তুলতুলে খাসির মাংস আর সুগন্ধি বাসমতীর পারফেক্ট কাচ্চি তৈরির সহজ রেসিপি।',
    prepTime: '৪৫ মিনিট',
    cookTime: '১ ঘণ্টা ৩০ মিনিট',
    servings: 5,
    difficulty: 'মাঝারি',
  },
  {
    id: 2,
    slug: 'chittagong-kala-bhuna',
    titleBn: 'খাঁটি চাটগাঁইয়া মেজবানি কালাভুনা',
    summaryBn: 'রাধুনী ও পোস্তদানার ঝাঁঝালো মসলায় ভাজা ভাজা ঐতিহ্যবাহী গরুর মাংসের কালাভুনা।',
    prepTime: '৩০ মিনিট',
    cookTime: '২ ঘণ্টা',
    servings: 6,
    difficulty: 'কঠিন',
  },
  {
    id: 3,
    slug: 'dhaka-fuchka',
    titleBn: 'মুচমুচে ঘরোয়া ফুচকা ও স্পেশাল তেঁতুলের টক',
    summaryBn: 'তালমাখনা ও সুজি দিয়ে মুচমুচে ফুচকার খোলস তৈরি এবং চটপটি মসলায় ভরা স্পেশাল টক।',
    prepTime: '২০ মিনিট',
    cookTime: '২৫ মিনিট',
    servings: 4,
    difficulty: 'সহজ',
  },
];

export const RecipesPage: React.FC = () => {
  const [search, setSearch] = useState('');

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="space-y-3">
        <Badge variant="secondary">রান্নার পাঠশালা</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text">
          খাঁটি বাঙালি রান্নার রেসিপি
        </h1>
        <p className="text-base text-main-text/75 max-w-2xl leading-relaxed">
          খাবার যখন বাস্তবে আসবেই না, তখন নিজেই হয়ে উঠুন আসল শেফ! আমাদের সংগ্রহে রয়েছে বাংলাদেশি ঘরোয়া ও উৎসবের ঐতিহ্যবাহী সব খাবারের খাঁটি রেসিপি।
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-main-text/40" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="রেসিপির নাম দিয়ে খুঁজুন..."
          className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-border-muted bg-card-surface text-main-text text-sm focus:outline-none focus:ring-2 focus:ring-brand-secondary"
        />
      </div>

      {/* Recipe Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SAMPLE_RECIPES.map((recipe) => (
          <Card key={recipe.id} hoverable className="flex flex-col justify-between p-6 space-y-4">
            <div className="space-y-3">
              <div className="w-full h-40 rounded-xl bg-gradient-to-tr from-brand-secondary/20 via-brand-accent/20 to-card-surface flex items-center justify-center text-brand-secondary">
                <ChefHat className="w-12 h-12 opacity-80" />
              </div>
              <div className="flex items-center justify-between">
                <Badge variant="secondary" size="sm">
                  {recipe.difficulty}
                </Badge>
                <span className="text-xs text-main-text/60 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  {toBengaliNumber(recipe.servings)} জনের পরিবেশন
                </span>
              </div>
              <h3 className="font-bold text-lg text-main-text hover:text-brand-secondary transition-colors">
                {recipe.titleBn}
              </h3>
              <p className="text-xs text-main-text/70 line-clamp-2 leading-relaxed">
                {recipe.summaryBn}
              </p>
            </div>

            <div className="pt-3 border-t border-border-muted flex items-center justify-between">
              <span className="text-xs text-main-text/60 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-brand-secondary" />
                রান্নার সময়: {recipe.cookTime}
              </span>
              <Link to={`/recipes/${recipe.slug}`}>
                <Button variant="outline" size="sm" className="gap-1 hover:border-brand-secondary">
                  <span>রেসিপি দেখুন</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

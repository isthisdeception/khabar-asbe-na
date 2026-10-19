import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, Users, ChefHat, CheckCircle2 } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

export const RecipeDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  const ingredients = [
    'খাসির মাংস — ১ কেজি (বড় টুকরো)',
    'বাসমতী চাল — ৫০০ গ্রাম',
    'আলু — ৪টি (বড়, লাল রঙ দিয়ে হালকা ভাজা)',
    'টক দই — ১/২ কাপ',
    'ঘি — ১/২ কাপ',
    'কাচ্চি বিরিয়ানি স্পেশাল মসলা — ২ টেবিল চামচ',
    'আলুবোখারা ও কিশমিশ — ১০-১২টি',
    'জাফরান ভেজানো দুধ — ১/৪ কাপ',
  ];

  const steps = [
    'প্রথমে খাসির মাংস ধুয়ে পানি ঝরিয়ে টক দই, আদা-রসুন বাটা, কাচ্চি মসলা ও লবণ দিয়ে মেরিনেট করে ৩ ঘণ্টা রাখুন।',
    'বাসমতী চাল আধা সিদ্ধ করে পানি ঝরিয়ে রাখুন (৭০% সিদ্ধ)।',
    'হাঁড়ির নিচে মাংস বিছিয়ে তার ওপর ভাজা আলু ও বেরেস্তা দিন।',
    'ওপরে চালের স্তর সাজিয়ে জাফরানি দুধ ও ঘি ছড়িয়ে দিন।',
    'হাঁড়ির মুখ আটা দিয়ে ভালো করে সিল করে প্রথমে ১০ মিনিট বেশি আঁচে এবং পরে ১ ঘণ্টা হালকা আঁচে দমে রাখুন।',
    'নামিয়ে গরম গরম বোরহানি ও সালাদের সাথে পরিবেশন করুন।',
  ];

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <Link
          to="/recipes"
          className="inline-flex items-center gap-2 text-sm font-semibold text-main-text/70 hover:text-brand-secondary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>সকল রেসিপিতে ফিরুন</span>
        </Link>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Badge variant="secondary">প্রচলিত বাঙালি খাবার</Badge>
          {slug && <Badge variant="neutral" size="sm">{slug}</Badge>}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text">
          ঘরোয়া স্পেশাল খাসির কাচ্চি বিরিয়ানি
        </h1>
        <p className="text-base text-main-text/75 leading-relaxed">
          দমে রান্না করা নরম তুলতুলে খাসির মাংস আর সুগন্ধি বাসমতীর পারফেক্ট কাচ্চি তৈরির সহজ রেসিপি।
        </p>

        {/* Quick Meta */}
        <div className="flex flex-wrap gap-4 pt-2 text-sm text-main-text/80">
          <div className="flex items-center gap-2 bg-card-surface px-4 py-2 rounded-xl border border-border-muted shadow-xs">
            <Clock className="w-4 h-4 text-brand-secondary" />
            <span>প্রস্তুতি: ৪৫ মিনিট | রান্না: ১ ঘণ্টা ৩০ মিনিট</span>
          </div>
          <div className="flex items-center gap-2 bg-card-surface px-4 py-2 rounded-xl border border-border-muted shadow-xs">
            <Users className="w-4 h-4 text-brand-secondary" />
            <span>পরিবেশন: ৫ জন</span>
          </div>
          <div className="flex items-center gap-2 bg-card-surface px-4 py-2 rounded-xl border border-border-muted shadow-xs">
            <ChefHat className="w-4 h-4 text-brand-secondary" />
            <span>কঠিনতা: মাঝারি</span>
          </div>
        </div>
      </div>

      {/* Main Recipe Content */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Ingredients */}
        <div className="space-y-4">
          <Card className="p-6 space-y-4 bg-brand-secondary-light/40 border-brand-secondary/20">
            <h2 className="text-lg font-bold text-brand-secondary border-b border-brand-secondary/20 pb-3">
              প্রয়োজনীয় উপাদান
            </h2>
            <ul className="space-y-2.5 text-sm text-main-text/85">
              {ingredients.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-secondary shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Cooking Steps */}
        <div className="md:col-span-2 space-y-4">
          <Card className="p-6 md:p-8 space-y-6">
            <h2 className="text-xl font-bold text-main-text border-b border-border-muted pb-3">
              রান্নার ধারাবাহিক ধাপ
            </h2>
            <div className="space-y-5">
              {steps.map((step, idx) => (
                <div key={idx} className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-brand-secondary text-white font-bold text-sm flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </div>
                  <p className="text-sm sm:text-base text-main-text/85 leading-relaxed pt-1">
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

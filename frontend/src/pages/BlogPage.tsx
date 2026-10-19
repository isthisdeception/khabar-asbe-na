import React from 'react';
import { Link } from 'react-router-dom';
import { Newspaper, Clock, ArrowRight } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { toBengaliNumber } from '../utils/formatters';

const SAMPLE_ARTICLES = [
  {
    id: 1,
    slug: 'why-food-delivery-takes-forever',
    titleBn: '“আর দুই মিনিট ভাই!” — বাংলাদেশি রাইডারদের বিখ্যাত ডায়ালগের পেছনের গল্প',
    summaryBn: 'যানজট, অলিগলি, ভুল মোড় আর অচেনা ভবনের জটলায় ঢাকা শহরের ডেলিভারি জীবনের বাস্তবতা ও হাস্যকৌতুক।',
    readingMinutes: 5,
    publishedAt: '১৭ অক্টোবর, ২০২৬',
  },
  {
    id: 2,
    slug: 'biryani-vs-tehari-great-debate',
    titleBn: 'কাচ্চি বনাম সরিষার তেলের বিফ তেহারি: খাদ্যপ্রেমীদের চিরন্তন লড়াই',
    summaryBn: 'কোনটি বেশি প্রিয়? পুরান ঢাকার সরু গলির তেহারি নাকি বড় উৎসবের শাহী কাচ্চি? দেখে নেওয়া যাক দুই পক্ষের যুক্তি।',
    readingMinutes: 4,
    publishedAt: '১২ অক্টোবর, ২০২৬',
  },
  {
    id: 3,
    slug: 'rainy-day-khichuri-emotion',
    titleBn: 'মেঘলা আকাশে ভুনা খিচুড়ি আর বেগুন ভাজা: কেন এটি বাঙালির আবেগের নাম?',
    summaryBn: 'বৃষ্টির শব্দ আর ইলিশ-খিচুড়ির ঘ্রাণে কেন প্রতিটি বাঙালি নস্টালজিক হয়ে ওঠে—একটি আন্তরিক বিশ্লেষণ।',
    readingMinutes: 6,
    publishedAt: '০৫ অক্টোবর, ২০২৬',
  },
];

export const BlogPage: React.FC = () => {
  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="space-y-3">
        <Badge variant="primary">গল্প ও রম্য</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text">
          খাবার সংস্কৃতি ও ব্লগের গল্প
        </h1>
        <p className="text-base text-main-text/75 max-w-2xl leading-relaxed">
          খাবার নিয়ে রম্য লেখা, ঢাকার খাদ্য সংস্কৃতি এবং খাদ্যপ্রেমীদের নানা মজার অভিজ্ঞতার সংকলন।
        </p>
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SAMPLE_ARTICLES.map((article) => (
          <Card key={article.id} hoverable className="flex flex-col justify-between p-6 space-y-4">
            <div className="space-y-3">
              <div className="w-full h-36 rounded-xl bg-gradient-to-tr from-brand-primary-light via-card-surface to-brand-accent-light flex items-center justify-center text-brand-primary border border-border-muted">
                <Newspaper className="w-10 h-10 opacity-70" />
              </div>
              <div className="flex items-center justify-between text-xs text-main-text/60">
                <span>{article.publishedAt}</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {toBengaliNumber(article.readingMinutes)} মিনিট পাঠ
                </span>
              </div>
              <Link to={`/blog/${article.slug}`}>
                <h3 className="font-bold text-lg text-main-text hover:text-brand-primary transition-colors leading-snug">
                  {article.titleBn}
                </h3>
              </Link>
              <p className="text-xs text-main-text/70 line-clamp-3 leading-relaxed">
                {article.summaryBn}
              </p>
            </div>

            <div className="pt-3 border-t border-border-muted">
              <Link
                to={`/blog/${article.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-primary hover:text-brand-primary-hover transition-colors"
              >
                <span>পুরো লেখা পড়ুন</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

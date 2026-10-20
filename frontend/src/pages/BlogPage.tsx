import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Newspaper, Clock, ArrowRight, Search, RefreshCw, AlertCircle, BookOpen } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { toBengaliNumber, formatBengaliDate } from '../utils/formatters';
import { api } from '../api/client';
import type { ArticleItem } from '../types/api';

export const BlogPage: React.FC = () => {
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchArticles = async (query?: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.getArticles({
        search: query || undefined,
        page_size: 20,
      });
      setArticles(response.results);
    } catch {
      setError('ব্লগ তালিকা লোড করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles(debouncedSearch);
  }, [debouncedSearch]);

  return (
    <div className="space-y-8 max-w-5xl mx-auto px-4 sm:px-6">
      {/* Header */}
      <div className="space-y-3">
        <Badge variant="primary">গল্প ও রম্য</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text">
          খাবার সংস্কৃতি ও ব্লগের গল্প
        </h1>
        <p className="text-base text-main-text/75 max-w-2xl leading-relaxed">
          খাবার নিয়ে রম্য লেখা, ঢাকার খাদ্য সংস্কৃতি, গভীর রাতের ক্ষুধা এবং ভোজনরসিকদের চিরচেনা অভিজ্ঞতার সংকলন।
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-main-text/40">
          <Search className="w-4 h-4" />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="ব্লগ বা খাবারের বিষয় খুঁজুন..."
          className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-border-muted bg-card-surface text-main-text text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary placeholder:text-main-text/40 transition-all shadow-xs"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs text-main-text/50 hover:text-main-text"
          >
            মুছুন
          </button>
        )}
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3].map((n) => (
            <div key={n} className="rounded-2xl border border-border-muted bg-card-surface p-6 space-y-4">
              <div className="w-full h-40 bg-page-bg rounded-xl" />
              <div className="h-4 bg-page-bg rounded w-1/3" />
              <div className="h-6 bg-page-bg rounded w-3/4" />
              <div className="space-y-2">
                <div className="h-3 bg-page-bg rounded w-full" />
                <div className="h-3 bg-page-bg rounded w-5/6" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <Card className="p-8 text-center space-y-4 border-red-200 bg-red-50/50">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
          <p className="text-sm text-red-800 font-medium">{error}</p>
          <Button variant="outline" size="sm" onClick={() => fetchArticles(debouncedSearch)} className="gap-2 mx-auto">
            <RefreshCw className="w-4 h-4" />
            <span>আবার চেষ্টা করুন</span>
          </Button>
        </Card>
      )}

      {/* Empty State */}
      {!loading && !error && articles.length === 0 && (
        <Card className="p-10 text-center space-y-4">
          <BookOpen className="w-12 h-12 text-main-text/30 mx-auto" />
          <h3 className="text-lg font-bold text-main-text">কোনো গল্প পাওয়া যায়নি</h3>
          <p className="text-sm text-main-text/65 max-w-sm mx-auto">
            {debouncedSearch
              ? `“${debouncedSearch}” সম্পর্কিত কোনো ব্লগ পাওয়া যায়নি। ভিন্ন কোনো শব্দ দিয়ে খুঁজে দেখুন।`
              : 'বর্তমানে কোনো প্রকাশিত ব্লগ নেই। শীঘ্রই নতুন গল্প যুক্ত হবে!'}
          </p>
          {debouncedSearch && (
            <Button variant="secondary" size="sm" onClick={() => setSearchQuery('')}>
              সব গল্প দেখুন
            </Button>
          )}
        </Card>
      )}

      {/* Articles Grid */}
      {!loading && !error && articles.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article) => (
            <Card key={article.id} hoverable className="flex flex-col justify-between p-6 space-y-4">
              <div className="space-y-3">
                {article.cover_image ? (
                  <div className="w-full h-40 rounded-xl overflow-hidden border border-border-muted bg-page-bg">
                    <img
                      src={article.cover_image}
                      alt={article.cover_alt_bn || article.title_bn}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                ) : (
                  <div className="w-full h-40 rounded-xl bg-gradient-to-tr from-brand-primary-light via-card-surface to-brand-accent-light flex items-center justify-center text-brand-primary border border-border-muted">
                    <Newspaper className="w-10 h-10 opacity-70" />
                  </div>
                )}

                <div className="flex items-center justify-between text-sm text-main-text-muted pt-1">
                  <span>{formatBengaliDate(article.published_at)}</span>
                  <span className="flex items-center gap-1.5 font-medium">
                    <Clock className="w-3.5 h-3.5" />
                    {toBengaliNumber(article.reading_minutes)} মিনিট পাঠ
                  </span>
                </div>

                <Link to={`/blog/${article.slug}`}>
                  <h3 className="font-extrabold text-xl text-main-text hover:text-brand-primary transition-colors leading-snug">
                    {article.title_bn}
                  </h3>
                </Link>

                <p className="text-sm sm:text-base text-main-text/85 line-clamp-3 leading-relaxed">
                  {article.summary_bn}
                </p>
              </div>

              <div className="pt-3 border-t border-border-muted/70">
                <Link
                  to={`/blog/${article.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-primary hover:text-brand-primary-hover transition-colors"
                >
                  <span>পুরো লেখা পড়ুন</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

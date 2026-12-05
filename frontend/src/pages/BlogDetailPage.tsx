import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, Calendar, AlertCircle, Share2, UtensilsCrossed } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { toBengaliNumber, formatBengaliDate } from '../utils/formatters';
import { buildBreadcrumbJsonLd, SITE_NAME, toAbsoluteUrl, usePageSeo } from '../utils/seo';
import { api } from '../api/client';
import type { ArticleDetail } from '../types/api';
import { useToast } from '../context/ToastContext';

export const BlogDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<ArticleDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  usePageSeo(
    article
      ? {
          title: `${article.title_bn} | ${SITE_NAME}`,
          description: article.summary_bn,
          canonicalPath: `/blog/${article.slug}`,
          image: article.cover_image || undefined,
          ogType: 'article',
          jsonLd: [
            {
              '@context': 'https://schema.org',
              '@type': 'BlogPosting',
              headline: article.title_bn,
              description: article.summary_bn,
              image: article.cover_image ? toAbsoluteUrl(article.cover_image) : undefined,
              datePublished: article.published_at || article.created_at,
              dateModified: article.updated_at || article.published_at,
              inLanguage: 'bn-BD',
              mainEntityOfPage: toAbsoluteUrl(`/blog/${article.slug}`),
              author: {
                '@type': 'Person',
                name: 'Assaduzzaman',
              },
              publisher: {
                '@type': 'Organization',
                name: SITE_NAME,
                url: toAbsoluteUrl('/'),
              },
            },
            buildBreadcrumbJsonLd([
              { name: 'হোম', path: '/' },
              { name: 'গল্প ও ব্লগ', path: '/blog' },
              { name: article.title_bn, path: `/blog/${article.slug}` },
            ]),
          ],
        }
      : error
      ? {
          title: `আর্টিকেল পাওয়া যায়নি | ${SITE_NAME}`,
          description: error,
          canonicalPath: slug ? `/blog/${slug}` : '/blog',
          noindex: true,
        }
      : null
  );

  useEffect(() => {
    if (!slug) return;
    let isMounted = true;
    setLoading(true);
    setError(null);

    api.getArticleDetail(slug)
      .then((data) => {
        if (isMounted) {
          setArticle(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setError('আর্টিকেলটি লোড করা সম্ভব হয়নি বা খুঁজে পাওয়া যায়নি।');
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('ব্লগের লিংক কপি করা হয়েছে!', 'success');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-3xl mx-auto px-4 sm:px-6 animate-pulse">
        <div className="h-6 bg-page-bg rounded w-32" />
        <div className="h-10 bg-page-bg rounded w-3/4" />
        <div className="h-4 bg-page-bg rounded w-1/2" />
        <div className="h-64 bg-page-bg rounded-2xl" />
        <div className="space-y-3">
          <div className="h-4 bg-page-bg rounded w-full" />
          <div className="h-4 bg-page-bg rounded w-full" />
          <div className="h-4 bg-page-bg rounded w-5/6" />
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 text-center">
        <Card className="p-8 space-y-4">
          <AlertCircle className="w-12 h-12 text-state-error mx-auto" />
          <h2 className="text-xl font-bold text-main-text">আর্টিকেলটি পাওয়া যায়নি</h2>
          <p className="text-sm text-main-text/70">{error || 'অনুরোধকৃত আর্টিকেলটি বিদ্যমান নেই।'}</p>
          <div className="pt-2">
            <Link to="/blog">
              <Button variant="primary" size="sm" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                <span>সব ব্লগে ফিরে যান</span>
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const paragraphs = article.body_bn
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="space-y-8 max-w-3xl mx-auto px-4 sm:px-6">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 text-sm font-semibold text-main-text/70 hover:text-brand-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>সব ব্লগে ফিরে যান</span>
        </Link>
        <button
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-main-text/80 hover:text-brand-primary transition-colors bg-card-surface border border-border-muted px-3.5 py-1.5 rounded-xl shadow-2xs"
          title="লিংক কপি করুন"
        >
          <Share2 className="w-4 h-4" />
          <span>শেয়ার করুন</span>
        </button>
      </div>

      {/* Header */}
      <header className="space-y-4">
        <div className="flex items-center gap-2">
          <Badge variant="primary">খাদ্য সংস্কৃতি ও গল্প</Badge>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-main-text leading-tight">
          {article.title_bn}
        </h1>

        <div className="flex items-center gap-4 text-sm sm:text-base text-main-text-muted font-medium border-y border-border-muted py-3.5">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-main-text-muted" />
            {formatBengaliDate(article.published_at)}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-main-text-muted" />
            {toBengaliNumber(article.reading_minutes)} মিনিট পাঠ
          </span>
        </div>
      </header>

      {/* Cover Image */}
      {article.cover_image && (
        <div className="w-full h-64 sm:h-80 md:h-96 rounded-3xl overflow-hidden border border-border-muted shadow-warm-xs bg-page-bg">
          <img
            src={article.cover_image}
            alt={article.cover_alt_bn || article.title_bn}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Article Body */}
      <Card className="p-6 md:p-10 space-y-6 text-base sm:text-lg text-main-text/85 leading-relaxed">
        {/* Highlighted Summary */}
        <div className="p-5 sm:p-6 bg-page-bg/70 rounded-2xl border-l-4 border-brand-primary text-main-text font-medium text-lg sm:text-xl leading-relaxed">
          {article.summary_bn}
        </div>

        {/* Paragraphs */}
        <div className="space-y-5 text-main-text/85 leading-relaxed pt-2">
          {paragraphs.map((p, idx) => {
            // Check if paragraph is a heading or quote
            if (p.startsWith('# ') || p.startsWith('## ') || p.startsWith('### ')) {
              const cleanHeading = p.replace(/^#+\s*/, '');
              return (
                <h2 key={idx} className="text-2xl sm:text-3xl font-bold text-main-text pt-4 pb-1">
                  {cleanHeading}
                </h2>
              );
            }
            if (p.startsWith('> ') || p.startsWith('“') && p.endsWith('”') && p.length < 120) {
              const cleanQuote = p.replace(/^>\s*/, '');
              return (
                <div key={idx} className="p-5 bg-brand-primary-light/30 rounded-2xl border border-brand-primary/20 text-base sm:text-lg text-main-text italic font-medium leading-relaxed">
                  {cleanQuote}
                </div>
              );
            }
            return (
              <p key={idx} className="text-base sm:text-lg leading-relaxed">
                {p}
              </p>
            );
          })}
        </div>

        {/* Footer suggestion */}
        <div className="pt-6 border-t border-border-muted flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm sm:text-base text-main-text-muted font-medium">
            <UtensilsCrossed className="w-5 h-5 text-brand-primary" />
            <span>ক্ষুধা লেগেছে? আমাদের খাবারের মেনু ঘুরে দেখুন!</span>
          </div>
          <Link to="/food">
            <Button variant="secondary" size="md">
              মেনু দেখুন
            </Button>
          </Link>
        </div>
      </Card>
    </article>
  );
};

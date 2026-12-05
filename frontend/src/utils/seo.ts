import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export const SITE_URL = 'https://khabarasbena.site';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-preview.jpg`;
export const SITE_NAME = 'খাবার আসবে না';

export interface PageSeoConfig {
  title: string;
  description: string;
  canonicalPath?: string;
  image?: string;
  ogType?: 'website' | 'article' | 'product';
  noindex?: boolean;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

const DEFAULT_HOME_SEO: PageSeoConfig = {
  title: 'খাবার আসবে না — কাল্পনিক অর্ডারে বাস্তব মানবিকতা',
  description:
    'ফুড ডেলিভারি সিমুলেটর যেখানে খাবার আসবে না! ৮০+ দেশি খাবারে ফান অর্ডার করুন, মজার পোস্টার শেয়ার করুন — প্রতিটি ইউনিক অর্ডারে খাদ্য তহবিলে যোগ হয় ৫ পয়সা।',
  canonicalPath: '/',
  image: DEFAULT_OG_IMAGE,
  ogType: 'website',
  noindex: false,
};

const STATIC_ROUTE_SEO: Record<string, PageSeoConfig> = {
  '/': DEFAULT_HOME_SEO,
  '/food': {
    title: 'সম্পূর্ণ মেনু — ৮০+ দেশি খাবারের তালিকা | খাবার আসবে না',
    description:
      'কাচ্চি বিরিয়ানি, ইলিশ পোলাও, ফুচকা, খিচুড়ি ও চা-সহ ৮০+ দেশি খাবারের কাল্পনিক মেনু দেখুন এবং ফান অর্ডার করুন।',
    canonicalPath: '/food',
  },
  '/blog': {
    title: 'গল্প ও ব্লগ — ঢাকার জ্যাম ও রাইডার ডায়ালগ | খাবার আসবে না',
    description:
      'বাংলাদেশি ফুড ডেলিভারি সংস্কৃতি, ঢাকার যানজট ও কাল্পনিক অর্ডারের পেছনের মজার গল্প ও ব্লগ পড়ুন।',
    canonicalPath: '/blog',
  },
  '/leaderboard': {
    title: 'লাইভ ফান ও অনুদান স্বচ্ছতা বোর্ড | খাবার আসবে না',
    description:
      'মোট ফান অর্ডার, ইউনিক ভিজিটর ও যাচাইকৃত খাদ্য তহবিলের অনুদান স্বচ্ছতা বোর্ড দেখুন।',
    canonicalPath: '/leaderboard',
  },
  '/about': {
    title: 'আমাদের সম্পর্কে — খাবার আসবে না',
    description:
      'জানুন কেন ও কীভাবে তৈরি হয়েছে ‘খাবার আসবে না’ ফুড-ডেলিভারি প্যারোডি সিমুলেটর এবং প্রতিটি ইউনিক অর্ডারে খাদ্য তহবিলের উদ্যোগ।',
    canonicalPath: '/about',
  },
  '/faq': {
    title: 'সাধারণ প্রশ্নোত্তর (FAQ) | খাবার আসবে না',
    description:
      'খাবার কি সত্যি আসবে? টাকা কাটা হবে কিনা? আমার তথ্য কি নিরাপদ? খাবার আসবে না সম্পর্কিত সব প্রশ্নের উত্তর জানুন।',
    canonicalPath: '/faq',
  },
  '/sponsor': {
    title: 'স্পন্সরশিপ ও পার্টনারশিপ | খাবার আসবে না',
    description:
      'খাবার আসবে না প্ল্যাটফর্ম ও এর মানবিক খাদ্য তহবিল উদ্যোগের সাথে স্পন্সর বা পার্টনার হিসেবে যুক্ত হওয়ার তথ্য।',
    canonicalPath: '/sponsor',
  },
  '/photo-credits': {
    title: 'ছবির কৃতজ্ঞতা ও লাইসেন্স | খাবার আসবে না',
    description:
      'খাবার আসবে না ওয়েবসাইটে ব্যবহৃত সব খাবার ও ব্লগ ছবির উৎস, ফটোগ্রাফার ও লাইসেন্সের তথ্য।',
    canonicalPath: '/photo-credits',
  },
  '/contact': {
    title: 'যোগাযোগ করুন | খাবার আসবে না',
    description:
      'মতামত, পার্টনারশিপ বা প্রযুক্তিগত সহায়তার জন্য খাবার আসবে না টিম ও নির্মাতা Assaduzzaman-এর সাথে যোগাযোগ করুন।',
    canonicalPath: '/contact',
  },
  '/privacy': {
    title: 'গোপনীয়তা নীতি (Privacy Policy) | খাবার আসবে না',
    description:
      'খাবার আসবে না কীভাবে আপনার গোপনীয়তা রক্ষা করে, কী তথ্য সংরক্ষণ করে এবং কীভাবে নিরাপদ রাখে তা বিস্তারিত পড়ুন।',
    canonicalPath: '/privacy',
  },
  '/terms': {
    title: 'ব্যবহারের শর্তাবলী | খাবার আসবে না',
    description:
      'খাবার আসবে না প্যারোডি ফুড ডেলিভারি সিমুলেটর ব্যবহারের নিয়মাবলি ও গুরুত্বপূর্ণ দায়মুক্তি শর্তাবলী।',
    canonicalPath: '/terms',
  },
  '/checkout': {
    title: 'অর্ডার চেকআউট | খাবার আসবে না',
    description: 'আপনার কাল্পনিক ফান অর্ডার সম্পূর্ণ করুন। কোনো বাস্তব খাবার বা টাকা কাটা হয় না।',
    canonicalPath: '/checkout',
    noindex: true,
  },
  '/orders': {
    title: 'আপনার অর্ডার ইতিহাস | খাবার আসবে না',
    description: 'এই ব্রাউজার থেকে তৈরি আপনার সাম্প্রতিক কাল্পনিক অর্ডারগুলোর তালিকা দেখুন।',
    canonicalPath: '/orders',
    noindex: true,
  },
};

/**
 * Converts a relative asset or route path into a canonical https://khabarasbena.site URL.
 */
export function toAbsoluteUrl(pathOrUrl?: string): string {
  if (!pathOrUrl) return SITE_URL;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${normalized}`;
}

/**
 * Resolves static/prefix SEO defaults for a given router pathname.
 */
export function resolveRouteSeo(pathname: string): PageSeoConfig {
  const normalized = pathname !== '/' && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  if (STATIC_ROUTE_SEO[normalized]) {
    return STATIC_ROUTE_SEO[normalized];
  }

  if (normalized.startsWith('/track/')) {
    const code = normalized.replace('/track/', '').trim();
    return {
      title: code ? `অর্ডার #${code} ট্র্যাকিং | ${SITE_NAME}` : `অর্ডার ট্র্যাকিং | ${SITE_NAME}`,
      description: 'আপনার কাল্পনিক অর্ডারের রাইডার ট্র্যাকিং নাটক ও পোস্টার দেখুন।',
      canonicalPath: normalized,
      noindex: true,
    };
  }

  if (normalized.startsWith('/food/')) {
    return {
      title: `খাবারের বিস্তারিত | ${SITE_NAME}`,
      description: 'দেশি খাবারের কাল্পনিক মেনু বিস্তারিত দেখুন ও ফান অর্ডার করুন।',
      canonicalPath: normalized,
    };
  }

  if (normalized.startsWith('/blog/')) {
    return {
      title: `গল্প ও ব্লগ | ${SITE_NAME}`,
      description: 'খাবার আসবে না ব্লগ আর্টিকেল পড়ুন।',
      canonicalPath: normalized,
      ogType: 'article',
    };
  }

  return {
    title: `পৃষ্ঠা পাওয়া যায়নি | ${SITE_NAME}`,
    description: 'অনুরোধকৃত পৃষ্ঠাটি খুঁজে পাওয়া যায়নি।',
    canonicalPath: normalized,
    noindex: true,
  };
}

/**
 * Builds Schema.org BreadcrumbList JSON-LD items cleanly.
 */
export function buildBreadcrumbJsonLd(
  items: ReadonlyArray<{ name: string; path: string }>
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: toAbsoluteUrl(item.path),
    })),
  };
}

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string): void {
  if (typeof document === 'undefined') return;
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function syncJsonLd(jsonLd?: PageSeoConfig['jsonLd']): void {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('page-jsonld');
  if (!jsonLd) {
    existing?.remove();
    return;
  }

  const script = existing || document.createElement('script');
  script.id = 'page-jsonld';
  script.setAttribute('type', 'application/ld+json');
  script.textContent = JSON.stringify(jsonLd);
  if (!existing) {
    document.head.appendChild(script);
  }
}

/**
 * Updates document title, meta tags, canonical link, Open Graph, Twitter cards, and page JSON-LD.
 */
export function applyPageSeo(config: PageSeoConfig): void {
  if (typeof document === 'undefined') return;

  const canonicalUrl = toAbsoluteUrl(config.canonicalPath || '/');
  const imageUrl = toAbsoluteUrl(config.image || DEFAULT_OG_IMAGE);
  const robotsValue = config.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large';

  document.title = config.title;
  upsertCanonical(canonicalUrl);
  upsertMeta('name', 'description', config.description);
  upsertMeta('name', 'robots', robotsValue);

  upsertMeta('property', 'og:type', config.ogType || 'website');
  upsertMeta('property', 'og:title', config.title);
  upsertMeta('property', 'og:description', config.description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:image', imageUrl);
  upsertMeta('property', 'og:image:secure_url', imageUrl);

  upsertMeta('name', 'twitter:title', config.title);
  upsertMeta('name', 'twitter:description', config.description);
  upsertMeta('name', 'twitter:image', imageUrl);

  syncJsonLd(config.jsonLd);
}

/**
 * Applies route-level default SEO on every navigation change.
 */
export function useRouteSeo(): void {
  const { pathname } = useLocation();
  useEffect(() => {
    applyPageSeo(resolveRouteSeo(pathname));
  }, [pathname]);
}

/**
 * Overrides SEO metadata & optional JSON-LD for dynamic pages once data loads.
 */
export function usePageSeo(config: PageSeoConfig | null): void {
  const { pathname } = useLocation();
  const title = config?.title;
  const description = config?.description;
  const canonicalPath = config?.canonicalPath;
  const image = config?.image;
  const ogType = config?.ogType;
  const noindex = config?.noindex;
  const serializedJsonLd = config?.jsonLd ? JSON.stringify(config.jsonLd) : '';

  useEffect(() => {
    if (!title || !description) return;
    const parsedJsonLd = serializedJsonLd
      ? (JSON.parse(serializedJsonLd) as PageSeoConfig['jsonLd'])
      : undefined;

    applyPageSeo({
      title,
      description,
      canonicalPath: canonicalPath ?? pathname,
      image,
      ogType,
      noindex,
      jsonLd: parsedJsonLd,
    });
    return () => {
      syncJsonLd(undefined);
    };
  }, [pathname, title, description, canonicalPath, image, ogType, noindex, serializedJsonLd]);
}

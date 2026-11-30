import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck, RefreshCw, AlertCircle } from 'lucide-react';

interface TurnstileRenderOptions {
  sitekey: string;
  theme?: 'light' | 'dark' | 'auto';
  size?: 'normal' | 'compact' | 'flexible';
  callback?: (token: string) => void;
  'expired-callback'?: () => void;
  'error-callback'?: () => void;
}

interface TurnstileApi {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const TURNSTILE_SCRIPT_ID = 'cf-turnstile-script';
const TURNSTILE_SCRIPT_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let turnstileScriptPromise: Promise<void> | null = null;

function loadTurnstileScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.turnstile) return Promise.resolve();
  if (turnstileScriptPromise) return turnstileScriptPromise;

  turnstileScriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.getElementById(TURNSTILE_SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => {
          turnstileScriptPromise = null;
          reject(new Error('Cloudflare Turnstile script failed to load'));
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.id = TURNSTILE_SCRIPT_ID;
    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      turnstileScriptPromise = null;
      reject(new Error('Cloudflare Turnstile script failed to load'));
    };
    document.head.appendChild(script);
  });

  return turnstileScriptPromise;
}

export interface TurnstileWidgetProps {
  siteKey: string;
  onToken: (token: string) => void;
  resetKey?: number;
}

type WidgetStatus = 'loading' | 'ready' | 'verified' | 'expired' | 'error';

/**
 * Explicit Cloudflare Turnstile widget wrapper for React.
 * Keeps callback stability via ref so parent re-renders never recreate the widget.
 */
export const TurnstileWidget: React.FC<TurnstileWidgetProps> = ({
  siteKey,
  onToken,
  resetKey = 0,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenRef = useRef(onToken);

  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  const [status, setStatus] = useState<WidgetStatus>('loading');
  const [retryCount, setRetryCount] = useState<number>(0);

  useEffect(() => {
    if (!siteKey) return;
    let isMounted = true;

    loadTurnstileScript()
      .then(() => {
        if (!isMounted || !containerRef.current || !window.turnstile) return;

        if (widgetIdRef.current) {
          try {
            window.turnstile.remove(widgetIdRef.current);
          } catch {}
          widgetIdRef.current = null;
        }

        const id = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          theme: 'light',
          size: 'flexible',
          callback: (token: string) => {
            if (!isMounted) return;
            setStatus('verified');
            onTokenRef.current(token);
          },
          'expired-callback': () => {
            if (!isMounted) return;
            setStatus('expired');
            onTokenRef.current('');
          },
          'error-callback': () => {
            if (!isMounted) return;
            setStatus('error');
            onTokenRef.current('');
          },
        });

        widgetIdRef.current = id;
        setStatus((prev) => (prev === 'loading' ? 'ready' : prev));
      })
      .catch(() => {
        if (!isMounted) return;
        setStatus('error');
        onTokenRef.current('');
      });

    return () => {
      isMounted = false;
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {}
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, retryCount]);

  useEffect(() => {
    if (resetKey === 0) return;
    if (widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
      } catch {}
    }
    onTokenRef.current('');
  }, [resetKey]);

  const handleRetry = () => {
    setStatus('loading');
    onTokenRef.current('');
    if (widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
        setStatus('ready');
        return;
      } catch {}
    }
    setRetryCount((prev) => prev + 1);
  };

  return (
    <div className="rounded-2xl bg-card-surface border border-border-muted p-4 sm:p-5 shadow-warm-sm space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-main-text">
          <ShieldCheck className="w-4 h-4 text-brand-primary shrink-0" />
          <span>বট প্রতিরোধ ও সুরক্ষা যাচাই</span>
        </div>
        {status === 'verified' && (
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 border border-emerald-500/20">
            যাচাই সম্পন্ন ✓
          </span>
        )}
      </div>

      <div ref={containerRef} className="min-h-[65px] flex items-center justify-center" />

      {(status === 'expired' || status === 'error') && (
        <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          <div className="flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              {status === 'expired'
                ? 'যাচাইয়ের সময় শেষ হয়েছে। অনুগ্রহ করে আবার সম্পন্ন করুন।'
                : 'সুরক্ষা যাচাই লোড হতে সমস্যা হয়েছে (অ্যাড-ব্লকার বন্ধ করে আবার চেষ্টা করুন)।'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1 font-bold text-brand-primary hover:underline shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>আবার চেষ্টা</span>
          </button>
        </div>
      )}
    </div>
  );
};

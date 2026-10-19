import { useState, useEffect } from 'react';
import { UtensilsCrossed, CheckCircle2, AlertCircle, RefreshCw, Database, Server } from 'lucide-react';

interface HealthResponse {
  status: string;
  message_bn: string;
  database: {
    status: string;
    engine: string;
    message_bn: string;
  };
  server_time: string;
}

export function App() {
  const [healthData, setHealthData] = useState<HealthResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1';

  const checkHealth = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${apiBaseUrl}/health/`);
      if (!response.ok) {
        throw new Error(`সার্ভার থেকে ত্রুটি এসেছে: ${response.status}`);
      }
      const data: HealthResponse = await response.json();
      setHealthData(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('অপ্রত্যাশিত ত্রুটি ঘটেছে');
      }
      setHealthData(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkHealth();
  }, []);

  return (
    <main className="min-h-screen bg-page-bg text-main-text flex flex-col justify-between p-4 md:p-8 font-bangla">
      {/* Top Banner */}
      <header className="max-w-4xl mx-auto w-full text-center pt-8">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-primary/10 text-brand-primary text-sm font-semibold mb-4 border border-brand-primary/20">
          <UtensilsCrossed className="w-4 h-4" />
          <span>ধাপ ১ — প্রাথমিক ভিত্তি স্থাপন সম্পন্ন</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-main-text mb-3">
          বাংলা ফুড সিমুলেটর তৈরি হচ্ছে
        </h1>
        <p className="text-lg text-main-text/75 max-w-2xl mx-auto leading-relaxed">
          <strong>খাবার আসে না</strong> — এটি বাংলাদেশি প্রেক্ষাপটে তৈরি সম্পূর্ণ বিনোদনমূলক ও কাল্পনিক ফুড ডেলিভারি সিমুলেটর। এখানে কোনো খাবার বাস্তবে আসে না এবং কোনো টাকা কাটা হয় না।
        </p>
      </header>

      {/* Main Status Card */}
      <section className="max-w-xl mx-auto w-full my-8 bg-card-surface rounded-2xl shadow-sm border border-border-muted p-6 md:p-8">
        <div className="flex items-center justify-between pb-4 border-b border-border-muted mb-6">
          <div className="flex items-center gap-3">
            <Server className="w-6 h-6 text-brand-primary" />
            <h2 className="text-xl font-bold text-main-text">ব্যাকএন্ড সংযোগ অবস্থা</h2>
          </div>
          <button
            onClick={checkHealth}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-page-bg hover:bg-border-muted/50 border border-border-muted text-main-text transition disabled:opacity-50"
            title="পুনরায় পরীক্ষা করুন"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-brand-primary' : ''}`} />
            <span>যাচাই করুন</span>
          </button>
        </div>

        {/* State Display */}
        {isLoading ? (
          <div className="py-8 text-center space-y-3">
            <div className="inline-block w-8 h-8 border-4 border-brand-primary/30 border-t-brand-primary rounded-full animate-spin"></div>
            <p className="text-main-text/70">ব্যাকএন্ড সার্ভারে সংযোগ পরীক্ষা করা হচ্ছে...</p>
          </div>
        ) : error ? (
          <div className="rounded-xl bg-red-50 border border-red-200 p-4 space-y-2">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
              <div>
                <h3 className="font-semibold text-red-800">সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি</h3>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
            <div className="text-xs text-red-600 bg-white/60 p-2.5 rounded-lg mt-2">
              অনুগ্রহ করে নিশ্চিত করুন যে Django সার্ভারটি চালু আছে:<br />
              <code className="font-mono bg-red-100/80 px-1 py-0.5 rounded text-red-900">
                python manage.py runserver 127.0.0.1:8000
              </code>
            </div>
          </div>
        ) : healthData ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-green-50 border border-green-200">
              <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 shrink-0" />
              <div>
                <h3 className="font-semibold text-green-900">{healthData.message_bn}</h3>
                <p className="text-xs text-green-700 mt-1">
                  API পাথ: <span className="font-mono">{apiBaseUrl}/health/</span>
                </p>
              </div>
            </div>

            {/* Database Status */}
            <div className="p-4 rounded-xl bg-page-bg border border-border-muted">
              <div className="flex items-center gap-2 mb-2">
                <Database className="w-4 h-4 text-brand-secondary" />
                <span className="font-semibold text-sm text-main-text">ডেটাবেজ স্ট্যাটাস</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ml-auto ${
                  healthData.database.status === 'connected'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-amber-100 text-amber-800'
                }`}>
                  {healthData.database.status === 'connected' ? 'সংযুক্ত' : 'অপেক্ষমান'}
                </span>
              </div>
              <p className="text-xs text-main-text/80 leading-relaxed">
                {healthData.database.message_bn}
              </p>
              <p className="text-[11px] text-main-text/60 mt-1 font-mono">
                ইঞ্জিন: {healthData.database.engine}
              </p>
            </div>
          </div>
        ) : null}

        {/* Feature Checkpoints for Step 1 */}
        <div className="mt-6 pt-4 border-t border-border-muted">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-main-text/60 mb-3">
            ধাপ ১ চেকলিস্ট
          </h4>
          <ul className="space-y-2 text-sm text-main-text/80">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand-secondary shrink-0" />
              <span>React + Vite + TypeScript (Strict) স্ক্যাফোল্ড</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand-secondary shrink-0" />
              <span>Tailwind CSS এবং বাংলা ফন্ট কনফিগারেশন</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand-secondary shrink-0" />
              <span>Django REST Framework এবং PostgreSQL কনফিগারেশন</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand-secondary shrink-0" />
              <span>CORS এবং হেলথ চেক অ্যান্ডপয়েন্ট</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto w-full text-center text-xs text-main-text/60 py-4 border-t border-border-muted/60">
        <p>খাবার আসে না — সর্বস্বত্ব সংরক্ষিত ২০২৬। এটি সম্পূর্ণ একটি কাল্পনিক সিমুলেটর প্রজেক্ট।</p>
      </footer>
    </main>
  );
}

export default App;

import { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';

export const ContactPage: React.FC = () => {
  const [subject, setSubject] = useState('পরামর্শ');
  const [message, setMessage] = useState('');
  const [isSent, setIsSent] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setIsSent(true);
    showToast('আপনার বার্তাটি সফলভাবে পাঠানো হয়েছে!', 'success');
    setMessage('');
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="space-y-3">
        <Badge variant="primary">যোগাযোগ</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text">
          আমাদের সাথে যোগাযোগ করুন
        </h1>
        <p className="text-base text-main-text/75 leading-relaxed">
          আপনার কোনো পরামর্শ, মজার খাবারের আইডিয়া বা প্রশ্ন থাকলে নির্দ্বিধায় জানান।
        </p>
      </div>

      <Card className="p-6 md:p-8 space-y-6">
        {isSent ? (
          <div className="p-6 text-center space-y-3 bg-green-50 border border-green-200 rounded-2xl">
            <CheckCircle2 className="w-10 h-10 text-state-success mx-auto" />
            <h3 className="text-xl font-bold text-green-950">ধন্যবাদ! বার্তাটি পাওয়া গেছে।</h3>
            <p className="text-sm text-green-800">
              আমরা আপনার মতামতকে গুরুত্ব সহকারে বিবেচনা করব।
            </p>
            <Button variant="outline" size="sm" onClick={() => setIsSent(false)} className="mt-2">
              আরেকটি বার্তা পাঠান
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="subject" className="text-sm font-bold text-main-text block">
                বার্তার বিষয়
              </label>
              <select
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-border-muted bg-page-bg/40 focus:bg-white text-main-text text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
              >
                <option value="পরামর্শ">নতুন খাবারের আইডিয়া / পরামর্শ</option>
                <option value="অভিযোগ">বাগ বা ত্রুটি সংক্রান্ত তথ্য</option>
                <option value="স্পন্সর">স্পন্সরশিপ বা পার্টনারশিপ</option>
                <option value="অন্যান্য">অন্যান্য জিজ্ঞাসা</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="message" className="text-sm font-bold text-main-text block">
                আপনার বার্তা <span className="text-state-error">*</span>
              </label>
              <textarea
                id="message"
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="আপনার বক্তব্য বা আইডিয়া এখানে লিখুন..."
                className="w-full px-4 py-2.5 rounded-xl border border-border-muted bg-page-bg/40 focus:bg-white text-main-text text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
              <span className="text-[11px] text-main-text/60 block">
                * আমরা কোনো অপ্রয়োজনীয় ব্যক্তিগত তথ্য (যেমন ঠিকানা বা পাসওয়ার্ড) সংগ্রহ করি না।
              </span>
            </div>

            <Button variant="primary" fullWidth size="lg" type="submit" className="gap-2">
              <Send className="w-4 h-4" />
              <span>বার্তা পাঠান</span>
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
};

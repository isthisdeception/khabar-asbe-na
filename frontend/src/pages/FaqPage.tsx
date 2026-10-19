import { HelpCircle } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

const FAQS = [
  {
    q: 'খাবার কি আসলেই আমার ঠিকানায় পৌঁছে দেওয়া হবে?',
    a: 'না! এটি সম্পূর্ণ একটি কাল্পনিক এবং বিনোদনমূলক ফুড-ডেলিভারি সিমুলেটর ওয়েবসাইট। এখানে কোনো বাস্তব খাবার রান্না, প্যাকেজিং বা হোম ডেলিভারি করা হয় না।',
  },
  {
    q: 'আমার অ্যাকাউন্ট বা ব্যাংক কার্ড থেকে কি কোনো টাকা কাটা হবে?',
    a: 'একদমই না। আমাদের সাইটে কোনো পেমেন্ট গেটওয়ে, কার্ড নম্বর চাওয়ার অপশন বা বিকাশ/নগদ পেমেন্ট নেই। পুরো প্রক্রিয়াই বিনামূল্যে এবং ১০০% কাল্পনিক।',
  },
  {
    q: 'চেকআউটে আমার ফোন নম্বর ও নাম কেন চাওয়া হয়?',
    a: 'এটি কাল্পনিক অর্ডারের রিয়েলিস্টিক অভিজ্ঞতা দেওয়ার জন্য নেওয়া হয়, যাতে আপনি স্ক্রিনে আপনার নিজস্ব ট্র্যাকিং স্ট্যাটাস দেখতে পান। কোনো স্প্যাম এসএমএস বা কল কখনোই পাঠানো হবে না।',
  },
  {
    q: 'সাইটের রেসিপিগুলো কি বাস্তব?',
    a: 'হ্যাঁ! আমাদের রেসিপি সেকশনে দেওয়া রান্নার উপকরণ ও ধারাবাহিক নির্দেশনাসমূহ পুরোপুরি খাঁটি ও বাস্তব। খাবার না এলে আপনি নিজেই সেই রেসিপি দেখে ঘরে রান্না করতে পারবেন।',
  },
  {
    q: 'আমার ব্যক্তিগত তথ্য কি অন্য কেউ দেখতে পাবে?',
    a: 'কখনোই না। আপনার নাম বা ফোন নম্বর কোনো পাবলিক এপিআই বা অন্য দর্শকের পাতায় প্রকাশ করা হয় না। এটি অত্যন্ত সুরক্ষিতভাবে এনক্রিপ্টেড ও সংরক্ষিত থাকে।',
  },
];

export const FaqPage: React.FC = () => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="space-y-3">
        <Badge variant="secondary">প্রশ্ন ও উত্তর</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text">
          সাধারণ জিজ্ঞাসা (FAQ)
        </h1>
        <p className="text-base text-main-text/75 leading-relaxed">
          ‘খাবার আসে না’ সম্পর্কে আপনার মনে থাকা সব প্রশ্নের সৎ ও সুস্পষ্ট উত্তর।
        </p>
      </div>

      <div className="space-y-4">
        {FAQS.map((faq, idx) => (
          <Card key={idx} className="p-6 space-y-3">
            <h3 className="text-lg font-bold text-main-text flex items-center justify-between">
              <span>{faq.q}</span>
              <HelpCircle className="w-5 h-5 text-brand-primary shrink-0 ml-2" />
            </h3>
            <p className="text-sm sm:text-base text-main-text/80 leading-relaxed pt-1 border-t border-border-muted/60">
              {faq.a}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
};

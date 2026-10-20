import React from 'react';
import {
  Mail,
  MessageSquare,
  Globe,
  ShieldCheck,
  ExternalLink,
  Code2
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

const GithubIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    stroke="currentColor"
    strokeWidth="2"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

export const ContactPage: React.FC = () => {
  return (
    <div className="space-y-8 max-w-3xl mx-auto px-4 sm:px-6">
      {/* Header */}
      <div className="space-y-3">
        <Badge variant="primary">যোগাযোগ ও উন্মুক্ত প্ল্যাটফর্ম</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text">
          আমাদের সাথে যোগাযোগ
        </h1>
        <p className="text-base text-main-text/75 leading-relaxed">
          আপনার কোনো পরামর্শ, মজার খাবারের আইডিয়া, বাগ রিপোর্ট বা ডেটা ডিলিটেশনের অনুরোধ থাকলে সরাসরি আমাদের অফিসিয়াল মাধ্যমে যোগাযোগ করুন।
        </p>
      </div>

      {/* Safety Notice: No PII Form */}
      <div className="p-4 sm:p-5 rounded-2xl bg-brand-primary-light/40 border border-brand-primary/20 flex items-start gap-3.5 text-sm sm:text-base text-main-text/85 leading-relaxed">
        <ShieldCheck className="w-5 h-5 text-brand-primary shrink-0 mt-0.5" />
        <div>
          <strong>কোনো তথ্য সংগ্রহের ফর্ম নেই:</strong> আপনার ব্যক্তিগত তথ্যের সর্বোচ্চ সুরক্ষার স্বার্থে এই পেজে কোনো মেসেজ বা ইমেইল সংগ্রহের ইনপুট ফর্ম রাখা হয়নি। যোগাযোগের জন্য সরাসরি নিচের উন্মুক্ত লিংকগুলো ব্যবহার করুন।
        </div>
      </div>

      {/* Contact Channels Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Email */}
        <Card className="p-6 space-y-4 hover:border-brand-primary/50 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
            <Mail className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-bold text-base sm:text-lg text-main-text">অফিসিয়াল ইমেইল</h3>
            <p className="text-sm text-main-text-muted leading-relaxed">
              সরাসরি যোগাযোগ, ডেটা মুছে ফেলার আবেদন বা পার্টনারশিপ অনুসন্ধানের জন্য।
            </p>
          </div>
          <a
            href="mailto:contact@khabar-asbe-na.local"
            className="inline-flex items-center gap-1.5 text-sm sm:text-base font-bold text-brand-primary hover:underline break-all"
          >
            <span>contact@khabar-asbe-na.local</span>
            <ExternalLink className="w-4 h-4 shrink-0" />
          </a>
        </Card>

        {/* GitHub Repository */}
        <Card className="p-6 space-y-4 hover:border-brand-primary/50 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-page-bg border border-border-muted flex items-center justify-center text-main-text">
            <GithubIcon className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-bold text-base sm:text-lg text-main-text">গিটহাব রিপোজিটরি</h3>
            <p className="text-sm text-main-text-muted leading-relaxed">
              ওপেন সোর্স কোডবেস দেখা, স্টার দেওয়া এবং টেকনিক্যাল বিষয়ে অবদান রাখা।
            </p>
          </div>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm sm:text-base font-bold text-brand-primary hover:underline"
          >
            <span>GitHub / khabar-asbe-na</span>
            <ExternalLink className="w-4 h-4 shrink-0" />
          </a>
        </Card>

        {/* Issue & Feedback */}
        <Card className="p-6 space-y-4 hover:border-brand-primary/50 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-brand-secondary/10 flex items-center justify-center text-brand-secondary">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-bold text-base sm:text-lg text-main-text">পরামর্শ ও বাগ রিপোর্ট</h3>
            <p className="text-sm text-main-text-muted leading-relaxed">
              নতুন কোনো খাবারের প্রস্তাব বা সাইটের কোনো ত্রুটি জানাতে ইস্যু তৈরি করুন।
            </p>
          </div>
          <a
            href="https://github.com/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm sm:text-base font-bold text-brand-secondary hover:underline"
          >
            <span>ইস্যু ট্র্যাকার খুলুন</span>
            <ExternalLink className="w-4 h-4 shrink-0" />
          </a>
        </Card>

        {/* Developer Network */}
        <Card className="p-6 space-y-4 hover:border-brand-primary/50 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-brand-accent/20 flex items-center justify-center text-[#8C6D1F]">
            <Globe className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-bold text-base sm:text-lg text-main-text">ডেভেলপার নেটওয়ার্ক</h3>
            <p className="text-sm text-main-text-muted leading-relaxed">
              প্রজেক্টের নির্মাতা ও বাংলাদেশি ওয়েব ডেভেলপার কমিউনিটির সাথে যুক্ত হতে।
            </p>
          </div>
          <span className="text-sm sm:text-base font-bold text-main-text/90">
            ঢাকা, বাংলাদেশ 🇧🇩
          </span>
        </Card>
      </div>

      {/* Additional Note */}
      <Card className="p-6 border-dashed border-border-muted bg-card-surface/50 text-sm sm:text-base text-main-text/85 space-y-2 leading-relaxed">
        <h4 className="font-bold text-main-text text-base sm:text-lg flex items-center gap-2">
          <Code2 className="w-5 h-5 text-brand-primary" />
          <span>ডেভেলপার নোট</span>
        </h4>
        <p>
          ‘খাবার আসবে না’ সম্পূর্ণ স্থানীয় ও স্বাধীনভাবে নির্মিত। আপনি যদি মজার কোনো রাইডার ডায়ালগ যোগ করতে চান অথবা নতুন কোনো খাঁটি বাঙালি রেসিপি যুক্ত করতে চান, গিটহাব পিআর বা ইমেইল স্বাগতম!
        </p>
      </Card>
    </div>
  );
};

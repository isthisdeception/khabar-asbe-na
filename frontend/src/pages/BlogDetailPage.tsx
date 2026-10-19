import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, Calendar } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

export const BlogDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  return (
    <article className="space-y-8 max-w-3xl mx-auto">
      <div>
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 text-sm font-semibold text-main-text/70 hover:text-brand-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>ব্লগে ফিরে যান</span>
        </Link>
      </div>

      <header className="space-y-4">
        <div className="flex items-center gap-2">
          <Badge variant="primary">খাদ্য সংস্কৃতি</Badge>
          {slug && <Badge variant="neutral" size="sm">{slug}</Badge>}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text leading-tight">
          “আর দুই মিনিট ভাই!” — বাংলাদেশি রাইডারদের বিখ্যাত ডায়ালগের পেছনের গল্প
        </h1>

        <div className="flex items-center gap-4 text-xs text-main-text/60 border-y border-border-muted py-3">
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            ১৭ অক্টোবর, ২০২৬
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            ৫ মিনিট পাঠ
          </span>
        </div>
      </header>

      <Card className="p-6 md:p-10 space-y-6 text-base text-main-text/85 leading-relaxed">
        <p className="text-lg font-medium text-main-text leading-relaxed">
          ঢাকায় বসবাসকারী প্রতিটি মানুষের জীবনে অন্তত একবার এমন ঘটনা ঘটেছে—পেটে ছুঁচো নাচছে, ঘড়ির কাঁটা পার হয়ে গেছে ৪৫ মিনিট, আর ফোনে রাইডার বলছেন: “ভাইয়া মোড়েই আছি, আর দুইটা মিনিট!”
        </p>

        <p>
          আসলে আমাদের শহরের পথঘাট এতটাই বিচিত্র এবং জটিল যে জিপিএস ম্যাপ প্রায়ই গলির গোলকধাঁধায় হারিয়ে যায়। তার ওপর রয়েছে অপ্রত্যাশিত যানজট, ঝুম বৃষ্টি, আর বাড়ি নম্বর খুঁজে বের করার দুঃসহ লড়াই।
        </p>

        <h2 className="text-xl font-bold text-main-text pt-2">
          খাবার না আসার মজার অভিজ্ঞতা
        </h2>
        <p>
          আমাদের এই ‘খাবার আসে না’ সিমুলেটরটি তৈরিই হয়েছে সেই বাস্তব জীবনের অভিজ্ঞতাকে একটু কৌতুকের রঙে ফুটিয়ে তুলতে। খাবারের প্রতীক্ষার যে রোমাঞ্চ এবং হতাশা—তাকে একটি নির্মল আনন্দের রূপ দেওয়া।
        </p>

        <div className="p-4 bg-page-bg rounded-xl border border-border-muted text-sm text-main-text/80 italic">
          “খাবার যদি নাও আসে, তবে ভোজনরসিকের পেট হয়তো খালি থাকে কিন্তু আড্ডার গল্প কখনো শেষ হয় না।”
        </div>
      </Card>
    </article>
  );
};

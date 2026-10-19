import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="space-y-3">
        <Badge variant="primary">গোপনীয়তা ও সুরক্ষা</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text">
          গোপনীয়তা নীতি (Privacy Policy)
        </h1>
        <p className="text-base text-main-text/75 leading-relaxed">
          আপনার তথ্যের সুরক্ষা আমাদের কাছে অত্যন্ত গুরুত্বপূর্ণ।
        </p>
      </div>

      <Card className="p-6 md:p-10 space-y-6 text-base text-main-text/85 leading-relaxed">
        <div className="space-y-3">
          <h2 className="text-xl font-bold text-main-text">১. আমরা কোন তথ্য সংগ্রহ করি?</h2>
          <p>
            সিমুলেটরটি ব্যবহারের সময় চেকআউট ফর্মে আপনার নাম, বাংলাদেশি মোবাইল নম্বর এবং জেলা ও এলাকা চাওয়া হতে পারে। আমরা কোনো অবস্থাতেই আপনার বাড়ির পূর্ণ ঠিকানা, সঠিক জিপিএস অবস্থান বা ক্রেডিট কার্ড/ব্যাংক অ্যাকাউন্টের মতো আর্থিক তথ্য সংগ্রহ করি না।
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-bold text-main-text">২. তথ্যের ব্যবহার</h2>
          <p>
            সংগৃহীত তথ্য কেবলমাত্র কাল্পনিক অর্ডার ট্র্যাকিং এবং অভ্যন্তরীণ কাল্পনিক সংখ্যা বিশ্লেষণের উদ্দেশ্যে সীমিত থাকে। আপনার ফোন নম্বরে কখনোই স্প্যাম বা মার্কেটিং কল/বার্তা পাঠানো হবে না।
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-bold text-main-text">৩. তথ্য প্রকাশ না করার নিশ্চয়তা</h2>
          <p>
            আপনার কোনো ব্যক্তিগত তথ্য পাবলিক এপিআই, ব্রাউজার কনসোল, ইউআরএল বা অন্য দর্শকদের প্রোফাইলে দেখানো হয় না। সাইটের পাবলিক পরিসংখ্যান শুধুমাত্র সামগ্রিক সংখ্যার সমষ্টি প্রদর্শন করে।
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-bold text-main-text">৪. তথ্য মুছে ফেলার অধিকার (Data Retention & Deletion)</h2>
          <p>
            অর্ডারের তথ্য একটি নির্দিষ্ট সময়কাল পর স্বয়ংক্রিয়ভাবে মুছে ফেলা হয়। আপনি যেকোনো সময় সাইটের ফুটারের যোগাযোগ মাধ্যমের সাহায্যে আপনার দেওয়া ফোন নম্বর সংশ্লিষ্ট তথ্য ডাটাবেজ থেকে মুছে ফেলার অনুরোধ পাঠাতে পারেন।
          </p>
        </div>
      </Card>
    </div>
  );
};

import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

export const TermsPage: React.FC = () => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="space-y-3">
        <Badge variant="secondary">শর্তাবলী</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-main-text">
          ব্যবহারের শর্তাবলী ও ডিসক্লেইমার
        </h1>
        <p className="text-base text-main-text/75 leading-relaxed">
          ‘খাবার আসে না’ ব্যবহারের পূর্বে নিচের বিষয়গুলো জেনে নেওয়া আবশ্যক।
        </p>
      </div>

      <Card className="p-6 md:p-10 space-y-6 text-base text-main-text/85 leading-relaxed">
        <div className="space-y-3">
          <h2 className="text-xl font-bold text-main-text">১. সিমুলেশন ও প্যারোডি ঘোষণা</h2>
          <p>
            এই ওয়েবসাইটটি শুধুই নির্মল বিনোদন ও কাল্পনিক অভিজ্ঞতার উদ্দেশ্যে তৈরি। এখানে কোনো রেস্তোরাঁর আসল ফ্র্যাঞ্চাইজি বা খাদ্য সরবরাহকারী প্রতিষ্ঠানের কার্যক্রম পরিচালিত হয় না।
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-bold text-main-text">২. আর্থিক লেনদেন নিষিদ্ধ</h2>
          <p>
            ব্যবহারকারীদের বিশেষভাবে সতর্ক করা হচ্ছে যে এই ওয়েবসাইটে কোনো প্রকার অর্থ পরিশোধ বা পেমেন্ট গেটওয়ে ট্রানজাকশন করা সম্ভব নয় এবং হওয়াও উচিত নয়। কেউ যদি সাইটের নামে টাকা দাবি করে তবে তা সম্পূর্ণ মিথ্যা ও প্রতারণামূলক।
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-bold text-main-text">৩. বুদ্ধিবৃত্তিক সম্পত্তি</h2>
          <p>
            সাইটের যাবতীয় কোড, কনসেপ্ট এবং বাংলা রম্য গল্পসমূহ সংশ্লিষ্ট ডেভেলপার ও ক্রিয়েটরদের স্বত্বাধিকারভুক্ত।
          </p>
        </div>
      </Card>
    </div>
  );
};

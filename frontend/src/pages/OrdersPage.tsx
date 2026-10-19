import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Bike, PackageOpen, MapPin } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { formatPrice, toBengaliNumber } from '../utils/formatters';

interface LocalOrderRecord {
  orderCode: string;
  createdAt: string;
  itemsCount: number;
  totalBdt: number;
  district: string;
}

export const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<LocalOrderRecord[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('khabar_order_history');
      if (stored) {
        setOrders(JSON.parse(stored));
      }
    } catch {
      setOrders([]);
    }
  }, []);

  const handleClearHistory = () => {
    localStorage.removeItem('khabar_order_history');
    setOrders([]);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Badge variant="secondary">স্থানীয় ইতিহাস</Badge>
          <h1 className="text-3xl font-extrabold text-main-text">আমার অর্ডারসমূহ</h1>
          <p className="text-sm text-main-text/70">
            এই ব্রাউজারে দেওয়া আপনার পূর্ববর্তী কাল্পনিক অর্ডারগুলো নিচে তালিকাভুক্ত করা হয়েছে।
          </p>
        </div>

        {orders.length > 0 && (
          <Button variant="outline" size="sm" onClick={handleClearHistory} className="text-xs text-red-600">
            ইতিহাস মুছে ফেলুন
          </Button>
        )}
      </div>

      {/* Orders List */}
      {orders.length === 0 ? (
        <EmptyState
          icon={<PackageOpen className="w-8 h-8" />}
          title="কোনো অর্ডার পাওয়া যায়নি"
          description="আপনি এই ব্রাউজারে এখনও কোনো কাল্পনিক খাবারের অর্ডার দেননি। মেনু ঘুরে দেখে পছন্দের খাবার বাছাই করুন!"
          actionLabel="খাবার মেনু দেখুন"
          onAction={() => (window.location.href = '/food')}
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const dateStr = new Date(order.createdAt).toLocaleDateString('bn-BD', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            });

            return (
              <Card key={order.orderCode} hoverable className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-brand-primary text-base">
                      {order.orderCode}
                    </span>
                    <Badge variant="neutral" size="sm">
                      {toBengaliNumber(order.itemsCount)}টি আইটেম
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-main-text/70">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-main-text/50" />
                      {dateStr}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-main-text/50" />
                      জেলা: {order.district}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-border-muted">
                  <div className="text-right">
                    <span className="text-[11px] text-main-text/60 block">কাল্পনিক বিল</span>
                    <span className="text-lg font-bold text-brand-primary">
                      {formatPrice(order.totalBdt)}
                    </span>
                  </div>
                  <Link to={`/track/${order.orderCode}`}>
                    <Button variant="outline" size="sm" className="gap-1.5">
                      <Bike className="w-4 h-4 text-brand-primary" />
                      <span>ট্র্যাক করুন</span>
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

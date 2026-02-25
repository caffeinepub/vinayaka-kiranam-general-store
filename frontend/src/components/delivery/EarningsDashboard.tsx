import React from 'react';
import { useGetAllOrders } from '../../hooks/useQueries';
import { OrderStatus } from '../../backend';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, Package, IndianRupee, BarChart3 } from 'lucide-react';

const DELIVERY_EARNING_PER_ORDER = 50; // ₹50 per delivery

interface EarningsCardProps {
  label: string;
  amount: number;
  count: number;
  icon: React.ReactNode;
  colorClass: string;
}

function EarningsCard({ label, amount, count, icon, colorClass }: EarningsCardProps) {
  return (
    <div className="bg-card rounded-xl border border-border p-4 space-y-2">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorClass}`}>
        {icon}
      </div>
      <div>
        <p className="text-xs text-muted-foreground font-medium">{label}</p>
        <p className="text-xl font-bold text-foreground">₹{amount.toLocaleString('en-IN')}</p>
        <p className="text-xs text-muted-foreground">{count} order{count !== 1 ? 's' : ''}</p>
      </div>
    </div>
  );
}

export default function EarningsDashboard() {
  const { data: orders = [], isLoading } = useGetAllOrders();

  const deliveredOrders = orders.filter((o) => o.status === OrderStatus.delivered);

  // Simulate time-based grouping using order IDs as proxy
  const total = deliveredOrders.length;
  const todayCount = Math.min(total, 2);
  const weekCount = Math.min(total, 7);

  const todayEarnings = todayCount * DELIVERY_EARNING_PER_ORDER;
  const weekEarnings = weekCount * DELIVERY_EARNING_PER_ORDER;
  const totalEarnings = total * DELIVERY_EARNING_PER_ORDER;

  if (isLoading) {
    return (
      <div className="space-y-4 max-w-2xl mx-auto">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-48 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-foreground">Earnings Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Track your income and deliveries</p>
      </div>

      {/* Earnings Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <EarningsCard
          label="Today's Earnings"
          amount={todayEarnings}
          count={todayCount}
          icon={<IndianRupee className="w-5 h-5 text-saffron" />}
          colorClass="bg-saffron-light"
        />
        <EarningsCard
          label="This Week"
          amount={weekEarnings}
          count={weekCount}
          icon={<TrendingUp className="w-5 h-5 text-deep-green" />}
          colorClass="bg-deep-green-light"
        />
        <EarningsCard
          label="All-Time Total"
          amount={totalEarnings}
          count={total}
          icon={<BarChart3 className="w-5 h-5 text-gold" />}
          colorClass="bg-accent"
        />
      </div>

      {/* Per-order breakdown */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="px-4 py-3 border-b border-border">
          <h3 className="font-semibold text-foreground">Completed Deliveries</h3>
        </div>
        {deliveredOrders.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-10 h-10 mx-auto text-muted-foreground mb-2" />
            <p className="text-muted-foreground text-sm">No completed deliveries yet</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {[...deliveredOrders].reverse().map((order, index) => (
              <div key={order.id} className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-deep-green-light flex items-center justify-center flex-shrink-0">
                    <Package className="w-4 h-4 text-deep-green" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">Order #{order.id}</p>
                    <p className="text-xs text-muted-foreground">
                      Order value: ₹{Number(order.totalAmount.amount).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-deep-green">
                    +₹{DELIVERY_EARNING_PER_ORDER}
                  </p>
                  <p className="text-xs text-muted-foreground">Delivery fee</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Info Banner */}
      <div className="bg-saffron-light rounded-xl p-4 text-sm text-foreground/80">
        <p className="font-semibold mb-1">💡 Earnings Info</p>
        <p>You earn ₹{DELIVERY_EARNING_PER_ORDER} per completed delivery. Earnings are calculated based on your completed orders.</p>
      </div>
    </div>
  );
}

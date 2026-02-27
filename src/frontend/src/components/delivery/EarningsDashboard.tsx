import { DollarSign, TrendingUp, Package, IndianRupee } from 'lucide-react';
import BackButton from '../common/BackButton';
import { useGetOrdersForDeliveryPartner, useGetEarningsForDeliveryPartner } from '../../hooks/useQueries';
import { OrderStatus } from '../../backend';

interface EarningsDashboardProps {
  partnerId?: string;
  onBack?: () => void;
}

const PER_DELIVERY_RATE = 50;

export default function EarningsDashboard({ partnerId, onBack }: EarningsDashboardProps) {
  const { data: orders, isLoading: ordersLoading } = useGetOrdersForDeliveryPartner(partnerId);
  const { data: totalEarningsRaw, isLoading: earningsLoading } = useGetEarningsForDeliveryPartner(partnerId);

  const isLoading = ordersLoading || earningsLoading;

  const completedOrders = (orders || []).filter((o) => o.status === OrderStatus.delivered);
  const deliveryEarnings = completedOrders.length * PER_DELIVERY_RATE;

  return (
    <div className="min-h-screen bg-cream">
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="mb-4">
          <BackButton onClick={onBack} />
        </div>

        <h1 className="text-2xl font-bold text-deep-green font-poppins mb-6 flex items-center gap-2">
          <IndianRupee className="w-6 h-6 text-saffron" />
          Earnings
        </h1>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl shadow-card p-5 border border-deep-green/10 animate-pulse">
                <div className="h-4 bg-deep-green/10 rounded w-1/2 mb-3" />
                <div className="h-8 bg-deep-green/10 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {/* Total Deliveries */}
            <div className="bg-white rounded-xl shadow-card p-5 border border-deep-green/10">
              <div className="flex items-center gap-2 mb-2">
                <Package className="w-4 h-4 text-saffron" />
                <span className="text-xs text-deep-green/60">Total Deliveries</span>
              </div>
              <p className="text-2xl font-bold text-deep-green font-poppins">{completedOrders.length}</p>
            </div>

            {/* Delivery Earnings */}
            <div className="bg-white rounded-xl shadow-card p-5 border border-deep-green/10">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-deep-green" />
                <span className="text-xs text-deep-green/60">Delivery Earnings</span>
              </div>
              <p className="text-2xl font-bold text-deep-green font-poppins">₹{deliveryEarnings}</p>
              <p className="text-xs text-deep-green/40 mt-1">₹{PER_DELIVERY_RATE}/delivery</p>
            </div>

            {/* Total Earnings (from backend) */}
            <div className="bg-white rounded-xl shadow-card p-5 border border-deep-green/10">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="w-4 h-4 text-gold" />
                <span className="text-xs text-deep-green/60">All-Time Earnings</span>
              </div>
              <p className="text-2xl font-bold text-deep-green font-poppins">
                ₹{totalEarningsRaw !== undefined ? Number(totalEarningsRaw).toString() : deliveryEarnings}
              </p>
            </div>
          </div>
        )}

        {/* Completed Deliveries List */}
        <div className="bg-white rounded-xl shadow-card p-5 border border-deep-green/10">
          <h2 className="font-semibold text-deep-green font-poppins mb-4 flex items-center gap-2">
            <Package className="w-4 h-4 text-saffron" />
            Completed Deliveries
            {completedOrders.length > 0 && (
              <span className="ml-auto text-xs bg-saffron/10 text-saffron px-2 py-0.5 rounded-full font-medium">
                {completedOrders.length} total
              </span>
            )}
          </h2>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-deep-green/5 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : completedOrders.length === 0 ? (
            <div className="text-center py-6">
              <Package className="w-10 h-10 text-deep-green/20 mx-auto mb-2" />
              <p className="text-sm text-deep-green/60">No completed deliveries yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {completedOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between py-2 border-b border-deep-green/10 last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium text-deep-green">Order #{order.id}</p>
                    <p className="text-xs text-deep-green/60">₹{order.totalAmount.amount.toString()} order value</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-saffron">+₹{PER_DELIVERY_RATE}</p>
                    <p className="text-xs text-deep-green/60">Delivery fee</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

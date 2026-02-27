import { Truck, Star, IndianRupee, Package } from 'lucide-react';
import BackButton from '../common/BackButton';
import { useGetOrdersForDeliveryPartner, useGetEarningsForDeliveryPartner } from '../../hooks/useQueries';
import { OrderStatus } from '../../backend';

interface DeliveryPartnerHomeProps {
  onNavigate: (page: string) => void;
  partnerName?: string;
  partnerId?: string;
  onBack?: () => void;
}

const PER_DELIVERY_RATE = 50;

export default function DeliveryPartnerHome({ onNavigate, partnerName, partnerId, onBack }: DeliveryPartnerHomeProps) {
  const { data: orders, isLoading: ordersLoading } = useGetOrdersForDeliveryPartner(partnerId);
  const { data: totalEarningsRaw, isLoading: earningsLoading } = useGetEarningsForDeliveryPartner(partnerId);

  const activeOrders = (orders || []).filter((o) => o.status !== OrderStatus.delivered);
  const completedOrders = (orders || []).filter((o) => o.status === OrderStatus.delivered);
  const todayEarnings = completedOrders.length * PER_DELIVERY_RATE;

  const isLoading = ordersLoading || earningsLoading;

  return (
    <div className="min-h-screen bg-cream">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="mb-4">
          <BackButton onClick={onBack} />
        </div>

        {/* Hero Section */}
        <div className="relative rounded-2xl overflow-hidden mb-8 shadow-card">
          <img
            src="/assets/generated/delivery-partner.dim_400x400.png"
            alt="Delivery Partner"
            className="w-full h-48 md:h-56 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-deep-green/80 to-transparent flex items-center px-8">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-cream font-poppins mb-1">
                Welcome{partnerName ? `, ${partnerName}` : ''}!
              </h1>
              <p className="text-cream/80 text-sm">Ready to deliver today?</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-card p-4 text-center border border-deep-green/10">
            <div className="w-10 h-10 bg-saffron/10 rounded-full flex items-center justify-center mx-auto mb-2">
              <Package className="w-5 h-5 text-saffron" />
            </div>
            {isLoading ? (
              <div className="h-7 bg-deep-green/10 rounded w-8 mx-auto mb-1 animate-pulse" />
            ) : (
              <p className="text-xl font-bold text-deep-green font-poppins">{activeOrders.length}</p>
            )}
            <p className="text-xs text-deep-green/60">Active Orders</p>
          </div>

          <div className="bg-white rounded-xl shadow-card p-4 text-center border border-deep-green/10">
            <div className="w-10 h-10 bg-deep-green/10 rounded-full flex items-center justify-center mx-auto mb-2">
              <IndianRupee className="w-5 h-5 text-deep-green" />
            </div>
            {isLoading ? (
              <div className="h-7 bg-deep-green/10 rounded w-12 mx-auto mb-1 animate-pulse" />
            ) : (
              <p className="text-xl font-bold text-deep-green font-poppins">₹{todayEarnings}</p>
            )}
            <p className="text-xs text-deep-green/60">Earnings</p>
          </div>

          <div className="bg-white rounded-xl shadow-card p-4 text-center border border-deep-green/10">
            <div className="w-10 h-10 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-2">
              <Star className="w-5 h-5 text-gold" />
            </div>
            <p className="text-xl font-bold text-deep-green font-poppins">5.0</p>
            <p className="text-xs text-deep-green/60">Rating</p>
          </div>
        </div>

        {/* Navigation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => onNavigate('dashboard')}
            className="bg-white rounded-xl shadow-card p-5 border border-deep-green/10 hover:border-saffron/30 hover:shadow-md transition-all text-left flex items-center gap-4"
          >
            <div className="w-12 h-12 bg-saffron/10 rounded-full flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6 text-saffron" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-deep-green font-poppins">Active Deliveries</h3>
              <p className="text-xs text-deep-green/60 mt-0.5">View and manage your current orders</p>
            </div>
            {!isLoading && activeOrders.length > 0 && (
              <span className="bg-saffron text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {activeOrders.length}
              </span>
            )}
          </button>

          <button
            onClick={() => onNavigate('earnings')}
            className="bg-white rounded-xl shadow-card p-5 border border-deep-green/10 hover:border-saffron/30 hover:shadow-md transition-all text-left flex items-center gap-4"
          >
            <div className="w-12 h-12 bg-deep-green/10 rounded-full flex items-center justify-center shrink-0">
              <IndianRupee className="w-6 h-6 text-deep-green" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-deep-green font-poppins">Earnings</h3>
              <p className="text-xs text-deep-green/60 mt-0.5">Track your earnings and history</p>
            </div>
            {!isLoading && (
              <span className="text-sm font-bold text-saffron">
                ₹{totalEarningsRaw !== undefined ? Number(totalEarningsRaw) : todayEarnings}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

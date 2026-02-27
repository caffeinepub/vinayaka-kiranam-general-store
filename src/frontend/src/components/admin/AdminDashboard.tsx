import { ShoppingBag, Package, Users, TrendingUp, ArrowRight, Clock } from 'lucide-react';
import BackButton from '../common/BackButton';
import { useGetAllOrders, useGetAllProductsForManagement, useGetDeliveryPartners } from '../../hooks/useQueries';
import { OrderStatus } from '../../backend';

interface AdminDashboardProps {
  onNavigate: (page: string) => void;
  onBack?: () => void;
}

export default function AdminDashboard({ onNavigate, onBack }: AdminDashboardProps) {
  const { data: orders, isLoading: ordersLoading } = useGetAllOrders();
  const { data: products, isLoading: productsLoading } = useGetAllProductsForManagement();
  const { data: partners, isLoading: partnersLoading } = useGetDeliveryPartners();

  const activeOrders = (orders || []).filter(
    (o) => o.status !== OrderStatus.delivered
  );

  const totalRevenue = (orders || [])
    .filter((o) => o.status === OrderStatus.delivered)
    .reduce((sum, o) => sum + Number(o.totalAmount.amount), 0);

  const isLoading = ordersLoading || productsLoading || partnersLoading;

  return (
    <div className="min-h-screen bg-cream">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="mb-4">
          <BackButton onClick={onBack} />
        </div>

        <h1 className="text-2xl font-bold text-deep-green font-poppins mb-6">Store Dashboard</h1>

        {/* Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-card p-4 border border-deep-green/10">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-saffron/10 rounded-full flex items-center justify-center">
                <Clock className="w-4 h-4 text-saffron" />
              </div>
              <span className="text-xs text-deep-green/60">Active Orders</span>
            </div>
            <p className="text-2xl font-bold text-deep-green font-poppins">
              {isLoading ? '—' : activeOrders.length}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-card p-4 border border-deep-green/10">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-deep-green/10 rounded-full flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-deep-green" />
              </div>
              <span className="text-xs text-deep-green/60">Revenue</span>
            </div>
            <p className="text-2xl font-bold text-deep-green font-poppins">
              {isLoading ? '—' : `₹${totalRevenue}`}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-card p-4 border border-deep-green/10">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-gold/10 rounded-full flex items-center justify-center">
                <Package className="w-4 h-4 text-gold" />
              </div>
              <span className="text-xs text-deep-green/60">Products</span>
            </div>
            <p className="text-2xl font-bold text-deep-green font-poppins">
              {isLoading ? '—' : (products || []).length}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-card p-4 border border-deep-green/10">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-saffron/10 rounded-full flex items-center justify-center">
                <Users className="w-4 h-4 text-saffron" />
              </div>
              <span className="text-xs text-deep-green/60">Delivery Partners</span>
            </div>
            <p className="text-2xl font-bold text-deep-green font-poppins">
              {isLoading ? '—' : (partners || []).length}
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <button
            onClick={() => onNavigate('orders')}
            className="bg-white rounded-xl shadow-card p-5 border border-deep-green/10 hover:border-saffron/30 hover:shadow-md transition-all text-left flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-saffron/10 rounded-full flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-saffron" />
              </div>
              <div>
                <h3 className="font-semibold text-deep-green font-poppins text-sm">Manage Orders</h3>
                <p className="text-xs text-deep-green/60">View and update orders</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-deep-green/30" />
          </button>

          <button
            onClick={() => onNavigate('products')}
            className="bg-white rounded-xl shadow-card p-5 border border-deep-green/10 hover:border-saffron/30 hover:shadow-md transition-all text-left flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-deep-green/10 rounded-full flex items-center justify-center">
                <Package className="w-5 h-5 text-deep-green" />
              </div>
              <div>
                <h3 className="font-semibold text-deep-green font-poppins text-sm">Manage Products</h3>
                <p className="text-xs text-deep-green/60">Add, edit, and remove products</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-deep-green/30" />
          </button>

          <button
            onClick={() => onNavigate('analytics')}
            className="bg-white rounded-xl shadow-card p-5 border border-deep-green/10 hover:border-saffron/30 hover:shadow-md transition-all text-left flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gold/10 rounded-full flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-gold" />
              </div>
              <div>
                <h3 className="font-semibold text-deep-green font-poppins text-sm">Analytics</h3>
                <p className="text-xs text-deep-green/60">View store performance</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-deep-green/30" />
          </button>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-xl shadow-card p-5 border border-deep-green/10">
          <h2 className="font-semibold text-deep-green font-poppins mb-4">Recent Orders</h2>
          {ordersLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-10 bg-deep-green/10 rounded animate-pulse" />
              ))}
            </div>
          ) : (orders || []).length === 0 ? (
            <p className="text-sm text-deep-green/60 text-center py-4">No orders yet</p>
          ) : (
            <div className="space-y-2">
              {(orders || []).slice(0, 5).map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between py-2 border-b border-deep-green/10 last:border-0"
                >
                  <span className="text-sm font-medium text-deep-green">Order #{order.id}</span>
                  <span className="text-sm text-deep-green/60">₹{order.totalAmount.amount.toString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { Package, ChevronRight, Clock, CheckCircle, Truck } from 'lucide-react';
import BackButton from '../common/BackButton';
import { useGetMyOrders } from '../../hooks/useQueries';
import { OrderStatus } from '../../backend';

interface OrderHistoryProps {
  onViewOrder: (orderId: string) => void;
}

function getStatusIcon(status: OrderStatus) {
  switch (status) {
    case OrderStatus.delivered:
      return <CheckCircle className="w-4 h-4 text-green-500" />;
    case OrderStatus.outForDelivery:
    case OrderStatus.pickedUp:
      return <Truck className="w-4 h-4 text-saffron" />;
    default:
      return <Clock className="w-4 h-4 text-deep-green/40" />;
  }
}

function getStatusLabel(status: OrderStatus) {
  switch (status) {
    case OrderStatus.pending: return 'Pending';
    case OrderStatus.accepted: return 'Accepted';
    case OrderStatus.pickedUp: return 'Picked Up';
    case OrderStatus.outForDelivery: return 'Out for Delivery';
    case OrderStatus.delivered: return 'Delivered';
    default: return 'Unknown';
  }
}

function getStatusColor(status: OrderStatus) {
  switch (status) {
    case OrderStatus.delivered: return 'bg-green-100 text-green-700';
    case OrderStatus.outForDelivery: return 'bg-saffron/10 text-saffron';
    case OrderStatus.pickedUp: return 'bg-blue-100 text-blue-700';
    case OrderStatus.accepted: return 'bg-deep-green/10 text-deep-green';
    default: return 'bg-gray-100 text-gray-600';
  }
}

export default function OrderHistory({ onViewOrder }: OrderHistoryProps) {
  const { data: orders, isLoading, error } = useGetMyOrders();

  return (
    <div className="min-h-screen bg-cream">
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="mb-4">
          <BackButton />
        </div>

        <h1 className="text-2xl font-bold text-deep-green font-poppins mb-6 flex items-center gap-2">
          <Package className="w-6 h-6 text-saffron" />
          My Orders
        </h1>

        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl shadow-card p-4 border border-deep-green/10 animate-pulse">
                <div className="h-4 bg-deep-green/10 rounded w-1/3 mb-2" />
                <div className="h-3 bg-deep-green/10 rounded w-1/4" />
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600 text-sm">
            Failed to load orders. Please try again.
          </div>
        )}

        {!isLoading && !error && (!orders || orders.length === 0) && (
          <div className="bg-white rounded-2xl shadow-card p-12 text-center border border-deep-green/10">
            <Package className="w-16 h-16 text-deep-green/20 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-deep-green font-poppins mb-2">No orders yet</h2>
            <p className="text-deep-green/60">Your order history will appear here</p>
          </div>
        )}

        {!isLoading && orders && orders.length > 0 && (
          <div className="space-y-3">
            {orders.map((order) => (
              <button
                key={order.id}
                onClick={() => onViewOrder(order.id)}
                className="w-full bg-white rounded-xl shadow-card p-4 border border-deep-green/10 hover:border-saffron/30 hover:shadow-md transition-all text-left flex items-center gap-4"
              >
                <div className="w-10 h-10 bg-saffron/10 rounded-full flex items-center justify-center shrink-0">
                  {getStatusIcon(order.status)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-deep-green font-poppins text-sm">
                      Order #{order.id}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(order.status)}`}>
                      {getStatusLabel(order.status)}
                    </span>
                  </div>
                  <p className="text-sm text-deep-green/60">
                    ₹{order.totalAmount.amount.toString()}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-deep-green/30 shrink-0" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

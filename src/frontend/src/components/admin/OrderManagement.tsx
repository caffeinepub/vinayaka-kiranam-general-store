import { useState } from 'react';
import { ShoppingBag, Loader2, ChevronRight } from 'lucide-react';
import BackButton from '../common/BackButton';
import { useGetAllOrders, useUpdateOrderStatus } from '../../hooks/useQueries';
import { OrderStatus } from '../../backend';

const statusFlow: Record<string, OrderStatus> = {
  [OrderStatus.pending]: OrderStatus.accepted,
  [OrderStatus.accepted]: OrderStatus.pickedUp,
  [OrderStatus.pickedUp]: OrderStatus.outForDelivery,
  [OrderStatus.outForDelivery]: OrderStatus.delivered,
};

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

interface OrderManagementProps {
  onBack?: () => void;
}

export default function OrderManagement({ onBack }: OrderManagementProps) {
  const [activeTab, setActiveTab] = useState<'active' | 'completed'>('active');
  const { data: orders, isLoading } = useGetAllOrders();
  const updateStatus = useUpdateOrderStatus();

  const activeOrders = (orders || []).filter((o) => o.status !== OrderStatus.delivered);
  const completedOrders = (orders || []).filter((o) => o.status === OrderStatus.delivered);

  const displayOrders = activeTab === 'active' ? activeOrders : completedOrders;

  return (
    <div className="min-h-screen bg-cream">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="mb-4">
          <BackButton onClick={onBack} />
        </div>

        <h1 className="text-2xl font-bold text-deep-green font-poppins mb-6 flex items-center gap-2">
          <ShoppingBag className="w-6 h-6 text-saffron" />
          Order Management
        </h1>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('active')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              activeTab === 'active'
                ? 'bg-saffron text-white'
                : 'bg-white text-deep-green border border-deep-green/20 hover:bg-deep-green/5'
            }`}
          >
            Active ({activeOrders.length})
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              activeTab === 'completed'
                ? 'bg-saffron text-white'
                : 'bg-white text-deep-green border border-deep-green/20 hover:bg-deep-green/5'
            }`}
          >
            Completed ({completedOrders.length})
          </button>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl shadow-card p-4 border border-deep-green/10 animate-pulse">
                <div className="h-4 bg-deep-green/10 rounded w-1/3 mb-2" />
                <div className="h-3 bg-deep-green/10 rounded w-1/4" />
              </div>
            ))}
          </div>
        ) : displayOrders.length === 0 ? (
          <div className="bg-white rounded-xl shadow-card p-10 text-center border border-deep-green/10">
            <ShoppingBag className="w-12 h-12 text-deep-green/20 mx-auto mb-3" />
            <p className="text-deep-green/60">No {activeTab} orders</p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayOrders.map((order) => {
              const nextStatus = statusFlow[order.status];
              return (
                <div
                  key={order.id}
                  className="bg-white rounded-xl shadow-card p-4 border border-deep-green/10"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-deep-green font-poppins text-sm">
                        Order #{order.id}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(order.status)}`}>
                        {getStatusLabel(order.status)}
                      </span>
                    </div>
                    <span className="text-sm font-bold text-saffron">
                      ₹{order.totalAmount.amount.toString()}
                    </span>
                  </div>
                  <p className="text-xs text-deep-green/60 mb-3">
                    Customer: {order.customerId.toString().slice(0, 20)}...
                  </p>
                  {nextStatus && (
                    <button
                      onClick={() =>
                        updateStatus.mutate({ orderId: order.id, status: nextStatus })
                      }
                      disabled={updateStatus.isPending}
                      className="flex items-center gap-1.5 text-xs bg-deep-green hover:bg-deep-green/90 text-cream px-3 py-1.5 rounded-lg transition-colors disabled:opacity-60"
                    >
                      {updateStatus.isPending ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <ChevronRight className="w-3 h-3" />
                      )}
                      Mark as {getStatusLabel(nextStatus)}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

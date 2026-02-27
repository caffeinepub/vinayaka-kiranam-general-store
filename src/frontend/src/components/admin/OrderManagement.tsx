import { useState } from 'react';
import { ShoppingBag, Loader2, ChevronRight, CheckSquare, Square, Package } from 'lucide-react';
import BackButton from '../common/BackButton';
import { useGetAllOrders, useUpdateOrderStatus } from '../../hooks/useQueries';
import { OrderStatus } from '../../backend';
import { getOrderDetails, OrderItem } from '../../utils/orderStorage';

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

interface PackingChecklistProps {
  orderId: string;
  items: OrderItem[];
  onAllPacked: () => void;
  isPending: boolean;
}

function PackingChecklist({ orderId, items, onAllPacked, isPending }: PackingChecklistProps) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const toggle = (productId: string) => {
    setChecked((prev) => ({ ...prev, [productId]: !prev[productId] }));
  };

  const allPacked = items.length > 0 && items.every((item) => checked[item.productId]);

  return (
    <div className="mt-3 border-t border-deep-green/10 pt-3">
      <p className="text-xs font-semibold text-deep-green mb-2 flex items-center gap-1">
        <Package className="w-3 h-3 text-saffron" />
        Pack items before marking as Picked Up:
      </p>
      <div className="space-y-1.5 mb-3">
        {items.map((item) => (
          <button
            type="button"
            key={item.productId}
            onClick={() => toggle(item.productId)}
            className="flex items-center gap-2 w-full text-left group"
          >
            {checked[item.productId] ? (
              <CheckSquare className="w-4 h-4 text-deep-green shrink-0" />
            ) : (
              <Square className="w-4 h-4 text-deep-green/40 shrink-0" />
            )}
            <span className={`text-sm ${checked[item.productId] ? 'line-through text-deep-green/40' : 'text-deep-green'}`}>
              {item.name} <span className="font-semibold">× {item.quantity}</span>
            </span>
            <span className="ml-auto text-xs text-deep-green/50">₹{item.price * item.quantity}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={onAllPacked}
        disabled={!allPacked || isPending}
        className="flex items-center gap-1.5 text-xs bg-deep-green hover:bg-deep-green/90 text-cream px-3 py-1.5 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {isPending ? (
          <Loader2 className="w-3 h-3 animate-spin" />
        ) : (
          <ChevronRight className="w-3 h-3" />
        )}
        {allPacked ? 'Mark as Picked Up' : `Tick all items to continue (${Object.values(checked).filter(Boolean).length}/${items.length})`}
      </button>
    </div>
  );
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

  const handleAdvance = (orderId: string, nextStatus: OrderStatus) => {
    updateStatus.mutate({ orderId, status: nextStatus });
  };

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
            type="button"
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
            type="button"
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
              const details = getOrderDetails(order.id);
              const isUpdating = updateStatus.isPending && updateStatus.variables?.orderId === order.id;

              // For accepted orders, show packing checklist instead of direct advance button
              const showChecklist = order.status === OrderStatus.accepted && details && details.items.length > 0;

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

                  {/* Customer info from localStorage */}
                  {details ? (
                    <div className="text-xs text-deep-green/60 mb-2 space-y-0.5">
                      <p>Customer: <span className="font-medium text-deep-green">{details.customerName}</span></p>
                      <p>Phone: <span className="font-medium text-deep-green">{details.phone}</span></p>
                      <p>Address: <span className="font-medium text-deep-green">{details.address}</span></p>
                    </div>
                  ) : (
                    <p className="text-xs text-deep-green/60 mb-2">
                      Customer: {order.customerId.toString().slice(0, 20)}...
                    </p>
                  )}

                  {/* Items list for pending orders (read-only) */}
                  {order.status === OrderStatus.pending && details && details.items.length > 0 && (
                    <div className="mb-3 border-t border-deep-green/10 pt-2">
                      <p className="text-xs font-semibold text-deep-green mb-1">Items ordered:</p>
                      <div className="space-y-0.5">
                        {details.items.map((item) => (
                          <div key={item.productId} className="flex justify-between text-xs text-deep-green/70">
                            <span>{item.name} × {item.quantity}</span>
                            <span>₹{item.price * item.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Packing checklist for accepted orders */}
                  {showChecklist && (
                    <PackingChecklist
                      orderId={order.id}
                      items={details.items}
                      onAllPacked={() => handleAdvance(order.id, OrderStatus.pickedUp)}
                      isPending={isUpdating}
                    />
                  )}

                  {/* Normal advance button for non-accepted statuses (excluding pending→accepted which has its own button below) */}
                  {nextStatus && !showChecklist && order.status !== OrderStatus.accepted && (
                    <button
                      type="button"
                      onClick={() => handleAdvance(order.id, nextStatus)}
                      disabled={isUpdating || updateStatus.isPending}
                      className="flex items-center gap-1.5 text-xs bg-deep-green hover:bg-deep-green/90 text-cream px-3 py-1.5 rounded-lg transition-colors disabled:opacity-60"
                    >
                      {isUpdating ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <ChevronRight className="w-3 h-3" />
                      )}
                      Mark as {getStatusLabel(nextStatus)}
                    </button>
                  )}

                  {/* Accept button for pending orders */}
                  {order.status === OrderStatus.pending && nextStatus && (
                    <button
                      type="button"
                      onClick={() => handleAdvance(order.id, nextStatus)}
                      disabled={isUpdating || updateStatus.isPending}
                      className="flex items-center gap-1.5 text-xs bg-saffron hover:bg-saffron/90 text-white px-3 py-1.5 rounded-lg transition-colors disabled:opacity-60"
                    >
                      {isUpdating ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <ChevronRight className="w-3 h-3" />
                      )}
                      Accept Order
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

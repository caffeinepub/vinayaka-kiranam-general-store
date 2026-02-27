import { Truck, Package, CheckCircle, Clock, Loader2, MapPin, Phone, ExternalLink } from 'lucide-react';
import BackButton from '../common/BackButton';
import { useGetOrdersForDeliveryPartner, useUpdateDeliveryStatus } from '../../hooks/useQueries';
import { OrderStatus } from '../../backend';
import { getOrderDetails } from '../../utils/orderStorage';

interface DeliveryPartnerDashboardProps {
  onBack?: () => void;
}

const STATUS_FLOW: OrderStatus[] = [
  OrderStatus.pending,
  OrderStatus.accepted,
  OrderStatus.pickedUp,
  OrderStatus.outForDelivery,
  OrderStatus.delivered,
];

function getNextStatus(current: OrderStatus): OrderStatus | null {
  const idx = STATUS_FLOW.indexOf(current);
  if (idx === -1 || idx === STATUS_FLOW.length - 1) return null;
  return STATUS_FLOW[idx + 1];
}

function getNextStatusLabel(current: OrderStatus): string {
  const next = getNextStatus(current);
  if (!next) return '';
  switch (next) {
    case OrderStatus.accepted: return 'Accept';
    case OrderStatus.pickedUp: return 'Mark Picked Up';
    case OrderStatus.outForDelivery: return 'Out for Delivery';
    case OrderStatus.delivered: return 'Mark Delivered';
    default: return 'Advance';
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
    case OrderStatus.outForDelivery: return 'bg-saffron/10 text-saffron';
    case OrderStatus.pickedUp: return 'bg-blue-100 text-blue-700';
    case OrderStatus.accepted: return 'bg-deep-green/10 text-deep-green';
    case OrderStatus.delivered: return 'bg-green-100 text-green-700';
    default: return 'bg-gray-100 text-gray-600';
  }
}

function openInGoogleMaps(address: string) {
  const encodedAddress = encodeURIComponent(address);
  window.open(`https://www.google.com/maps/search/?api=1&query=${encodedAddress}`, '_blank', 'noopener,noreferrer');
}

export default function DeliveryPartnerDashboard({ onBack }: DeliveryPartnerDashboardProps) {
  const { data: orders, isLoading } = useGetOrdersForDeliveryPartner();
  const updateStatus = useUpdateDeliveryStatus();

  const activeOrders = (orders || []).filter((o) => o.status !== OrderStatus.delivered);
  const completedOrders = (orders || []).filter((o) => o.status === OrderStatus.delivered);

  const handleAdvanceStatus = async (orderId: string, currentStatus: OrderStatus) => {
    const next = getNextStatus(currentStatus);
    if (!next) return;
    await updateStatus.mutateAsync({ orderId, newStatus: next });
  };

  return (
    <div className="min-h-screen bg-cream">
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="mb-4">
          <BackButton onClick={onBack} />
        </div>

        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-deep-green font-poppins flex items-center gap-2">
            <Truck className="w-6 h-6 text-saffron" />
            Active Deliveries
          </h1>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-card p-4 border border-deep-green/10">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-saffron" />
              <span className="text-xs text-deep-green/60">Active Orders</span>
            </div>
            <p className="text-2xl font-bold text-deep-green font-poppins">{activeOrders.length}</p>
          </div>
          <div className="bg-white rounded-xl shadow-card p-4 border border-deep-green/10">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-xs text-deep-green/60">Completed</span>
            </div>
            <p className="text-2xl font-bold text-deep-green font-poppins">{completedOrders.length}</p>
          </div>
        </div>

        {/* Active Orders */}
        <div className="mb-6">
          <h2 className="font-semibold text-deep-green font-poppins mb-3 flex items-center gap-2">
            <Package className="w-4 h-4 text-saffron" />
            Active Orders
          </h2>

          {isLoading && (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="bg-white rounded-xl shadow-card p-4 border border-deep-green/10 animate-pulse">
                  <div className="h-4 bg-deep-green/10 rounded w-1/3 mb-2" />
                  <div className="h-3 bg-deep-green/10 rounded w-1/4" />
                </div>
              ))}
            </div>
          )}

          {!isLoading && activeOrders.length === 0 && (
            <div className="bg-white rounded-xl shadow-card p-6 text-center border border-deep-green/10">
              <Package className="w-10 h-10 text-deep-green/20 mx-auto mb-2" />
              <p className="text-sm text-deep-green/60">No active orders right now</p>
              <p className="text-xs text-deep-green/40 mt-1">New orders will appear here automatically</p>
            </div>
          )}

          {!isLoading && activeOrders.length > 0 && (
            <div className="space-y-3">
              {activeOrders.map((order) => {
                const nextStatus = getNextStatus(order.status);
                const isUpdating =
                  updateStatus.isPending && updateStatus.variables?.orderId === order.id;
                const details = getOrderDetails(order.id);

                // Show navigation info when picked up or out for delivery
                const showNavigation = (
                  order.status === OrderStatus.pickedUp ||
                  order.status === OrderStatus.outForDelivery ||
                  order.status === OrderStatus.accepted
                );

                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-xl shadow-card p-4 border border-deep-green/10"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-deep-green text-sm">Order #{order.id}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(order.status)}`}>
                        {getStatusLabel(order.status)}
                      </span>
                    </div>

                    <p className="text-sm text-deep-green/60 mb-2">
                      Amount: ₹{order.totalAmount.amount.toString()}
                    </p>

                    {/* Customer details from localStorage */}
                    {details && (
                      <div className="mb-3 bg-deep-green/5 rounded-lg p-3 space-y-1.5">
                        <div className="flex items-center gap-2 text-sm text-deep-green">
                          <span className="font-medium">{details.customerName}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-deep-green/70">
                          <Phone className="w-3.5 h-3.5 shrink-0 text-saffron" />
                          <span>{details.phone}</span>
                        </div>
                        <div className="flex items-start gap-2 text-sm text-deep-green/70">
                          <MapPin className="w-3.5 h-3.5 shrink-0 text-saffron mt-0.5" />
                          <span>{details.address}</span>
                        </div>

                        {/* Open in Google Maps button */}
                        {showNavigation && details.address && (
                          <button
                            type="button"
                            onClick={() => openInGoogleMaps(details.address)}
                            className="mt-1 flex items-center gap-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-lg transition-colors w-full justify-center"
                          >
                            <ExternalLink className="w-3 h-3" />
                            Open in Google Maps
                          </button>
                        )}
                      </div>
                    )}

                    {/* Items ordered */}
                    {details && details.items.length > 0 && (
                      <div className="mb-3 border-t border-deep-green/10 pt-2">
                        <p className="text-xs font-semibold text-deep-green mb-1">Items:</p>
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

                    {nextStatus && (
                      <button
                        type="button"
                        onClick={() => handleAdvanceStatus(order.id, order.status)}
                        disabled={isUpdating || updateStatus.isPending}
                        className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-saffron text-white rounded-lg text-sm font-medium hover:bg-saffron/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isUpdating ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Updating...
                          </>
                        ) : (
                          getNextStatusLabel(order.status)
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Completed Orders */}
        {completedOrders.length > 0 && (
          <div>
            <h2 className="font-semibold text-deep-green font-poppins mb-3 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              Completed Orders
            </h2>
            <div className="space-y-3">
              {completedOrders.map((order) => {
                const details = getOrderDetails(order.id);
                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-xl shadow-card p-4 border border-deep-green/10 opacity-75"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-deep-green text-sm">Order #{order.id}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-green-100 text-green-700">
                        Delivered
                      </span>
                    </div>
                    {details && (
                      <p className="text-xs text-deep-green/60 mt-0.5">{details.customerName} · {details.phone}</p>
                    )}
                    <p className="text-sm text-deep-green/60 mt-1">
                      Amount: ₹{order.totalAmount.amount.toString()} · Earned: ₹50
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

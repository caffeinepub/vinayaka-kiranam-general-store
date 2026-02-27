import { MapPin, Clock, CheckCircle, Package, Truck } from 'lucide-react';
import BackButton from '../common/BackButton';
import { useGetOrder } from '../../hooks/useQueries';
import { OrderStatus } from '../../backend';

interface OrderTrackingProps {
  orderId: string;
  onBack?: () => void;
}

const statusSteps = [
  { status: OrderStatus.pending, label: 'Order Placed', icon: Package },
  { status: OrderStatus.accepted, label: 'Accepted', icon: CheckCircle },
  { status: OrderStatus.pickedUp, label: 'Picked Up', icon: Package },
  { status: OrderStatus.outForDelivery, label: 'Out for Delivery', icon: Truck },
  { status: OrderStatus.delivered, label: 'Delivered', icon: CheckCircle },
];

const statusOrder = [
  OrderStatus.pending,
  OrderStatus.accepted,
  OrderStatus.pickedUp,
  OrderStatus.outForDelivery,
  OrderStatus.delivered,
];

export default function OrderTracking({ orderId, onBack }: OrderTrackingProps) {
  const { data: order, isLoading } = useGetOrder(orderId);

  const currentStatusIndex = order
    ? statusOrder.indexOf(order.status)
    : -1;

  return (
    <div className="min-h-screen bg-cream">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="mb-4">
          <BackButton />
        </div>

        <h1 className="text-2xl font-bold text-deep-green font-poppins mb-6 flex items-center gap-2">
          <MapPin className="w-6 h-6 text-saffron" />
          Order Tracking
        </h1>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl shadow-card p-4 border border-deep-green/10 animate-pulse">
                <div className="h-4 bg-deep-green/10 rounded w-1/3 mb-2" />
                <div className="h-3 bg-deep-green/10 rounded w-1/4" />
              </div>
            ))}
          </div>
        ) : !order ? (
          <div className="bg-white rounded-xl shadow-card p-8 text-center border border-deep-green/10">
            <Package className="w-12 h-12 text-deep-green/20 mx-auto mb-3" />
            <p className="text-deep-green/60">Order not found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Order Info */}
            <div className="bg-white rounded-xl shadow-card p-5 border border-deep-green/10">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-deep-green font-poppins">Order #{order.id}</span>
                <span className="text-sm font-bold text-saffron">₹{order.totalAmount.amount.toString()}</span>
              </div>
              <p className="text-xs text-deep-green/60">
                Delivery Partner ID: {order.deliveryPartnerId}
              </p>
            </div>

            {/* Status Timeline */}
            <div className="bg-white rounded-xl shadow-card p-5 border border-deep-green/10">
              <h2 className="font-semibold text-deep-green font-poppins mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4 text-saffron" />
                Order Status
              </h2>
              <div className="space-y-3">
                {statusSteps.map((step, index) => {
                  const Icon = step.icon;
                  const isCompleted = index <= currentStatusIndex;
                  const isCurrent = index === currentStatusIndex;
                  return (
                    <div key={step.status} className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                        isCompleted
                          ? 'bg-deep-green text-cream'
                          : 'bg-deep-green/10 text-deep-green/30'
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <p className={`text-sm font-medium ${
                          isCurrent ? 'text-saffron' : isCompleted ? 'text-deep-green' : 'text-deep-green/40'
                        }`}>
                          {step.label}
                        </p>
                      </div>
                      {isCurrent && (
                        <span className="text-xs bg-saffron/10 text-saffron px-2 py-0.5 rounded-full font-medium">
                          Current
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

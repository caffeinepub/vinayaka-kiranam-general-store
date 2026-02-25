import React from 'react';
import { useGetOrder } from '../../hooks/useQueries';
import { OrderStatus } from '../../backend';
import OrderStatusTimeline from './OrderStatusTimeline';
import SimulatedMap from './SimulatedMap';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Package } from 'lucide-react';
import ReviewPrompt from '../reviews/ReviewPrompt';

interface OrderTrackingProps {
  orderId: string;
  onNavigate: (page: string) => void;
}

export default function OrderTracking({ orderId, onNavigate }: OrderTrackingProps) {
  const { data: order, isLoading } = useGetOrder(orderId);
  const [showReview, setShowReview] = React.useState(false);

  if (isLoading) {
    return (
      <div className="space-y-4 max-w-lg mx-auto">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 rounded-xl" />
        <Skeleton className="h-48 rounded-xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-16">
        <Package className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
        <p className="text-muted-foreground">Order not found</p>
        <Button onClick={() => onNavigate('orders')} variant="outline" className="mt-4">
          View My Orders
        </Button>
      </div>
    );
  }

  const formatPrice = (amount: bigint) => `₹${Number(amount).toLocaleString('en-IN')}`;

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <button
          onClick={() => onNavigate('orders')}
          className="p-2 rounded-lg hover:bg-accent transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-foreground">Track Order</h1>
          <p className="text-sm text-muted-foreground">Order #{order.id}</p>
        </div>
      </div>

      {/* Order Info */}
      <div className="bg-card rounded-xl border border-border p-4">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-muted-foreground">Total Amount</p>
            <p className="text-lg font-bold text-saffron">{formatPrice(order.totalAmount.amount)}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Payment</p>
            <p className="text-sm font-medium">Cash on Delivery</p>
          </div>
        </div>
      </div>

      {/* Map */}
      <SimulatedMap status={order.status} />

      {/* Timeline */}
      <div className="bg-card rounded-xl border border-border p-4">
        <h3 className="font-semibold text-foreground mb-4">Order Status</h3>
        <OrderStatusTimeline currentStatus={order.status} />
      </div>

      {/* Review Prompt for Delivered Orders */}
      {order.status === OrderStatus.delivered && (
        <div className="bg-saffron-light rounded-xl p-4 text-center">
          <p className="text-sm font-semibold text-foreground mb-2">How was your experience?</p>
          <Button
            onClick={() => setShowReview(true)}
            className="bg-saffron hover:bg-saffron-dark text-white"
            size="sm"
          >
            Rate & Review
          </Button>
        </div>
      )}

      <ReviewPrompt
        open={showReview}
        orderId={order.id}
        onClose={() => setShowReview(false)}
      />
    </div>
  );
}

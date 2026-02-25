import React from 'react';
import { useGetMyOrders } from '../../hooks/useQueries';
import { OrderStatus } from '../../backend';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Package, ChevronRight } from 'lucide-react';

interface OrderHistoryProps {
  onNavigate: (page: string, params?: Record<string, string>) => void;
}

const STATUS_LABELS: Record<OrderStatus, { label: string; color: string }> = {
  [OrderStatus.pending]: { label: 'Pending', color: 'bg-gold/20 text-gold' },
  [OrderStatus.accepted]: { label: 'Confirmed', color: 'bg-deep-green-light text-deep-green' },
  [OrderStatus.pickedUp]: { label: 'Preparing', color: 'bg-saffron-light text-saffron' },
  [OrderStatus.outForDelivery]: { label: 'Out for Delivery', color: 'bg-saffron-light text-saffron' },
  [OrderStatus.delivered]: { label: 'Delivered', color: 'bg-deep-green-light text-deep-green' },
};

export default function OrderHistory({ onNavigate }: OrderHistoryProps) {
  const { data: orders = [], isLoading } = useGetMyOrders();

  const formatPrice = (amount: bigint) => `₹${Number(amount).toLocaleString('en-IN')}`;

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 rounded-full bg-saffron-light flex items-center justify-center mx-auto mb-4">
          <Package className="w-8 h-8 text-saffron" />
        </div>
        <h2 className="text-lg font-bold text-foreground mb-2">No orders yet</h2>
        <p className="text-muted-foreground mb-4">Start shopping to see your orders here</p>
        <Button
          onClick={() => onNavigate('home')}
          className="bg-saffron hover:bg-saffron-dark text-white"
        >
          Browse Products
        </Button>
      </div>
    );
  }

  const sortedOrders = [...orders].reverse();

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <h1 className="text-xl font-bold text-foreground">My Orders</h1>
      <div className="space-y-3">
        {sortedOrders.map((order) => {
          const statusInfo = STATUS_LABELS[order.status] || { label: 'Unknown', color: 'bg-muted text-muted-foreground' };
          return (
            <div
              key={order.id}
              className="bg-card rounded-xl border border-border p-4 card-hover"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-saffron-light flex items-center justify-center flex-shrink-0">
                    <Package className="w-5 h-5 text-saffron" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm">Order #{order.id}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Total: {formatPrice(order.totalAmount.amount)}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${statusInfo.color}`}>
                    {statusInfo.label}
                  </span>
                  <button
                    onClick={() => onNavigate('track-order', { orderId: order.id })}
                    className="flex items-center gap-1 text-xs text-saffron hover:underline font-medium"
                  >
                    Track
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

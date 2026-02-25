import React, { useState } from 'react';
import { useGetAllOrders, useUpdateOrderStatus, useGetDeliveryPartners } from '../../hooks/useQueries';
import { OrderStatus } from '../../backend';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ShoppingBag, Loader2, CheckCircle2 } from 'lucide-react';

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; next?: OrderStatus; nextLabel?: string }> = {
  [OrderStatus.pending]: {
    label: 'Pending',
    color: 'bg-accent text-gold',
    next: OrderStatus.accepted,
    nextLabel: 'Confirm Order',
  },
  [OrderStatus.accepted]: {
    label: 'Confirmed',
    color: 'bg-deep-green-light text-deep-green',
    next: OrderStatus.pickedUp,
    nextLabel: 'Mark Preparing',
  },
  [OrderStatus.pickedUp]: {
    label: 'Preparing',
    color: 'bg-saffron-light text-saffron',
    next: OrderStatus.outForDelivery,
    nextLabel: 'Out for Delivery',
  },
  [OrderStatus.outForDelivery]: {
    label: 'Out for Delivery',
    color: 'bg-saffron-light text-saffron',
    next: OrderStatus.delivered,
    nextLabel: 'Mark Delivered',
  },
  [OrderStatus.delivered]: {
    label: 'Delivered',
    color: 'bg-deep-green-light text-deep-green',
  },
};

export default function OrderManagement() {
  const { data: orders = [], isLoading } = useGetAllOrders();
  const { data: partners = [] } = useGetDeliveryPartners();
  const updateStatus = useUpdateOrderStatus();
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedPartners, setSelectedPartners] = useState<Record<string, string>>({});

  const activeOrders = orders.filter((o) => o.status !== OrderStatus.delivered);
  const completedOrders = orders.filter((o) => o.status === OrderStatus.delivered);

  const handleStatusUpdate = async (orderId: string, nextStatus: OrderStatus) => {
    setUpdatingId(orderId);
    try {
      await updateStatus.mutateAsync({ orderId, status: nextStatus });
    } finally {
      setUpdatingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
    );
  }

  const renderOrderCard = (order: (typeof orders)[0]) => {
    const config = STATUS_CONFIG[order.status];
    const isUpdating = updatingId === order.id;

    return (
      <div key={order.id} className="bg-card rounded-xl border border-border p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-semibold text-foreground">Order #{order.id}</p>
            <p className="text-sm text-saffron font-bold mt-0.5">
              ₹{Number(order.totalAmount.amount).toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Customer: {order.customerId.toString().slice(0, 12)}...
            </p>
          </div>
          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${config.color}`}>
            {config.label}
          </span>
        </div>

        {/* Assign Delivery Partner */}
        {order.status !== OrderStatus.delivered && partners.length > 0 && (
          <div>
            <p className="text-xs text-muted-foreground mb-1">Assign Delivery Partner</p>
            <Select
              value={selectedPartners[order.id] || order.deliveryPartnerId || ''}
              onValueChange={(val) =>
                setSelectedPartners((prev) => ({ ...prev, [order.id]: val }))
              }
            >
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="Select partner..." />
              </SelectTrigger>
              <SelectContent>
                {partners.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name} {p.available ? '🟢' : '🔴'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Status Update Button */}
        {config.next && (
          <Button
            size="sm"
            onClick={() => handleStatusUpdate(order.id, config.next!)}
            disabled={isUpdating}
            className="w-full bg-saffron hover:bg-saffron-dark text-white"
          >
            {isUpdating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              config.nextLabel
            )}
          </Button>
        )}

        {order.status === OrderStatus.delivered && (
          <div className="flex items-center gap-2 text-deep-green text-xs font-medium">
            <CheckCircle2 className="w-4 h-4" />
            Order completed
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-foreground">Order Management</h1>
        <p className="text-sm text-muted-foreground">{orders.length} total orders</p>
      </div>

      <Tabs defaultValue="active">
        <TabsList className="w-full">
          <TabsTrigger value="active" className="flex-1">
            Active ({activeOrders.length})
          </TabsTrigger>
          <TabsTrigger value="completed" className="flex-1">
            Completed ({completedOrders.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-3 mt-4">
          {activeOrders.length === 0 ? (
            <div className="text-center py-12 bg-card rounded-xl border border-border">
              <ShoppingBag className="w-10 h-10 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground text-sm">No active orders</p>
            </div>
          ) : (
            activeOrders.map(renderOrderCard)
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-3 mt-4">
          {completedOrders.length === 0 ? (
            <div className="text-center py-12 bg-card rounded-xl border border-border">
              <CheckCircle2 className="w-10 h-10 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground text-sm">No completed orders yet</p>
            </div>
          ) : (
            completedOrders.map(renderOrderCard)
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

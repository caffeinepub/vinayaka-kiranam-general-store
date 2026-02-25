import React, { useState } from 'react';
import { useGetAllOrders, useUpdateOrderStatus } from '../../hooks/useQueries';
import { OrderStatus } from '../../backend';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import SimulatedMap from '../orders/SimulatedMap';
import { Package, Loader2, Truck } from 'lucide-react';

export default function DeliveryPartnerDashboard() {
  const [isOnline, setIsOnline] = useState(true);
  const { data: allOrders = [], isLoading } = useGetAllOrders();
  const updateStatus = useUpdateOrderStatus();

  // Show orders that are active (not pending, not delivered)
  const activeOrders = allOrders.filter(
    (o) =>
      o.status === OrderStatus.accepted ||
      o.status === OrderStatus.pickedUp ||
      o.status === OrderStatus.outForDelivery
  );

  const pendingOrders = allOrders.filter((o) => o.status === OrderStatus.pending);

  const getNextStatus = (current: OrderStatus): OrderStatus | null => {
    switch (current) {
      case OrderStatus.pending: return OrderStatus.accepted;
      case OrderStatus.accepted: return OrderStatus.pickedUp;
      case OrderStatus.pickedUp: return OrderStatus.outForDelivery;
      case OrderStatus.outForDelivery: return OrderStatus.delivered;
      default: return null;
    }
  };

  const getNextLabel = (current: OrderStatus): string => {
    switch (current) {
      case OrderStatus.pending: return 'Accept Order';
      case OrderStatus.accepted: return 'Mark Picked Up';
      case OrderStatus.pickedUp: return 'Out for Delivery';
      case OrderStatus.outForDelivery: return 'Mark Delivered';
      default: return '';
    }
  };

  const handleStatusUpdate = async (orderId: string, currentStatus: OrderStatus) => {
    const nextStatus = getNextStatus(currentStatus);
    if (!nextStatus) return;
    await updateStatus.mutateAsync({ orderId, status: nextStatus });
  };

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      {/* Availability Toggle */}
      <div className="bg-card rounded-xl border border-border p-4 flex items-center justify-between">
        <div>
          <p className="font-semibold text-foreground">Availability Status</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isOnline ? 'You are online and accepting orders' : 'You are offline'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="availability" className={`text-sm font-medium ${isOnline ? 'text-deep-green' : 'text-muted-foreground'}`}>
            {isOnline ? 'Online' : 'Offline'}
          </Label>
          <Switch
            id="availability"
            checked={isOnline}
            onCheckedChange={setIsOnline}
            className="data-[state=checked]:bg-deep-green"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          {/* Pending Orders to Accept */}
          {isOnline && pendingOrders.length > 0 && (
            <div>
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-saffron animate-pulse" />
                New Orders ({pendingOrders.length})
              </h3>
              <div className="space-y-3">
                {pendingOrders.map((order) => (
                  <div key={order.id} className="bg-card rounded-xl border border-saffron/30 p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-foreground text-sm">Order #{order.id}</p>
                        <p className="text-xs text-muted-foreground">
                          Amount: ₹{Number(order.totalAmount.amount).toLocaleString('en-IN')}
                        </p>
                      </div>
                      <Badge className="bg-saffron-light text-saffron text-xs">New</Badge>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => handleStatusUpdate(order.id, order.status)}
                      disabled={updateStatus.isPending}
                      className="w-full bg-saffron hover:bg-saffron-dark text-white"
                    >
                      {updateStatus.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        'Accept Order'
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Active Orders */}
          {activeOrders.length > 0 ? (
            <div>
              <h3 className="font-semibold text-foreground mb-3">Active Deliveries</h3>
              <div className="space-y-4">
                {activeOrders.map((order) => (
                  <div key={order.id} className="bg-card rounded-xl border border-border p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-foreground text-sm">Order #{order.id}</p>
                        <p className="text-xs text-muted-foreground">
                          ₹{Number(order.totalAmount.amount).toLocaleString('en-IN')} • COD
                        </p>
                      </div>
                      <Badge className="bg-deep-green-light text-deep-green text-xs capitalize">
                        {order.status.replace(/([A-Z])/g, ' $1').trim()}
                      </Badge>
                    </div>
                    <SimulatedMap status={order.status} />
                    {getNextStatus(order.status) && (
                      <Button
                        onClick={() => handleStatusUpdate(order.id, order.status)}
                        disabled={updateStatus.isPending}
                        className="w-full bg-deep-green hover:bg-deep-green-dark text-white"
                        size="sm"
                      >
                        {updateStatus.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          getNextLabel(order.status)
                        )}
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12 bg-card rounded-xl border border-border">
              <Truck className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
              <p className="font-medium text-foreground">No active deliveries</p>
              <p className="text-sm text-muted-foreground mt-1">
                {isOnline ? 'Waiting for new orders...' : 'Go online to receive orders'}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

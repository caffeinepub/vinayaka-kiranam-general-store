import React from 'react';
import { OrderStatus } from '../../backend';
import { MapPin, Store, Truck } from 'lucide-react';

interface SimulatedMapProps {
  status: OrderStatus;
  deliveryAddress?: string;
}

export default function SimulatedMap({ status, deliveryAddress }: SimulatedMapProps) {
  const progress =
    status === OrderStatus.pending ? 0
    : status === OrderStatus.accepted ? 10
    : status === OrderStatus.pickedUp ? 30
    : status === OrderStatus.outForDelivery ? 65
    : status === OrderStatus.delivered ? 100
    : 0;

  return (
    <div className="bg-deep-green-light rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-deep-green">Delivery Route</h4>
        <span className="text-xs text-muted-foreground">{progress}% complete</span>
      </div>

      {/* Simulated Map */}
      <div className="relative bg-card rounded-lg h-28 overflow-hidden border border-border">
        {/* Road */}
        <div className="absolute inset-0 flex items-center px-6">
          <div className="w-full h-2 bg-muted rounded-full relative">
            <div
              className="h-full bg-saffron rounded-full transition-all duration-1000"
              style={{ width: `${progress}%` }}
            />
            {/* Truck icon */}
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all duration-1000"
              style={{ left: `${Math.max(5, progress)}%` }}
            >
              <div className="w-7 h-7 rounded-full bg-saffron flex items-center justify-center shadow-saffron">
                <Truck className="w-3.5 h-3.5 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Store */}
        <div className="absolute left-4 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1">
          <div className="w-8 h-8 rounded-lg bg-deep-green flex items-center justify-center">
            <Store className="w-4 h-4 text-white" />
          </div>
          <span className="text-xs text-deep-green font-medium">Store</span>
        </div>

        {/* Destination */}
        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1">
          <div className="w-8 h-8 rounded-lg bg-saffron flex items-center justify-center">
            <MapPin className="w-4 h-4 text-white" />
          </div>
          <span className="text-xs text-saffron font-medium">You</span>
        </div>
      </div>

      {deliveryAddress && (
        <div className="flex items-start gap-2 text-xs text-muted-foreground">
          <MapPin className="w-3 h-3 mt-0.5 text-saffron flex-shrink-0" />
          <span>{deliveryAddress}</span>
        </div>
      )}

      {status === OrderStatus.outForDelivery && (
        <div className="bg-saffron-light rounded-lg p-2 text-xs text-saffron font-medium text-center">
          🚚 Your order is on the way! Estimated arrival: 15-20 minutes
        </div>
      )}
      {status === OrderStatus.delivered && (
        <div className="bg-deep-green-light rounded-lg p-2 text-xs text-deep-green font-medium text-center">
          ✅ Order delivered successfully!
        </div>
      )}
    </div>
  );
}

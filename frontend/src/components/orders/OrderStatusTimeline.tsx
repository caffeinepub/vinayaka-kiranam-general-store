import React from 'react';
import { OrderStatus } from '../../backend';
import { CheckCircle2, Circle, Clock } from 'lucide-react';

const STAGES = [
  { status: OrderStatus.pending, label: 'Order Placed', icon: '📋', desc: 'Your order has been received' },
  { status: OrderStatus.accepted, label: 'Confirmed', icon: '✅', desc: 'Store confirmed your order' },
  { status: OrderStatus.pickedUp, label: 'Preparing', icon: '👨‍🍳', desc: 'Your order is being prepared' },
  { status: OrderStatus.outForDelivery, label: 'Out for Delivery', icon: '🚚', desc: 'On the way to you' },
  { status: OrderStatus.delivered, label: 'Delivered', icon: '🎉', desc: 'Order delivered successfully' },
];

const STATUS_ORDER = [
  OrderStatus.pending,
  OrderStatus.accepted,
  OrderStatus.pickedUp,
  OrderStatus.outForDelivery,
  OrderStatus.delivered,
];

interface OrderStatusTimelineProps {
  currentStatus: OrderStatus;
}

export default function OrderStatusTimeline({ currentStatus }: OrderStatusTimelineProps) {
  const currentIndex = STATUS_ORDER.indexOf(currentStatus);

  return (
    <div className="space-y-0">
      {STAGES.map((stage, index) => {
        const isCompleted = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isPending = index > currentIndex;

        return (
          <div key={stage.status} className="flex gap-3">
            {/* Line + Icon */}
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0 transition-all ${
                  isCompleted
                    ? 'bg-deep-green text-white'
                    : isCurrent
                    ? 'bg-saffron text-white shadow-saffron'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : isCurrent ? (
                  <span>{stage.icon}</span>
                ) : (
                  <Circle className="w-4 h-4" />
                )}
              </div>
              {index < STAGES.length - 1 && (
                <div
                  className={`w-0.5 h-8 mt-1 ${
                    isCompleted ? 'bg-deep-green' : 'bg-border'
                  }`}
                />
              )}
            </div>

            {/* Content */}
            <div className="pb-6 flex-1">
              <p
                className={`text-sm font-semibold ${
                  isCurrent ? 'text-saffron' : isCompleted ? 'text-foreground' : 'text-muted-foreground'
                }`}
              >
                {stage.label}
              </p>
              <p className="text-xs text-muted-foreground">{stage.desc}</p>
              {isCurrent && (
                <div className="flex items-center gap-1 mt-1">
                  <Clock className="w-3 h-3 text-saffron" />
                  <span className="text-xs text-saffron font-medium">In Progress</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

import React, { useState } from 'react';
import { Bell } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useGetMyOrders } from '../../hooks/useQueries';
import { OrderStatus } from '../../backend';

interface Notification {
  id: string;
  message: string;
  time: string;
  read: boolean;
  type: 'order' | 'promo' | 'info';
}

function getStatusLabel(status: OrderStatus): string {
  switch (status) {
    case OrderStatus.pending: return 'Order placed successfully!';
    case OrderStatus.accepted: return 'Your order has been confirmed';
    case OrderStatus.pickedUp: return 'Order picked up by delivery partner';
    case OrderStatus.outForDelivery: return 'Your order is out for delivery';
    case OrderStatus.delivered: return 'Order delivered successfully!';
    default: return 'Order status updated';
  }
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const { data: orders = [] } = useGetMyOrders();

  const notifications: Notification[] = [
    ...orders.slice(0, 5).map((order) => ({
      id: `order-${order.id}`,
      message: `Order #${order.id}: ${getStatusLabel(order.status)}`,
      time: 'Recently',
      read: readIds.has(`order-${order.id}`),
      type: 'order' as const,
    })),
    {
      id: 'promo-1',
      message: '🎉 Get 10% off on orders above ₹500! Use code KIRANAM10',
      time: 'Today',
      read: readIds.has('promo-1'),
      type: 'promo' as const,
    },
  ];

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleOpen = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      setReadIds(new Set(notifications.map((n) => n.id)));
    }
  };

  return (
    <Popover open={open} onOpenChange={handleOpen}>
      <PopoverTrigger asChild>
        <button className="relative p-2 rounded-lg hover:bg-accent transition-colors">
          <Bell className="w-5 h-5 text-foreground" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-saffron text-white text-xs rounded-full flex items-center justify-center font-bold">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <h3 className="font-semibold text-sm">Notifications</h3>
          {unreadCount > 0 && (
            <Badge variant="secondary" className="text-xs">
              {unreadCount} new
            </Badge>
          )}
        </div>
        <ScrollArea className="h-72">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
              <Bell className="w-8 h-8 mb-2 opacity-40" />
              <p className="text-sm">No notifications yet</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`px-4 py-3 ${!notif.read ? 'bg-saffron-light/30' : ''}`}
                >
                  <div className="flex items-start gap-2">
                    <span className="text-base mt-0.5">
                      {notif.type === 'order' ? '📦' : notif.type === 'promo' ? '🎁' : 'ℹ️'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground leading-snug">{notif.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">{notif.time}</p>
                    </div>
                    {!notif.read && (
                      <div className="w-2 h-2 rounded-full bg-saffron mt-1.5 flex-shrink-0" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}

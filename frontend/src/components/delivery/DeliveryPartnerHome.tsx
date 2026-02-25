import React from 'react';
import { useGetCallerUserProfile } from '../../hooks/useQueries';
import { useGetMyOrders } from '../../hooks/useQueries';
import { OrderStatus } from '../../backend';
import { Button } from '@/components/ui/button';
import { Truck, BarChart3, Package, ToggleLeft } from 'lucide-react';

interface DeliveryPartnerHomeProps {
  onNavigate: (page: string) => void;
}

export default function DeliveryPartnerHome({ onNavigate }: DeliveryPartnerHomeProps) {
  const { data: profile } = useGetCallerUserProfile();
  const { data: orders = [] } = useGetMyOrders();

  const completedOrders = orders.filter((o) => o.status === OrderStatus.delivered).length;
  const activeOrders = orders.filter(
    (o) => o.status !== OrderStatus.delivered && o.status !== OrderStatus.pending
  ).length;

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="relative rounded-2xl overflow-hidden">
        <img
          src="/assets/generated/delivery-partner.dim_400x400.png"
          alt="Delivery Partner"
          className="w-full h-48 object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 to-transparent flex items-end p-5">
          <div className="text-white">
            <p className="text-sm opacity-90">Welcome back,</p>
            <h2 className="text-xl font-bold">{profile?.name || 'Delivery Partner'}</h2>
            <p className="text-xs opacity-80 mt-0.5">Ready to deliver? 🚚</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-card rounded-xl border border-border p-4 text-center">
          <p className="text-2xl font-bold text-saffron">{completedOrders}</p>
          <p className="text-xs text-muted-foreground mt-1">Completed Orders</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4 text-center">
          <p className="text-2xl font-bold text-deep-green">{activeOrders}</p>
          <p className="text-xs text-muted-foreground mt-1">Active Orders</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="space-y-3">
        <h3 className="font-semibold text-foreground">Quick Actions</h3>
        <div className="grid grid-cols-1 gap-3">
          {[
            {
              id: 'delivery-dashboard',
              icon: Package,
              label: 'Active Orders',
              desc: 'View and manage current deliveries',
              color: 'bg-saffron-light text-saffron',
            },
            {
              id: 'delivery-earnings',
              icon: BarChart3,
              label: 'Earnings Dashboard',
              desc: 'Track your income and completed orders',
              color: 'bg-deep-green-light text-deep-green',
            },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={() => onNavigate(action.id)}
                className="flex items-center gap-4 bg-card rounded-xl border border-border p-4 text-left card-hover"
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${action.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-foreground text-sm">{action.label}</p>
                  <p className="text-xs text-muted-foreground">{action.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { useGetAllOrders, useGetProducts } from '../../hooks/useQueries';
import { OrderStatus } from '../../backend';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import {
  ShoppingBag,
  Package,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  LayoutDashboard,
} from 'lucide-react';

interface AdminDashboardProps {
  onNavigate: (page: string) => void;
}

export default function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const { data: orders = [], isLoading: ordersLoading } = useGetAllOrders();
  const { data: products = [], isLoading: productsLoading } = useGetProducts();

  const isLoading = ordersLoading || productsLoading;

  // Calculate metrics
  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === OrderStatus.pending).length;
  const activeOrders = orders.filter(
    (o) =>
      o.status === OrderStatus.accepted ||
      o.status === OrderStatus.pickedUp ||
      o.status === OrderStatus.outForDelivery
  ).length;
  const deliveredOrders = orders.filter((o) => o.status === OrderStatus.delivered).length;

  const totalRevenue = orders
    .filter((o) => o.status === OrderStatus.delivered)
    .reduce((sum, o) => sum + Number(o.totalAmount.amount), 0);

  const availableProducts = products.filter((p) => p.available).length;

  const recentOrders = [...orders].reverse().slice(0, 5);

  const STATUS_LABELS: Record<string, { label: string; color: string }> = {
    pending: { label: 'Pending', color: 'text-gold' },
    accepted: { label: 'Confirmed', color: 'text-deep-green' },
    pickedUp: { label: 'Preparing', color: 'text-saffron' },
    outForDelivery: { label: 'Out for Delivery', color: 'text-saffron' },
    delivered: { label: 'Delivered', color: 'text-deep-green' },
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
            <LayoutDashboard className="w-5 h-5 text-saffron" />
            Admin Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">Vinayaka Kiranam & General Store</p>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            label: 'Total Orders',
            value: totalOrders,
            icon: ShoppingBag,
            color: 'bg-saffron-light text-saffron',
            suffix: '',
          },
          {
            label: 'Pending',
            value: pendingOrders,
            icon: Clock,
            color: 'bg-accent text-gold',
            suffix: '',
          },
          {
            label: 'Delivered',
            value: deliveredOrders,
            icon: CheckCircle2,
            color: 'bg-deep-green-light text-deep-green',
            suffix: '',
          },
          {
            label: 'Revenue',
            value: totalRevenue,
            icon: TrendingUp,
            color: 'bg-saffron-light text-saffron',
            suffix: '₹',
            isPrice: true,
          },
        ].map((metric) => {
          const Icon = metric.icon;
          return (
            <div key={metric.label} className="bg-card rounded-xl border border-border p-4">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-2 ${metric.color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <p className="text-xs text-muted-foreground">{metric.label}</p>
              <p className="text-xl font-bold text-foreground">
                {metric.isPrice
                  ? `₹${metric.value.toLocaleString('en-IN')}`
                  : metric.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { id: 'admin-products', label: 'Manage Products', icon: Package, desc: `${availableProducts} available` },
          { id: 'admin-orders', label: 'Manage Orders', icon: ShoppingBag, desc: `${activeOrders} active` },
          { id: 'admin-settings', label: 'App Settings', icon: AlertCircle, desc: 'Store branding' },
        ].map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.id}
              onClick={() => onNavigate(action.id)}
              className="flex items-center gap-3 bg-card rounded-xl border border-border p-4 text-left card-hover"
            >
              <div className="w-10 h-10 rounded-lg bg-saffron-light flex items-center justify-center flex-shrink-0">
                <Icon className="w-5 h-5 text-saffron" />
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm">{action.label}</p>
                <p className="text-xs text-muted-foreground">{action.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Recent Orders */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <h3 className="font-semibold text-foreground">Recent Orders</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate('admin-orders')}
            className="text-saffron text-xs"
          >
            View All
          </Button>
        </div>
        {recentOrders.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            <ShoppingBag className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No orders yet</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {recentOrders.map((order) => {
              const statusInfo = STATUS_LABELS[order.status] || { label: order.status, color: 'text-muted-foreground' };
              return (
                <div key={order.id} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Order #{order.id}</p>
                    <p className="text-xs text-muted-foreground">
                      ₹{Number(order.totalAmount.amount).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <span className={`text-xs font-semibold ${statusInfo.color}`}>
                    {statusInfo.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

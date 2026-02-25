import React from 'react';
import { useGetAllOrders, useGetAllProductsForManagement, useGetDeliveryPartners } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ShoppingCart,
  Package,
  Truck,
  IndianRupee,
  Clock,
  CheckCircle2,
  LayoutDashboard,
  ClipboardList,
  Settings,
  Users,
  Boxes,
  TrendingUp,
} from 'lucide-react';
import { OrderStatus } from '../../backend';

type AdminSection = 'dashboard' | 'products' | 'orders' | 'settings' | 'manage-admins';

interface AdminDashboardProps {
  onNavigate: (section: AdminSection) => void;
}

export default function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const { data: orders, isLoading: ordersLoading } = useGetAllOrders();
  const { data: products, isLoading: productsLoading } = useGetAllProductsForManagement();
  const { data: deliveryPartners, isLoading: partnersLoading } = useGetDeliveryPartners();

  const totalOrders = orders?.length ?? 0;
  const pendingOrders = orders?.filter((o) => o.status === OrderStatus.pending).length ?? 0;
  const deliveredOrders = orders?.filter((o) => o.status === OrderStatus.delivered).length ?? 0;
  const totalRevenue = orders
    ?.filter((o) => o.status === OrderStatus.delivered)
    .reduce((sum, o) => sum + Number(o.totalAmount.amount), 0) ?? 0;

  const totalProducts = products?.length ?? 0;
  const availableProducts = products?.filter((p) => p.available).length ?? 0;
  const totalStock = products?.reduce((sum, p) => sum + Number(p.stockQuantity), 0) ?? 0;
  const availablePartners = deliveryPartners?.filter((p) => p.available).length ?? 0;

  const recentOrders = orders?.slice(-5).reverse() ?? [];

  const getStatusBadge = (status: OrderStatus) => {
    const map: Record<OrderStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
      [OrderStatus.pending]: { label: 'Pending', variant: 'secondary' },
      [OrderStatus.accepted]: { label: 'Accepted', variant: 'default' },
      [OrderStatus.pickedUp]: { label: 'Picked Up', variant: 'default' },
      [OrderStatus.outForDelivery]: { label: 'Out for Delivery', variant: 'default' },
      [OrderStatus.delivered]: { label: 'Delivered', variant: 'outline' },
    };
    const { label, variant } = map[status] ?? { label: String(status), variant: 'secondary' };
    return <Badge variant={variant}>{label}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-primary/10">
          <LayoutDashboard className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Overview of your store's performance.</p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Orders',
            value: ordersLoading ? null : totalOrders,
            icon: ShoppingCart,
            color: 'text-primary',
            bg: 'bg-primary/10',
          },
          {
            label: 'Pending Orders',
            value: ordersLoading ? null : pendingOrders,
            icon: Clock,
            color: 'text-warning',
            bg: 'bg-warning/10',
          },
          {
            label: 'Delivered',
            value: ordersLoading ? null : deliveredOrders,
            icon: CheckCircle2,
            color: 'text-success',
            bg: 'bg-success/10',
          },
          {
            label: 'Revenue (₹)',
            value: ordersLoading ? null : `₹${totalRevenue.toLocaleString('en-IN')}`,
            icon: IndianRupee,
            color: 'text-primary',
            bg: 'bg-primary/10',
          },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} className="border-border">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">{label}</p>
                  {value === null ? (
                    <Skeleton className="h-7 w-16 mt-1" />
                  ) : (
                    <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
                  )}
                </div>
                <div className={`p-2 rounded-lg ${bg}`}>
                  <Icon className={`h-5 w-5 ${color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Products',
            value: productsLoading ? null : totalProducts,
            sub: `${availableProducts} available`,
            icon: Package,
          },
          {
            label: 'Total Stock',
            value: productsLoading ? null : totalStock,
            sub: 'units in inventory',
            icon: Boxes,
          },
          {
            label: 'Delivery Partners',
            value: partnersLoading ? null : deliveryPartners?.length ?? 0,
            sub: `${availablePartners} available`,
            icon: Truck,
          },
          {
            label: 'Completion Rate',
            value: ordersLoading ? null : totalOrders > 0 ? `${Math.round((deliveredOrders / totalOrders) * 100)}%` : '0%',
            sub: 'orders delivered',
            icon: TrendingUp,
          },
        ].map(({ label, value, sub, icon: Icon }) => (
          <Card key={label} className="border-border">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-muted">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{label}</p>
                  {value === null ? (
                    <Skeleton className="h-5 w-12 mt-0.5" />
                  ) : (
                    <p className="font-bold text-foreground">{value}</p>
                  )}
                  <p className="text-xs text-muted-foreground/70">{sub}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Manage Products', icon: Package, section: 'products' as AdminSection },
              { label: 'View Orders', icon: ClipboardList, section: 'orders' as AdminSection },
              { label: 'Manage Admins', icon: Users, section: 'manage-admins' as AdminSection },
              { label: 'App Settings', icon: Settings, section: 'settings' as AdminSection },
            ].map(({ label, icon: Icon, section }) => (
              <Button
                key={section}
                variant="outline"
                className="h-auto flex-col gap-2 py-4 border-border hover:border-primary/50 hover:bg-primary/5"
                onClick={() => onNavigate(section)}
              >
                <Icon className="h-5 w-5 text-primary" />
                <span className="text-xs font-medium">{label}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Orders */}
      <Card className="border-border">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-base">Recent Orders</CardTitle>
          <Button variant="ghost" size="sm" onClick={() => onNavigate('orders')} className="text-xs text-primary">
            View All
          </Button>
        </CardHeader>
        <CardContent>
          {ordersLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full rounded" />)}
            </div>
          ) : recentOrders.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-6">No orders yet.</p>
          ) : (
            <div className="space-y-2">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border"
                >
                  <div>
                    <p className="font-medium text-sm text-foreground">Order #{order.id}</p>
                    <p className="text-xs text-muted-foreground">
                      ₹{Number(order.totalAmount.amount).toLocaleString('en-IN')}
                    </p>
                  </div>
                  {getStatusBadge(order.status)}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

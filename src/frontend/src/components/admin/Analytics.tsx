import { TrendingUp, Package, ShoppingBag, CheckCircle } from 'lucide-react';
import BackButton from '../common/BackButton';
import { useGetAllOrders, useGetAllProductsForManagement } from '../../hooks/useQueries';
import { OrderStatus } from '../../backend';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface AnalyticsProps {
  onBack?: () => void;
}

export default function Analytics({ onBack }: AnalyticsProps) {
  const { data: orders, isLoading: ordersLoading } = useGetAllOrders();
  const { data: products, isLoading: productsLoading } = useGetAllProductsForManagement();

  const isLoading = ordersLoading || productsLoading;

  const totalOrders = (orders || []).length;
  const deliveredOrders = (orders || []).filter((o) => o.status === OrderStatus.delivered).length;
  const totalRevenue = (orders || [])
    .filter((o) => o.status === OrderStatus.delivered)
    .reduce((sum, o) => sum + Number(o.totalAmount.amount), 0);
  const totalProducts = (products || []).length;

  const statusCounts = [
    { name: 'Pending', count: (orders || []).filter((o) => o.status === OrderStatus.pending).length },
    { name: 'Accepted', count: (orders || []).filter((o) => o.status === OrderStatus.accepted).length },
    { name: 'Picked Up', count: (orders || []).filter((o) => o.status === OrderStatus.pickedUp).length },
    { name: 'Out for Delivery', count: (orders || []).filter((o) => o.status === OrderStatus.outForDelivery).length },
    { name: 'Delivered', count: deliveredOrders },
  ];

  return (
    <div className="min-h-screen bg-cream">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="mb-4">
          <BackButton onClick={onBack} />
        </div>

        <h1 className="text-2xl font-bold text-deep-green font-poppins mb-6 flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-saffron" />
          Analytics
        </h1>

        {/* Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-card p-4 border border-deep-green/10">
            <div className="flex items-center gap-2 mb-2">
              <ShoppingBag className="w-4 h-4 text-saffron" />
              <span className="text-xs text-deep-green/60">Total Orders</span>
            </div>
            <p className="text-2xl font-bold text-deep-green font-poppins">
              {isLoading ? '—' : totalOrders}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-card p-4 border border-deep-green/10">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-deep-green" />
              <span className="text-xs text-deep-green/60">Revenue</span>
            </div>
            <p className="text-2xl font-bold text-deep-green font-poppins">
              {isLoading ? '—' : `₹${totalRevenue}`}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-card p-4 border border-deep-green/10">
            <div className="flex items-center gap-2 mb-2">
              <Package className="w-4 h-4 text-gold" />
              <span className="text-xs text-deep-green/60">Products</span>
            </div>
            <p className="text-2xl font-bold text-deep-green font-poppins">
              {isLoading ? '—' : totalProducts}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-card p-4 border border-deep-green/10">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-xs text-deep-green/60">Delivered</span>
            </div>
            <p className="text-2xl font-bold text-deep-green font-poppins">
              {isLoading ? '—' : deliveredOrders}
            </p>
          </div>
        </div>

        {/* Orders by Status Chart */}
        <div className="bg-white rounded-xl shadow-card p-5 border border-deep-green/10 mb-6">
          <h2 className="font-semibold text-deep-green font-poppins mb-4">Orders by Status</h2>
          {isLoading ? (
            <div className="h-48 bg-deep-green/5 rounded-lg animate-pulse" />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={statusCounts}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#E07B39" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Product Catalog Overview */}
        <div className="bg-white rounded-xl shadow-card p-5 border border-deep-green/10">
          <h2 className="font-semibold text-deep-green font-poppins mb-4">Product Catalog</h2>
          {productsLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-8 bg-deep-green/10 rounded animate-pulse" />
              ))}
            </div>
          ) : (products || []).length === 0 ? (
            <p className="text-sm text-deep-green/60 text-center py-4">No products yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-deep-green/10">
                    <th className="text-left py-2 text-xs text-deep-green/60 font-medium">Product</th>
                    <th className="text-right py-2 text-xs text-deep-green/60 font-medium">Price</th>
                    <th className="text-right py-2 text-xs text-deep-green/60 font-medium">Stock</th>
                    <th className="text-right py-2 text-xs text-deep-green/60 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(products || []).map((product) => (
                    <tr key={product.id} className="border-b border-deep-green/5 last:border-0">
                      <td className="py-2 text-deep-green font-medium">{product.name}</td>
                      <td className="py-2 text-right text-deep-green/70">₹{product.priceAmount.toString()}</td>
                      <td className="py-2 text-right text-deep-green/70">{product.stockQuantity.toString()}</td>
                      <td className="py-2 text-right">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          product.available
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-500'
                        }`}>
                          {product.available ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

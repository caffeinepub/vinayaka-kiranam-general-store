import React, { useState } from 'react';
import { Plus, Search, Edit2, Trash2, Package, Loader2 } from 'lucide-react';
import BackButton from '../common/BackButton';
import { Switch } from '@/components/ui/switch';
import {
  useGetAllProductsForManagement,
  useDeleteProduct,
  useToggleProductAvailability,
  useUpdateProductStock,
} from '../../hooks/useQueries';
import ProductForm from './ProductForm';

class ProductFormErrorBoundary extends React.Component<
  { children: React.ReactNode; onReset: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; onReset: () => void }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 text-center">
          <p className="text-red-500 mb-4">Something went wrong loading the product form.</p>
          <button
            type="button"
            onClick={() => { this.setState({ hasError: false }); this.props.onReset(); }}
            className="px-4 py-2 bg-saffron text-white rounded-lg text-sm"
          >
            Go Back
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

interface ProductManagementProps {
  onClose?: () => void;
  onBack?: () => void;
}

export default function ProductManagement({ onClose, onBack }: ProductManagementProps) {
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [editingStock, setEditingStock] = useState<{ [id: string]: string }>({});
  const [savingStock, setSavingStock] = useState<{ [id: string]: boolean }>({});

  const { data: products, isLoading } = useGetAllProductsForManagement();
  const deleteProduct = useDeleteProduct();
  const toggleAvailability = useToggleProductAvailability();
  const updateStock = useUpdateProductStock();

  const filtered = (products || []).filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleStockSave = async (id: string) => {
    const val = editingStock[id];
    if (val === undefined) return;
    setSavingStock((prev) => ({ ...prev, [id]: true }));
    try {
      await updateStock.mutateAsync({ productId: id, stockQuantity: BigInt(val) });
      setEditingStock((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    } finally {
      setSavingStock((prev) => ({ ...prev, [id]: false }));
    }
  };

  if (showForm) {
    return (
      <div className="min-h-screen bg-cream">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <ProductFormErrorBoundary onReset={() => { setShowForm(false); setEditingProduct(null); }}>
            <ProductForm
              product={editingProduct}
              onClose={() => {
                setShowForm(false);
                setEditingProduct(null);
              }}
            />
          </ProductFormErrorBoundary>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="mb-4">
          <BackButton onClick={onBack} />
        </div>

        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-deep-green font-poppins flex items-center gap-2">
            <Package className="w-6 h-6 text-saffron" />
            Product Management
          </h1>
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setShowForm(true);
            }}
            className="flex items-center gap-2 bg-saffron hover:bg-saffron/90 text-white font-semibold px-4 py-2 rounded-lg transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-deep-green/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-9 pr-4 py-2.5 border border-deep-green/20 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-saffron/30 focus:border-saffron bg-white"
          />
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl shadow-card p-4 border border-deep-green/10 animate-pulse">
                <div className="h-32 bg-deep-green/10 rounded-lg mb-3" />
                <div className="h-4 bg-deep-green/10 rounded w-3/4 mb-2" />
                <div className="h-3 bg-deep-green/10 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-12 h-12 text-deep-green/20 mx-auto mb-3" />
            <p className="text-deep-green/60">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-xl shadow-card p-4 border border-deep-green/10"
              >
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-32 object-cover rounded-lg mb-3"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/assets/generated/vk-logo-transparent.dim_200x200.png';
                  }}
                />
                <h3 className="font-semibold text-deep-green font-poppins text-sm mb-1 truncate">
                  {product.name}
                </h3>
                <p className="text-xs text-deep-green/60 mb-2">
                  {product.weight} {product.weightUnit} · ₹{product.priceAmount.toString()}
                </p>

                {/* Stock Control */}
                <div className="flex items-center gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => {
                      const current = editingStock[product.id] !== undefined
                        ? Number(editingStock[product.id])
                        : Number(product.stockQuantity);
                      setEditingStock((prev) => ({
                        ...prev,
                        [product.id]: String(Math.max(0, current - 1)),
                      }));
                    }}
                    className="w-6 h-6 rounded bg-deep-green/10 hover:bg-deep-green/20 flex items-center justify-center text-deep-green text-sm font-bold transition-colors"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    value={editingStock[product.id] !== undefined ? editingStock[product.id] : product.stockQuantity.toString()}
                    onChange={(e) =>
                      setEditingStock((prev) => ({ ...prev, [product.id]: e.target.value }))
                    }
                    className="w-16 text-center text-sm border border-deep-green/20 rounded py-0.5 focus:outline-none focus:ring-1 focus:ring-saffron/30"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const current = editingStock[product.id] !== undefined
                        ? Number(editingStock[product.id])
                        : Number(product.stockQuantity);
                      setEditingStock((prev) => ({
                        ...prev,
                        [product.id]: String(current + 1),
                      }));
                    }}
                    className="w-6 h-6 rounded bg-saffron/10 hover:bg-saffron/20 flex items-center justify-center text-saffron text-sm font-bold transition-colors"
                  >
                    +
                  </button>
                  {editingStock[product.id] !== undefined && (
                    <button
                      type="button"
                      onClick={() => handleStockSave(product.id)}
                      disabled={savingStock[product.id]}
                      className="text-xs bg-deep-green text-cream px-2 py-0.5 rounded hover:bg-deep-green/90 disabled:opacity-60 transition-colors flex items-center gap-1"
                    >
                      {savingStock[product.id] ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        'Save'
                      )}
                    </button>
                  )}
                </div>

                {/* Availability Toggle */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-deep-green/60">Available</span>
                  <Switch
                    checked={product.available}
                    onCheckedChange={(checked) =>
                      toggleAvailability.mutate({ productId: product.id, available: checked })
                    }
                  />
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(product);
                      setShowForm(true);
                    }}
                    className="flex-1 flex items-center justify-center gap-1 text-xs text-deep-green border border-deep-green/20 rounded-lg py-1.5 hover:bg-deep-green/5 transition-colors"
                  >
                    <Edit2 className="w-3 h-3" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteProduct.mutate(product.id)}
                    disabled={deleteProduct.isPending}
                    className="flex-1 flex items-center justify-center gap-1 text-xs text-red-500 border border-red-200 rounded-lg py-1.5 hover:bg-red-50 transition-colors disabled:opacity-60"
                  >
                    {deleteProduct.isPending ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Trash2 className="w-3 h-3" />
                    )}
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

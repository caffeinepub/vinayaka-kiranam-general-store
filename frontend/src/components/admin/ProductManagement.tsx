import React, { useState } from 'react';
import { useGetProducts, useDeleteProduct, useUpdateProduct, useAddProduct } from '../../hooks/useQueries';
import type { Product } from '../../backend';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, Package, Loader2 } from 'lucide-react';
import ProductForm from './ProductForm';

interface ProductManagementProps {
  onNavigate: (page: string) => void;
}

export default function ProductManagement({ onNavigate }: ProductManagementProps) {
  const { data: products = [], isLoading } = useGetProducts();
  const deleteProduct = useDeleteProduct();
  const updateProduct = useUpdateProduct();

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const handleToggleAvailability = async (product: Product) => {
    setTogglingId(product.id);
    try {
      await updateProduct.mutateAsync({
        id: product.id,
        name: product.name,
        categories: product.categories,
        priceAmount: product.priceAmount,
        priceCurrency: product.priceCurrency,
        imageURL: product.imageUrl,
        available: !product.available,
        weight: product.weight,
        weightUnit: product.weightUnit,
      });
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteProduct.mutateAsync(id);
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-full" />
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Product Management</h1>
          <p className="text-sm text-muted-foreground">{products.length} products total</p>
        </div>
        <Button
          onClick={() => setShowAddForm(true)}
          className="bg-saffron hover:bg-saffron-dark text-white"
        >
          <Plus className="w-4 h-4 mr-1" />
          Add Product
        </Button>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-xl border border-border">
          <Package className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
          <p className="font-medium text-foreground">No products yet</p>
          <p className="text-sm text-muted-foreground mb-4">Add your first product to get started</p>
          <Button onClick={() => setShowAddForm(true)} className="bg-saffron hover:bg-saffron-dark text-white">
            <Plus className="w-4 h-4 mr-1" />
            Add Product
          </Button>
        </div>
      ) : (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="divide-y divide-border">
            {products.map((product) => (
              <div key={product.id} className="flex items-center gap-3 p-4">
                {/* Image */}
                <div className="w-12 h-12 rounded-lg bg-cream-dark flex-shrink-0 overflow-hidden">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-lg">🛒</div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground text-sm line-clamp-1">{product.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-sm font-bold text-saffron">
                      ₹{Number(product.priceAmount).toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {product.weight} {product.weightUnit}
                    </span>
                    {product.categories.length > 0 && (
                      <Badge variant="secondary" className="text-xs px-1.5 py-0">
                        {product.categories[0]}
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Switch
                    checked={product.available}
                    onCheckedChange={() => handleToggleAvailability(product)}
                    disabled={togglingId === product.id}
                    className="data-[state=checked]:bg-deep-green"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setEditingProduct(product)}
                    className="h-8 w-8 text-muted-foreground hover:text-foreground"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Product</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete "{product.name}"? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(product.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          {deleteProduct.isPending ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            'Delete'
                          )}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add/Edit Form */}
      {(showAddForm || editingProduct) && (
        <ProductForm
          product={editingProduct}
          onClose={() => {
            setShowAddForm(false);
            setEditingProduct(null);
          }}
        />
      )}
    </div>
  );
}

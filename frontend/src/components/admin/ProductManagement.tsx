import React, { useState } from 'react';
import {
  useGetAllProductsForManagement,
  useDeleteProduct,
  useToggleProductAvailability,
  useUpdateProductStock,
} from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Plus, Pencil, Trash2, Package, IndianRupee, Boxes } from 'lucide-react';
import ProductForm from './ProductForm';
import type { Product } from '../../backend';

export default function ProductManagement() {
  const { data: products, isLoading } = useGetAllProductsForManagement();
  const deleteProduct = useDeleteProduct();
  const toggleAvailability = useToggleProductAvailability();
  const updateStock = useUpdateProductStock();

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [stockInputValue, setStockInputValue] = useState<string>('');

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleAddNew = () => {
    setEditingProduct(null);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingProduct(null);
  };

  const handleToggleAvailability = async (product: Product) => {
    await toggleAvailability.mutateAsync({ productId: product.id, available: !product.available });
  };

  const handleStockEdit = (product: Product) => {
    setEditingStockId(product.id);
    setStockInputValue(product.stockQuantity.toString());
  };

  const handleStockSave = async (productId: string) => {
    const qty = parseInt(stockInputValue, 10);
    if (isNaN(qty) || qty < 0) return;
    await updateStock.mutateAsync({ productId, stockQuantity: BigInt(qty) });
    setEditingStockId(null);
  };

  const handleStockKeyDown = (e: React.KeyboardEvent, productId: string) => {
    if (e.key === 'Enter') handleStockSave(productId);
    if (e.key === 'Escape') setEditingStockId(null);
  };

  if (showForm) {
    return (
      <ProductForm
        product={editingProduct}
        onClose={handleFormClose}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Package className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Product Management</h1>
            <p className="text-sm text-muted-foreground">
              Manage your product catalog, prices, and stock levels.
            </p>
          </div>
        </div>
        <Button onClick={handleAddNew} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add Product
        </Button>
      </div>

      {/* Stats Row */}
      {products && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-card border border-border rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-foreground">{products.length}</p>
            <p className="text-xs text-muted-foreground">Total Products</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-success">{products.filter((p) => p.available).length}</p>
            <p className="text-xs text-muted-foreground">Available</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-destructive">{products.filter((p) => !p.available).length}</p>
            <p className="text-xs text-muted-foreground">Unavailable</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-foreground">
              {products.reduce((sum, p) => sum + Number(p.stockQuantity), 0)}
            </p>
            <p className="text-xs text-muted-foreground">Total Stock</p>
          </div>
        </div>
      )}

      {/* Product Table */}
      <div className="rounded-lg border border-border overflow-hidden bg-card">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-14 w-full rounded" />
            ))}
          </div>
        ) : !products || products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Package className="h-12 w-12 text-muted-foreground/40 mb-3" />
            <p className="text-muted-foreground font-medium">No products yet</p>
            <p className="text-sm text-muted-foreground/70 mb-4">Add your first product to get started.</p>
            <Button onClick={handleAddNew} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-12"></TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>
                    <span className="flex items-center gap-1">
                      <IndianRupee className="h-3.5 w-3.5" /> Price
                    </span>
                  </TableHead>
                  <TableHead>
                    <span className="flex items-center gap-1">
                      <Boxes className="h-3.5 w-3.5" /> Stock
                    </span>
                  </TableHead>
                  <TableHead>Categories</TableHead>
                  <TableHead>Available</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product.id} className="hover:bg-muted/30 transition-colors">
                    {/* Image */}
                    <TableCell>
                      <div className="h-10 w-10 rounded-md overflow-hidden bg-muted flex-shrink-0">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center">
                            <Package className="h-5 w-5 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                    </TableCell>

                    {/* Name */}
                    <TableCell>
                      <div>
                        <p className="font-medium text-foreground">{product.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {product.weight} {product.weightUnit}
                        </p>
                      </div>
                    </TableCell>

                    {/* Price */}
                    <TableCell>
                      <span className="font-semibold text-foreground">
                        ₹{Number(product.priceAmount).toLocaleString('en-IN')}
                      </span>
                    </TableCell>

                    {/* Stock - inline editable */}
                    <TableCell>
                      {editingStockId === product.id ? (
                        <div className="flex items-center gap-1">
                          <Input
                            type="number"
                            min="0"
                            value={stockInputValue}
                            onChange={(e) => setStockInputValue(e.target.value)}
                            onKeyDown={(e) => handleStockKeyDown(e, product.id)}
                            className="w-20 h-7 text-sm px-2"
                            autoFocus
                          />
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-xs text-primary"
                            onClick={() => handleStockSave(product.id)}
                            disabled={updateStock.isPending}
                          >
                            {updateStock.isPending ? '...' : 'Save'}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-xs"
                            onClick={() => setEditingStockId(null)}
                          >
                            ✕
                          </Button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleStockEdit(product)}
                          className="flex items-center gap-1.5 group"
                          title="Click to edit stock"
                        >
                          <span
                            className={`font-medium ${
                              Number(product.stockQuantity) === 0
                                ? 'text-destructive'
                                : Number(product.stockQuantity) < 10
                                ? 'text-warning'
                                : 'text-foreground'
                            }`}
                          >
                            {Number(product.stockQuantity)}
                          </span>
                          <Pencil className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                      )}
                    </TableCell>

                    {/* Categories */}
                    <TableCell>
                      <div className="flex flex-wrap gap-1 max-w-[160px]">
                        {product.categories.slice(0, 2).map((cat) => (
                          <Badge key={cat} variant="secondary" className="text-xs px-1.5 py-0">
                            {cat}
                          </Badge>
                        ))}
                        {product.categories.length > 2 && (
                          <Badge variant="outline" className="text-xs px-1.5 py-0">
                            +{product.categories.length - 2}
                          </Badge>
                        )}
                      </div>
                    </TableCell>

                    {/* Availability Toggle */}
                    <TableCell>
                      <Switch
                        checked={product.available}
                        onCheckedChange={() => handleToggleAvailability(product)}
                        disabled={toggleAvailability.isPending}
                        aria-label={`Toggle availability for ${product.name}`}
                      />
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(product)}
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          title="Edit product"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                              title="Delete product"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Product?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete <strong>{product.name}</strong>? This action cannot be
                                undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteProduct.mutate(product.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}

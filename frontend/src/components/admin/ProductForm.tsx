import React, { useState } from 'react';
import type { Product } from '../../backend';
import { useAddProduct, useUpdateProduct } from '../../hooks/useQueries';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Loader2 } from 'lucide-react';

const CATEGORIES = ['Grains', 'Dairy', 'Vegetables', 'Fruits', 'Snacks', 'Beverages', 'Spices', 'Personal Care', 'Household'];
const WEIGHT_UNITS = ['g', 'kg', 'ml', 'L', 'pcs', 'pack'];

interface ProductFormProps {
  product: Product | null;
  onClose: () => void;
}

export default function ProductForm({ product, onClose }: ProductFormProps) {
  const isEditing = !!product;
  const addProduct = useAddProduct();
  const updateProduct = useUpdateProduct();

  const [name, setName] = useState(product?.name || '');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(product?.categories || []);
  const [price, setPrice] = useState(product ? Number(product.priceAmount).toString() : '');
  const [imageUrl, setImageUrl] = useState(product?.imageUrl || '');
  const [available, setAvailable] = useState(product?.available ?? true);
  const [weight, setWeight] = useState(product?.weight.toString() || '');
  const [weightUnit, setWeightUnit] = useState(product?.weightUnit || 'g');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Product name is required';
    if (!price || isNaN(Number(price)) || Number(price) <= 0) errs.price = 'Enter a valid price';
    if (!weight || isNaN(Number(weight)) || Number(weight) <= 0) errs.weight = 'Enter a valid weight';
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const params = {
      name: name.trim(),
      categories: selectedCategories,
      priceAmount: BigInt(Math.round(Number(price))),
      priceCurrency: 'INR',
      imageURL: imageUrl.trim(),
      available,
      weight: Number(weight),
      weightUnit,
    };

    try {
      if (isEditing && product) {
        await updateProduct.mutateAsync({ id: product.id, ...params });
      } else {
        await addProduct.mutateAsync(params);
      }
      onClose();
    } catch (err) {
      console.error('Product save error:', err);
    }
  };

  const isPending = addProduct.isPending || updateProduct.isPending;

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Product' : 'Add New Product'}</DialogTitle>
          <DialogDescription>
            {isEditing ? 'Update product details' : 'Add a new product to your catalog'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div>
            <Label htmlFor="prod-name">Product Name *</Label>
            <Input
              id="prod-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Basmati Rice"
              className="mt-1"
            />
            {errors.name && <p className="text-destructive text-xs mt-1">{errors.name}</p>}
          </div>

          {/* Price + Weight */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="prod-price">Price (₹) *</Label>
              <Input
                id="prod-price"
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0"
                min="0"
                className="mt-1"
              />
              {errors.price && <p className="text-destructive text-xs mt-1">{errors.price}</p>}
            </div>
            <div>
              <Label htmlFor="prod-weight">Weight/Qty *</Label>
              <div className="flex gap-1 mt-1">
                <Input
                  id="prod-weight"
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="500"
                  min="0"
                  className="flex-1"
                />
                <select
                  value={weightUnit}
                  onChange={(e) => setWeightUnit(e.target.value)}
                  className="px-2 rounded-md border border-input bg-background text-sm"
                >
                  {WEIGHT_UNITS.map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </div>
              {errors.weight && <p className="text-destructive text-xs mt-1">{errors.weight}</p>}
            </div>
          </div>

          {/* Image URL */}
          <div>
            <Label htmlFor="prod-image">Image URL</Label>
            <Input
              id="prod-image"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
              className="mt-1"
            />
            {imageUrl && (
              <img
                src={imageUrl}
                alt="Preview"
                className="mt-2 w-16 h-16 rounded-lg object-cover border border-border"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
            )}
          </div>

          {/* Categories */}
          <div>
            <Label>Categories</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    selectedCategories.includes(cat)
                      ? 'bg-saffron text-white'
                      : 'bg-muted text-muted-foreground hover:bg-accent'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Availability */}
          <div className="flex items-center justify-between bg-muted rounded-lg p-3">
            <div>
              <p className="text-sm font-medium text-foreground">Available for Sale</p>
              <p className="text-xs text-muted-foreground">Toggle to show/hide from catalog</p>
            </div>
            <Switch
              checked={available}
              onCheckedChange={setAvailable}
              className="data-[state=checked]:bg-deep-green"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="flex-1 bg-saffron hover:bg-saffron-dark text-white"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : isEditing ? (
                'Update Product'
              ) : (
                'Add Product'
              )}
            </Button>
          </div>

          {(addProduct.isError || updateProduct.isError) && (
            <p className="text-destructive text-sm text-center">
              Failed to save product. Please try again.
            </p>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
}

import React from 'react';
import type { Product } from '../../backend';
import { useCart } from '../../context/CartContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Minus, MessageSquare } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { items, addToCart, updateQuantity } = useCart();
  const cartItem = items.find((i) => i.product.id === product.id);
  const quantity = cartItem?.quantity || 0;

  const formatPrice = (amount: bigint) => `₹${Number(amount).toLocaleString('en-IN')}`;

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden flex flex-col">
      {/* Image */}
      <div className="relative aspect-square bg-cream overflow-hidden">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '';
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-4xl">🛒</span>
          </div>
        )}
        {!product.available && (
          <div className="absolute inset-0 bg-background/70 flex items-center justify-center">
            <Badge variant="secondary" className="text-xs font-semibold">Out of Stock</Badge>
          </div>
        )}
        {product.categories.length > 0 && (
          <div className="absolute top-2 left-2">
            <Badge className="bg-deep-green text-white text-xs px-2 py-0.5 rounded-full">
              {product.categories[0]}
            </Badge>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col flex-1">
        <h3 className="font-semibold text-sm text-foreground leading-tight line-clamp-2 mb-1">
          {product.name}
        </h3>
        <p className="text-xs text-muted-foreground mb-2">
          {product.weight} {product.weightUnit}
        </p>

        {/* Notes / Messages */}
        {product.notes && product.notes.trim() !== '' && (
          <div className="flex items-start gap-1.5 mb-2 px-2 py-1.5 rounded-md bg-primary/5 border border-primary/10">
            <MessageSquare className="h-3 w-3 text-primary shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground italic leading-snug line-clamp-2">
              {product.notes}
            </p>
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-2">
          <span className="text-base font-bold text-saffron">
            {formatPrice(product.priceAmount)}
          </span>
          {product.available ? (
            quantity === 0 ? (
              <Button
                size="sm"
                onClick={() => addToCart(product)}
                className="bg-saffron hover:bg-saffron/80 text-white rounded-lg h-8 px-3 text-xs font-semibold"
              >
                <Plus className="w-3 h-3 mr-1" />
                Add
              </Button>
            ) : (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => updateQuantity(product.id, quantity - 1)}
                  className="w-7 h-7 rounded-lg bg-saffron/10 text-saffron flex items-center justify-center hover:bg-saffron hover:text-white transition-colors"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="w-6 text-center text-sm font-bold text-foreground">{quantity}</span>
                <button
                  onClick={() => updateQuantity(product.id, quantity + 1)}
                  className="w-7 h-7 rounded-lg bg-saffron text-white flex items-center justify-center hover:bg-saffron/80 transition-colors"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            )
          ) : (
            <Button size="sm" disabled variant="outline" className="h-8 px-3 text-xs">
              Unavailable
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

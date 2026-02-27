import React from 'react';
import type { CartItem as CartItemType } from '../../context/CartContext';
import { useCart } from '../../context/CartContext';
import { Plus, Minus, Trash2 } from 'lucide-react';

interface CartItemProps {
  item: CartItemType;
}

export default function CartItem({ item }: CartItemProps) {
  const { updateQuantity, removeFromCart } = useCart();
  const { product, quantity } = item;

  const formatPrice = (amount: bigint) => `₹${Number(amount).toLocaleString('en-IN')}`;
  const lineTotal = Number(product.priceAmount) * quantity;

  return (
    <div className="flex items-center gap-3 p-3">
      {/* Image */}
      <div className="w-14 h-14 rounded-lg bg-cream shrink-0 overflow-hidden">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xl">🛒</div>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-foreground line-clamp-1">{product.name}</p>
        <p className="text-xs text-muted-foreground">{product.weight} {product.weightUnit}</p>
        <p className="text-xs text-saffron font-medium mt-0.5">{formatPrice(product.priceAmount)} each</p>
      </div>

      {/* Quantity + Total */}
      <div className="flex flex-col items-end gap-2">
        <p className="text-sm font-bold text-foreground">₹{lineTotal.toLocaleString('en-IN')}</p>
        <div className="flex items-center gap-1">
          <button
            onClick={() => quantity === 1 ? removeFromCart(product.id) : updateQuantity(product.id, quantity - 1)}
            className="w-6 h-6 rounded-md bg-saffron/10 text-saffron flex items-center justify-center hover:bg-saffron hover:text-white transition-colors"
          >
            {quantity === 1 ? <Trash2 className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
          </button>
          <span className="w-6 text-center text-sm font-bold">{quantity}</span>
          <button
            onClick={() => updateQuantity(product.id, quantity + 1)}
            className="w-6 h-6 rounded-md bg-saffron text-white flex items-center justify-center hover:bg-saffron/80 transition-colors"
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}

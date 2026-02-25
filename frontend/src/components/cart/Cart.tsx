import React from 'react';
import { useCart } from '../../contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ShoppingCart, ArrowRight, Trash2 } from 'lucide-react';
import CartItem from './CartItem';

interface CartProps {
  onNavigate: (page: string) => void;
}

export default function Cart({ onNavigate }: CartProps) {
  const { items, subtotal, deliveryFee, grandTotal, clearCart } = useCart();

  const formatPrice = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-20 h-20 rounded-full bg-saffron-light flex items-center justify-center mb-4">
          <ShoppingCart className="w-10 h-10 text-saffron" />
        </div>
        <h2 className="text-xl font-bold text-foreground mb-2">Your cart is empty</h2>
        <p className="text-muted-foreground mb-6">Add some fresh groceries to get started!</p>
        <Button
          onClick={() => onNavigate('home')}
          className="bg-saffron hover:bg-saffron-dark text-white"
        >
          Browse Products
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-foreground">
          My Cart ({items.length} {items.length === 1 ? 'item' : 'items'})
        </h1>
        <button
          onClick={clearCart}
          className="flex items-center gap-1 text-sm text-destructive hover:text-destructive/80 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          Clear
        </button>
      </div>

      {/* Items */}
      <div className="bg-card rounded-xl border border-border divide-y divide-border">
        {items.map((item) => (
          <CartItem key={item.product.id} item={item} />
        ))}
      </div>

      {/* Summary */}
      <div className="bg-card rounded-xl border border-border p-4 space-y-3">
        <h3 className="font-semibold text-foreground">Order Summary</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Delivery Fee</span>
            <span>{deliveryFee === 0 ? 'Free' : formatPrice(deliveryFee)}</span>
          </div>
          <Separator />
          <div className="flex justify-between font-bold text-foreground text-base">
            <span>Total</span>
            <span className="text-saffron">{formatPrice(grandTotal)}</span>
          </div>
        </div>
        <div className="bg-deep-green-light rounded-lg p-2 text-xs text-deep-green font-medium text-center">
          💳 Cash on Delivery (COD) — Pay when your order arrives
        </div>
        <Button
          onClick={() => onNavigate('checkout')}
          className="w-full bg-saffron hover:bg-saffron-dark text-white font-semibold py-3 rounded-xl"
        >
          Proceed to Checkout
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}

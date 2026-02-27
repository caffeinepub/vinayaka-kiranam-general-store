import { Trash2, ShoppingBag, Plus, Minus } from "lucide-react";
import { useCart } from "../../context/CartContext";
import BackButton from "../common/BackButton";

interface CartProps {
  onCheckout: () => void;
  onContinueShopping: () => void;
}

const SERVICE_FEE = 20;

export default function Cart({ onCheckout, onContinueShopping }: CartProps) {
  const { items, updateQuantity, removeFromCart, subtotal } = useCart();

  const grandTotal = subtotal + SERVICE_FEE;

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="mb-4">
          <BackButton onClick={onContinueShopping} />
        </div>
        <div className="w-20 h-20 bg-cream-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="w-10 h-10 text-gray-400" />
        </div>
        <h2 className="font-poppins font-bold text-xl text-deep-green mb-2">
          Your cart is empty
        </h2>
        <p className="text-gray-500 mb-6">
          Add some items to get started!
        </p>
        <button
          type="button"
          onClick={onContinueShopping}
          className="bg-saffron-500 hover:bg-saffron-600 text-white font-semibold px-8 py-3 rounded-full transition-colors"
        >
          Browse Products
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="mb-4">
        <BackButton onClick={onContinueShopping} />
      </div>

      <h2 className="font-poppins font-bold text-xl text-deep-green mb-4">
        Your Cart ({items.length} item{items.length !== 1 ? "s" : ""})
      </h2>

      <div className="space-y-3 mb-6">
        {items.map(({ product, quantity }) => (
          <div
            key={product.id}
            className="bg-white rounded-xl border-2 border-cream-200 p-3 flex items-center gap-3 shadow-sm"
          >
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-16 h-16 object-cover rounded-lg bg-cream-100 shrink-0"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  "https://placehold.co/64x64/f5f0e8/2d5a27?text=" +
                  encodeURIComponent(product.name[0]);
              }}
            />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-deep-green font-poppins text-sm truncate">
                {product.name}
              </p>
              <p className="text-xs text-gray-500">
                {product.weight} {product.weightUnit}
              </p>
              <p className="text-sm font-bold text-saffron-600 mt-0.5">
                ₹{Number(product.priceAmount)} × {quantity} ={" "}
                <span className="text-deep-green">
                  ₹{Number(product.priceAmount) * quantity}
                </span>
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <button
                type="button"
                onClick={() => removeFromCart(product.id)}
                className="text-red-400 hover:text-red-600 transition-colors"
                aria-label="Remove item"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updateQuantity(product.id, quantity - 1)}
                  className="bg-saffron-100 hover:bg-saffron-200 text-saffron-700 rounded-full w-7 h-7 flex items-center justify-center transition-colors"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="text-sm font-bold text-deep-green w-6 text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => updateQuantity(product.id, quantity + 1)}
                  className="bg-saffron-500 hover:bg-saffron-600 text-white rounded-full w-7 h-7 flex items-center justify-center transition-colors"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Order Summary */}
      <div className="bg-white rounded-xl border-2 border-cream-200 p-4 mb-6 shadow-sm">
        <h3 className="font-poppins font-bold text-deep-green mb-3">
          Order Summary
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal</span>
            <span>₹{subtotal}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Service Fee</span>
            <span>₹{SERVICE_FEE}</span>
          </div>
          <div className="border-t border-cream-200 pt-2 flex justify-between font-bold text-deep-green text-base">
            <span>Total</span>
            <span>₹{grandTotal}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={onCheckout}
          className="w-full bg-saffron-500 hover:bg-saffron-600 text-white font-bold py-4 rounded-full transition-colors shadow-md text-lg"
        >
          Proceed to Checkout — ₹{grandTotal}
        </button>
        <button
          type="button"
          onClick={onContinueShopping}
          className="w-full border-2 border-deep-green text-deep-green font-semibold py-3 rounded-full hover:bg-deep-green hover:text-cream-50 transition-colors"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
}

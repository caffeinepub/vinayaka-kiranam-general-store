import { CheckCircle, ShoppingBag } from "lucide-react";
import { CartItem } from "../../context/CartContext";
import BackButton from "../common/BackButton";

interface OrderConfirmedProps {
  orderId: string;
  items: CartItem[];
  onContinueShopping: () => void;
}

export default function OrderConfirmed({
  orderId,
  items,
  onContinueShopping,
}: OrderConfirmedProps) {
  const subtotal = items.reduce(
    (sum, { product, quantity }) => sum + Number(product.priceAmount) * quantity,
    0
  );
  const SERVICE_FEE = 20;
  const grandTotal = subtotal + SERVICE_FEE;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 text-center">
      {/* Back Button */}
      <div className="flex justify-start mb-6">
        <BackButton onClick={onContinueShopping} label="Continue Shopping" />
      </div>

      {/* Success Icon */}
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <CheckCircle className="w-12 h-12 text-green-500" />
      </div>

      <h2 className="font-poppins font-bold text-2xl text-deep-green mb-2">
        Order Placed!
      </h2>
      <p className="text-gray-500 mb-1">
        Thank you for your order. We'll prepare it right away.
      </p>
      <p className="text-sm font-semibold text-saffron-600 mb-6">
        Order ID: {orderId}
      </p>

      {/* Items Summary */}
      <div className="bg-white rounded-xl border-2 border-cream-200 p-4 shadow-sm text-left mb-6">
        <h3 className="font-poppins font-semibold text-deep-green mb-3 flex items-center gap-2">
          <ShoppingBag className="w-4 h-4" />
          Items Ordered
        </h3>
        <div className="space-y-2">
          {items.map(({ product, quantity }) => (
            <div
              key={product.id}
              className="flex items-center gap-3 py-2 border-b border-cream-100 last:border-0"
            >
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-10 h-10 object-cover rounded-lg bg-cream-100 shrink-0"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "https://placehold.co/40x40/f5f0e8/2d5a27?text=" +
                    encodeURIComponent(product.name[0]);
                }}
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-deep-green">
                  {product.name}
                </p>
                <p className="text-xs text-gray-500">
                  {product.weight} {product.weightUnit} × {quantity}
                </p>
              </div>
              <span className="text-sm font-semibold text-saffron-600">
                ₹{Number(product.priceAmount) * quantity}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-3 pt-3 border-t border-cream-200 space-y-1 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal</span>
            <span>₹{subtotal}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Service Fee</span>
            <span>₹{SERVICE_FEE}</span>
          </div>
          <div className="flex justify-between font-bold text-deep-green text-base">
            <span>Total Paid</span>
            <span>₹{grandTotal}</span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onContinueShopping}
        className="w-full bg-saffron-500 hover:bg-saffron-600 text-white font-bold py-4 rounded-full transition-colors shadow-md text-lg"
      >
        Continue Shopping
      </button>
    </div>
  );
}

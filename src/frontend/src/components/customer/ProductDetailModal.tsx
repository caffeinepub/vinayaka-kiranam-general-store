import { X, Plus, Minus, ShoppingCart } from "lucide-react";
import { Product } from "../../backend";

interface ProductDetailModalProps {
  product: Product;
  cartQuantity: number;
  onClose: () => void;
  onAdd: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
}

export default function ProductDetailModal({
  product,
  cartQuantity,
  onClose,
  onAdd,
  onIncrement,
  onDecrement,
}: ProductDetailModalProps) {
  const isOutOfStock =
    !product.available || Number(product.stockQuantity) === 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 w-full h-full cursor-default"
        onClick={onClose}
      />
      <div className="relative bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden">
        {/* Product Image */}
        <div className="relative">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-56 object-cover bg-saffron-50"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "https://placehold.co/400x220/fef3c7/2d5a27?text=" +
                encodeURIComponent(product.name);
            }}
          />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 bg-white/90 hover:bg-white rounded-full w-8 h-8 flex items-center justify-center shadow-md transition-colors"
          >
            <X className="w-4 h-4 text-gray-700" />
          </button>
          {isOutOfStock && (
            <div className="absolute inset-0 bg-gray-300/60 flex items-center justify-center">
              <span className="bg-white text-gray-700 font-bold px-4 py-2 rounded-full shadow">
                Out of Stock
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-5">
          {/* Category badge */}
          {product.categories.length > 0 && (
            <span className="inline-block bg-saffron-100 text-saffron-700 text-xs font-semibold px-2.5 py-1 rounded-full mb-2">
              {product.categories[0]}
            </span>
          )}

          <h2 className="font-poppins font-bold text-xl text-deep-green mb-1">
            {product.name}
          </h2>

          <p className="text-sm text-gray-500 mb-1">
            {product.weight} {product.weightUnit}
          </p>

          {product.notes && (
            <p className="text-sm text-gray-600 leading-relaxed mb-3">
              {product.notes}
            </p>
          )}

          <div className="flex items-center justify-between mb-4">
            <span className="text-2xl font-bold text-saffron-600 font-poppins">
              ₹{Number(product.priceAmount)}
            </span>
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                isOutOfStock
                  ? "bg-red-100 text-red-600"
                  : "bg-green-100 text-green-700"
              }`}
            >
              {isOutOfStock
                ? "Out of Stock"
                : `In Stock (${Number(product.stockQuantity)} left)`}
            </span>
          </div>

          {/* Add to Cart Controls */}
          {!isOutOfStock && (
            <div className="flex items-center gap-3">
              {cartQuantity === 0 ? (
                <button
                  type="button"
                  onClick={onAdd}
                  className="flex-1 flex items-center justify-center gap-2 bg-saffron-500 hover:bg-saffron-600 text-white font-bold py-3 rounded-xl transition-colors shadow-md active:scale-95"
                >
                  <ShoppingCart className="w-5 h-5" />
                  Add to Cart
                </button>
              ) : (
                <>
                  <div className="flex items-center gap-3 bg-saffron-50 border border-saffron-200 rounded-xl px-4 py-2">
                    <button
                      type="button"
                      onClick={onDecrement}
                      className="bg-white hover:bg-saffron-100 text-saffron-700 rounded-full w-8 h-8 flex items-center justify-center shadow-sm transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-lg font-bold text-deep-green w-8 text-center">
                      {cartQuantity}
                    </span>
                    <button
                      type="button"
                      onClick={onIncrement}
                      className="bg-saffron-500 hover:bg-saffron-600 text-white rounded-full w-8 h-8 flex items-center justify-center shadow-sm transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <span className="text-sm font-semibold text-saffron-600">
                    ₹{Number(product.priceAmount) * cartQuantity} in cart
                  </span>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { Plus, Minus } from "lucide-react";
import { Product } from "../../backend";

interface MiniProductCardProps {
  product: Product;
  cartQuantity: number;
  onAdd: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
  onRemove: () => void;
  onViewDetail?: () => void;
}

export default function MiniProductCard({
  product,
  cartQuantity,
  onAdd,
  onIncrement,
  onDecrement,
  onViewDetail,
}: MiniProductCardProps) {
  const isOutOfStock =
    !product.available || Number(product.stockQuantity) === 0;

  return (
    <div
      className={`bg-white rounded-xl border-2 ${
        isOutOfStock ? "border-gray-200 opacity-70" : "border-cream-200 hover:border-saffron-300"
      } p-3 flex flex-col shadow-sm transition-all hover:shadow-md`}
    >
      {/* Clickable image + info area */}
      <button
        type="button"
        onClick={onViewDetail}
        className="text-left w-full focus:outline-none"
        aria-label={`View details for ${product.name}`}
      >
        <div className="relative mb-2">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-24 object-cover rounded-lg bg-cream-100"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "https://placehold.co/120x96/f5f0e8/2d5a27?text=" +
                encodeURIComponent(product.name[0]);
            }}
          />
          {isOutOfStock && (
            <div className="absolute inset-0 bg-gray-200/70 rounded-lg flex items-center justify-center">
              <span className="text-xs font-bold text-gray-600 bg-white px-2 py-0.5 rounded-full">
                Out of Stock
              </span>
            </div>
          )}
          {product.categories.length > 0 && (
            <span className="absolute top-1 left-1 bg-saffron-500/90 text-white text-xs px-1.5 py-0.5 rounded-full font-medium">
              {product.categories[0]}
            </span>
          )}
        </div>
        <p className="text-xs font-semibold text-deep-green font-poppins line-clamp-2 mb-1">
          {product.name}
        </p>
        <p className="text-xs text-gray-500 mb-2">
          {product.weight} {product.weightUnit}
        </p>
      </button>

      {/* Price + cart controls */}
      <div className="flex items-center justify-between mt-auto">
        <span className="text-sm font-bold text-saffron-600">
          ₹{Number(product.priceAmount)}
        </span>
        {isOutOfStock ? (
          <span className="text-xs text-gray-400">Unavailable</span>
        ) : cartQuantity === 0 ? (
          <button
            type="button"
            onClick={onAdd}
            className="bg-saffron-500 hover:bg-saffron-600 text-white rounded-full w-7 h-7 flex items-center justify-center transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        ) : (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onDecrement}
              className="bg-saffron-100 hover:bg-saffron-200 text-saffron-700 rounded-full w-6 h-6 flex items-center justify-center transition-colors"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="text-sm font-bold text-deep-green w-5 text-center">
              {cartQuantity}
            </span>
            <button
              type="button"
              onClick={onIncrement}
              className="bg-saffron-500 hover:bg-saffron-600 text-white rounded-full w-6 h-6 flex items-center justify-center transition-colors"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

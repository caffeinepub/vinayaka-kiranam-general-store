import { Search, X } from "lucide-react";
import { useProducts } from "../../hooks/useQueries";
import { Product } from "../../backend";
import { useCart } from "../../context/CartContext";
import MiniProductCard from "./MiniProductCard";
import { SEED_PRODUCTS } from "../../data/seedProducts";

interface ProductSearchProps {
  query: string;
  onQueryChange: (q: string) => void;
  onAddToCart?: (product: Product) => void;
}

export default function ProductSearch({
  query,
  onQueryChange,
}: ProductSearchProps) {
  const { data: backendProducts = [], isLoading } = useProducts();
  const { addToCart, items, updateQuantity, removeFromCart } = useCart();

  // Merge backend products with seed products for search
  const products = [...backendProducts, ...SEED_PRODUCTS];

  const filtered =
    query.trim().length > 0
      ? products.filter((p) =>
          p.name.toLowerCase().includes(query.trim().toLowerCase())
        )
      : [];

  return (
    <div className="mb-6">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search groceries..."
          className="w-full pl-10 pr-10 py-3 rounded-xl border-2 border-cream-300 bg-white focus:outline-none focus:border-saffron-400 font-inter text-deep-green placeholder:text-gray-400 shadow-sm"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {query.trim().length > 0 && (
        <div className="mt-4">
          {isLoading ? (
            <div className="text-center py-8 text-gray-500">Searching...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No products found for "{query}"
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-500 mb-3">
                {filtered.length} result{filtered.length !== 1 ? "s" : ""} for "
                {query}"
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {filtered.map((product) => {
                  const cartItem = items.find(
                    (i) => i.product.id === product.id
                  );
                  return (
                    <MiniProductCard
                      key={product.id}
                      product={product}
                      cartQuantity={cartItem?.quantity ?? 0}
                      onAdd={() => addToCart(product)}
                      onIncrement={() =>
                        updateQuantity(
                          product.id,
                          (cartItem?.quantity ?? 0) + 1
                        )
                      }
                      onDecrement={() =>
                        updateQuantity(
                          product.id,
                          (cartItem?.quantity ?? 0) - 1
                        )
                      }
                      onRemove={() => removeFromCart(product.id)}
                    />
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

import { useState } from "react";
import { useProducts } from "../../hooks/useQueries";
import { useCart } from "../../context/CartContext";
import MiniProductCard from "./MiniProductCard";
import ProductDetailModal from "./ProductDetailModal";
import ProductSearch from "./ProductSearch";
import { ShoppingCart } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import BackButton from "../common/BackButton";
import type { Product } from "../../backend";
import { SEED_PRODUCTS } from "../../data/seedProducts";

const CATEGORY_LABELS: Record<string, string> = {
  Fruits: "Fruits",
  Vegetables: "Vegetables",
  Dairy: "Dairy",
  Bakery: "Bakery",
  Beverages: "Beverages",
  Snacks: "Snacks",
  Groceries: "Groceries",
  Household: "Household",
  "Personal Care": "Personal Care",
};

interface CategoryProductListingProps {
  categoryId: string;
  onBack: () => void;
  onViewCart: () => void;
}

export default function CategoryProductListing({
  categoryId,
  onBack,
  onViewCart,
}: CategoryProductListingProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const { data: allProducts = [], isLoading, isError } = useProducts();
  const { addToCart, items, updateQuantity, removeFromCart } = useCart();

  const categoryLabel = CATEGORY_LABELS[categoryId] ?? categoryId;

  // Merge backend products with seed products, then filter by category
  const merged = [...allProducts, ...SEED_PRODUCTS];
  const categoryProducts = merged.filter((p) =>
    p.categories.includes(categoryId)
  );

  const getCartItem = (productId: string) =>
    items.find((i) => i.product.id === productId);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          cartQuantity={getCartItem(selectedProduct.id)?.quantity ?? 0}
          onClose={() => setSelectedProduct(null)}
          onAdd={() => addToCart(selectedProduct)}
          onIncrement={() =>
            updateQuantity(
              selectedProduct.id,
              (getCartItem(selectedProduct.id)?.quantity ?? 0) + 1
            )
          }
          onDecrement={() =>
            updateQuantity(
              selectedProduct.id,
              (getCartItem(selectedProduct.id)?.quantity ?? 0) - 1
            )
          }
        />
      )}
      <div className="mb-4">
        <BackButton onClick={onBack} />
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="font-poppins font-bold text-xl text-deep-green">
          {categoryLabel}
        </h2>
        <button
          type="button"
          onClick={onViewCart}
          className="flex items-center gap-1.5 text-sm text-saffron-600 font-semibold hover:text-saffron-700"
        >
          <ShoppingCart className="w-4 h-4" />
          View Cart
        </button>
      </div>

      <ProductSearch
        query={searchQuery}
        onQueryChange={setSearchQuery}
      />

      {!searchQuery && (
        <>
          {isLoading && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {["s1","s2","s3","s4","s5","s6","s7","s8"].map((sk) => (
                <div key={sk} className="bg-white rounded-xl p-3 border-2 border-cream-200">
                  <Skeleton className="w-full h-24 rounded-lg mb-2" />
                  <Skeleton className="h-4 w-3/4 mb-1" />
                  <Skeleton className="h-3 w-1/2 mb-2" />
                  <Skeleton className="h-6 w-full" />
                </div>
              ))}
            </div>
          )}

          {isError && (
            <div className="text-center py-12 text-red-500">
              Failed to load products. Please try again.
            </div>
          )}

          {!isLoading && categoryProducts.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg font-medium mb-2">No products found</p>
              <p className="text-sm">
                No products available in this category yet.
              </p>
            </div>
          )}

          {!isLoading && categoryProducts.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {categoryProducts.map((product) => {
                const cartItem = items.find((i) => i.product.id === product.id);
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
                    onViewDetail={() => setSelectedProduct(product)}
                  />
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

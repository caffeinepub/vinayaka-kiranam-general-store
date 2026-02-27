import { useState } from "react";
import ProductSearch from "./ProductSearch";
import { useCart } from "../../context/CartContext";
import BackButton from "../common/BackButton";

interface Category {
  id: string;
  label: string;
  emoji: string;
  color: string;
}

const CATEGORIES: Category[] = [
  {
    id: "Fruits",
    label: "Fruits",
    emoji: "🍎",
    color: "bg-red-50 border-red-200",
  },
  {
    id: "Vegetables",
    label: "Vegetables",
    emoji: "🥦",
    color: "bg-green-50 border-green-200",
  },
  {
    id: "Dairy",
    label: "Dairy",
    emoji: "🥛",
    color: "bg-blue-50 border-blue-200",
  },
  {
    id: "Bakery",
    label: "Bakery",
    emoji: "🍞",
    color: "bg-amber-50 border-amber-200",
  },
  {
    id: "Beverages",
    label: "Beverages",
    emoji: "🥤",
    color: "bg-cyan-50 border-cyan-200",
  },
  {
    id: "Snacks",
    label: "Snacks",
    emoji: "🍿",
    color: "bg-orange-50 border-orange-200",
  },
  {
    id: "Groceries",
    label: "Groceries",
    emoji: "🛒",
    color: "bg-yellow-50 border-yellow-200",
  },
  {
    id: "Household",
    label: "Household",
    emoji: "🏠",
    color: "bg-purple-50 border-purple-200",
  },
  {
    id: "Personal Care",
    label: "Personal Care",
    emoji: "🧴",
    color: "bg-pink-50 border-pink-200",
  },
];

interface CategoryBrowserProps {
  onCategorySelect: (categoryId: string) => void;
  onBack?: () => void;
}

export default function CategoryBrowser({
  onCategorySelect,
  onBack,
}: CategoryBrowserProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const { addToCart } = useCart();

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {onBack && (
        <div className="mb-4">
          <BackButton onClick={onBack} />
        </div>
      )}

      <ProductSearch
        query={searchQuery}
        onQueryChange={setSearchQuery}
        onAddToCart={addToCart}
      />

      {!searchQuery && (
        <>
          <h2 className="font-poppins font-bold text-xl text-deep-green mb-4">
            Shop by Category
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategorySelect(cat.id)}
                className={`${cat.color} border-2 rounded-2xl p-4 flex flex-col items-center gap-3 hover:shadow-md transition-all hover:scale-105 active:scale-95`}
              >
                <span className="text-4xl" role="img" aria-label={cat.label}>
                  {cat.emoji}
                </span>
                <span className="text-sm font-semibold text-deep-green font-poppins text-center leading-tight">
                  {cat.label}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

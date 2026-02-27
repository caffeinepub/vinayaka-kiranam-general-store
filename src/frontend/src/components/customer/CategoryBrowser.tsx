import { useState } from "react";
import ProductSearch from "./ProductSearch";
import { useCart } from "../../context/CartContext";
import BackButton from "../common/BackButton";

interface Category {
  id: string;
  label: string;
  image: string;
  color: string;
}

const CATEGORIES: Category[] = [
  {
    id: "fruits-vegetables",
    label: "Fruits & Vegetables",
    image: "/assets/generated/category-produce.dim_128x128.png",
    color: "bg-green-50 border-green-200",
  },
  {
    id: "dairy",
    label: "Dairy",
    image: "/assets/generated/category-dairy.dim_128x128.png",
    color: "bg-blue-50 border-blue-200",
  },
  {
    id: "bakery",
    label: "Bakery",
    image: "/assets/generated/category-bakery.dim_128x128.png",
    color: "bg-amber-50 border-amber-200",
  },
  {
    id: "beverages",
    label: "Beverages",
    image: "/assets/generated/category-beverages.dim_128x128.png",
    color: "bg-cyan-50 border-cyan-200",
  },
  {
    id: "meat",
    label: "Meat & Seafood",
    image: "/assets/generated/category-meat.dim_128x128.png",
    color: "bg-red-50 border-red-200",
  },
  {
    id: "snacks",
    label: "Snacks",
    image: "/assets/generated/category-snacks.dim_128x128.png",
    color: "bg-orange-50 border-orange-200",
  },
  {
    id: "frozen",
    label: "Frozen Foods",
    image: "/assets/generated/category-frozen.dim_128x128.png",
    color: "bg-indigo-50 border-indigo-200",
  },
  {
    id: "household",
    label: "Household",
    image: "/assets/generated/category-household.dim_128x128.png",
    color: "bg-purple-50 border-purple-200",
  },
  {
    id: "cleaning",
    label: "Cleaning",
    image: "/assets/generated/category-household.dim_128x128.png",
    color: "bg-teal-50 border-teal-200",
  },
  {
    id: "kitchen",
    label: "Kitchen Essentials",
    image: "/assets/generated/category-produce.dim_128x128.png",
    color: "bg-yellow-50 border-yellow-200",
  },
  {
    id: "toiletries",
    label: "Toiletries",
    image: "/assets/generated/category-household.dim_128x128.png",
    color: "bg-pink-50 border-pink-200",
  },
  {
    id: "personalcare",
    label: "Personal Care",
    image: "/assets/generated/category-household.dim_128x128.png",
    color: "bg-rose-50 border-rose-200",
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
                <img
                  src={cat.image}
                  alt={cat.label}
                  className="w-16 h-16 object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "https://placehold.co/64x64/f5f0e8/2d5a27?text=" +
                      encodeURIComponent(cat.label[0]);
                  }}
                />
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

import { ShoppingBag, Search, Tag } from "lucide-react";
import BackButton from "../common/BackButton";
import { useStoreSettings } from "../../context/StoreSettingsContext";

interface CustomerHomeProps {
  onBrowseCategories: () => void;
  onViewCart: () => void;
  onBack?: () => void;
}

export default function CustomerHome({
  onBrowseCategories,
  onBack,
}: CustomerHomeProps) {
  const { bannerUrl } = useStoreSettings();
  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* Back Button */}
      {onBack && (
        <div className="mb-4">
          <BackButton onClick={onBack} />
        </div>
      )}

      {/* Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden mb-8 shadow-card">
        <img
          src={bannerUrl}
          alt="Fresh Groceries"
          className="w-full h-48 sm:h-64 object-cover"
          onError={(e) => { (e.target as HTMLImageElement).src = '/assets/generated/hero-grocery.dim_1200x400.png'; }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-deep-green/80 to-transparent flex items-center px-8">
          <div>
            <h1 className="font-poppins font-bold text-2xl sm:text-3xl text-cream-50 mb-2">
              Fresh Groceries
            </h1>
            <p className="text-cream-200 text-sm sm:text-base mb-4">
              Quality products at your fingertips
            </p>
            <button
              type="button"
              onClick={onBrowseCategories}
              className="bg-saffron-500 hover:bg-saffron-600 text-white font-semibold px-6 py-2.5 rounded-full transition-colors shadow-md"
            >
              Shop Now
            </button>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <button
          type="button"
          onClick={onBrowseCategories}
          className="bg-white rounded-xl p-4 shadow-card flex flex-col items-center gap-2 hover:shadow-md transition-shadow border border-cream-200"
        >
          <div className="w-12 h-12 bg-saffron-100 rounded-full flex items-center justify-center">
            <ShoppingBag className="w-6 h-6 text-saffron-600" />
          </div>
          <span className="text-sm font-medium text-deep-green font-poppins">
            Browse
          </span>
        </button>
        <button
          type="button"
          onClick={onBrowseCategories}
          className="bg-white rounded-xl p-4 shadow-card flex flex-col items-center gap-2 hover:shadow-md transition-shadow border border-cream-200"
        >
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
            <Search className="w-6 h-6 text-deep-green" />
          </div>
          <span className="text-sm font-medium text-deep-green font-poppins">
            Search
          </span>
        </button>
        <button
          type="button"
          onClick={onBrowseCategories}
          className="bg-white rounded-xl p-4 shadow-card flex flex-col items-center gap-2 hover:shadow-md transition-shadow border border-cream-200"
        >
          <div className="w-12 h-12 bg-saffron-100 rounded-full flex items-center justify-center">
            <Tag className="w-6 h-6 text-saffron-600" />
          </div>
          <span className="text-sm font-medium text-deep-green font-poppins">
            Offers
          </span>
        </button>
      </div>

      {/* CTA */}
      <div className="bg-deep-green rounded-2xl p-6 text-center text-cream-50">
        <h2 className="font-poppins font-bold text-xl mb-2">
          Ready to shop?
        </h2>
        <p className="text-cream-300 text-sm mb-4">
          Explore our wide range of fresh groceries and household essentials.
        </p>
        <button
          type="button"
          onClick={onBrowseCategories}
          className="bg-saffron-500 hover:bg-saffron-600 text-white font-semibold px-8 py-3 rounded-full transition-colors"
        >
          Browse Categories
        </button>
      </div>
    </div>
  );
}

import { ShoppingCart, ChevronLeft, Store } from "lucide-react";

interface CustomerHeaderProps {
  cartCount: number;
  onCartClick: () => void;
  onLogoClick: () => void;
  onBack?: () => void;
}

export default function CustomerHeader({
  cartCount,
  onCartClick,
  onLogoClick,
  onBack,
}: CustomerHeaderProps) {
  return (
    <header className="bg-deep-green text-cream-50 shadow-md sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="p-1.5 rounded-lg hover:bg-deep-green-700 transition-colors"
              aria-label="Go back"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          <button
            type="button"
            onClick={onLogoClick}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <img
              src="/assets/generated/store-logo.dim_256x256.png"
              alt="Store Logo"
              className="w-8 h-8 rounded-full object-cover"
            />
            <span className="font-poppins font-bold text-lg text-saffron-300">
              Vinayaka Kiranam
            </span>
          </button>
        </div>
        <button
          type="button"
          onClick={onCartClick}
          className="relative p-2 rounded-full hover:bg-deep-green-700 transition-colors"
          aria-label="View cart"
        >
          <ShoppingCart className="w-6 h-6" />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-saffron-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
              {cartCount > 99 ? "99+" : cartCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}

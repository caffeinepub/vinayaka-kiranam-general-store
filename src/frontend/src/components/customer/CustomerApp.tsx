import { useState } from "react";
import CustomerHome from "./CustomerHome";
import CategoryBrowser from "./CategoryBrowser";
import CategoryProductListing from "./CategoryProductListing";
import Cart from "../cart/Cart";
import Checkout from "../checkout/Checkout";
import OrderConfirmed from "../checkout/OrderConfirmed";
import CustomerHeader from "./CustomerHeader";
import { useCart } from "../../context/CartContext";
import { CartItem } from "../../context/CartContext";

type CustomerView =
  | "home"
  | "categories"
  | "category-products"
  | "cart"
  | "checkout"
  | "order-confirmed";

interface CustomerAppProps {
  onBack: () => void;
}

export default function CustomerApp({ onBack }: CustomerAppProps) {
  const [view, setView] = useState<CustomerView>("home");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [confirmedOrderId, setConfirmedOrderId] = useState<string>("");
  const [confirmedItems, setConfirmedItems] = useState<CartItem[]>([]);
  const { totalItems } = useCart();

  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setView("category-products");
  };

  const handleOrderConfirmed = (orderId: string, items: CartItem[]) => {
    setConfirmedOrderId(orderId);
    setConfirmedItems(items);
    setView("order-confirmed");
  };

  const handleBack = () => {
    if (view === "home") {
      onBack();
    } else if (view === "categories") {
      setView("home");
    } else if (view === "category-products") {
      setView("categories");
    } else if (view === "cart") {
      setView("categories");
    } else if (view === "checkout") {
      setView("cart");
    } else if (view === "order-confirmed") {
      setView("home");
    }
  };

  return (
    <div className="min-h-screen bg-saffron-50 flex flex-col">
      <CustomerHeader
        cartCount={totalItems}
        onCartClick={() => setView("cart")}
        onLogoClick={() => setView("home")}
        onBack={view !== "home" ? handleBack : undefined}
      />
      <main className="flex-1">
        {view === "home" && (
          <CustomerHome
            onBrowseCategories={() => setView("categories")}
            onViewCart={() => setView("cart")}
            onBack={onBack}
          />
        )}
        {view === "categories" && (
          <CategoryBrowser
            onCategorySelect={handleCategorySelect}
            onBack={() => setView("home")}
          />
        )}
        {view === "category-products" && (
          <CategoryProductListing
            categoryId={selectedCategory}
            onBack={() => setView("categories")}
            onViewCart={() => setView("cart")}
          />
        )}
        {view === "cart" && (
          <Cart
            onCheckout={() => setView("checkout")}
            onContinueShopping={() => setView("categories")}
          />
        )}
        {view === "checkout" && (
          <Checkout
            onOrderConfirmed={handleOrderConfirmed}
            onBack={() => setView("cart")}
          />
        )}
        {view === "order-confirmed" && (
          <OrderConfirmed
            orderId={confirmedOrderId}
            items={confirmedItems}
            onContinueShopping={() => setView("categories")}
          />
        )}
      </main>
      <footer className="bg-deep-green text-cream-100 py-4 text-center text-sm">
        <p>
          Built with{" "}
          <span className="text-saffron-400">♥</span>{" "}
          using{" "}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-saffron-300"
          >
            caffeine.ai
          </a>{" "}
          &copy; {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
}

import { useState } from "react";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { useQueryClient } from "@tanstack/react-query";
import LoginPage from "../auth/LoginPage";
import AdminDashboard from "./AdminDashboard";
import ProductManagement from "./ProductManagement";
import OrderManagement from "./OrderManagement";
import Analytics from "./Analytics";
import AppSettings from "./AppSettings";

type AdminView =
  | "login"
  | "dashboard"
  | "products"
  | "orders"
  | "analytics"
  | "settings";

interface AdminAppProps {
  onBack: () => void;
}

export default function AdminApp({ onBack }: AdminAppProps) {
  const { identity, clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const [view, setView] = useState<AdminView>("login");

  const isAuthenticated = !!identity;

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
    setView("login");
    onBack();
  };

  if (!isAuthenticated || view === "login") {
    return (
      <LoginPage
        role="store-manager"
        onLoginSuccess={() => setView("dashboard")}
        onBack={onBack}
      />
    );
  }

  const navItems: { id: AdminView; label: string }[] = [
    { id: "dashboard", label: "Dashboard" },
    { id: "orders", label: "Orders" },
    { id: "products", label: "Products" },
    { id: "analytics", label: "Analytics" },
    { id: "settings", label: "Settings" },
  ];

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      {/* Top Nav */}
      <header className="bg-deep-green text-white shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/assets/generated/store-logo.dim_256x256.png"
              alt="Store Logo"
              className="w-9 h-9 rounded-full object-cover border-2 border-saffron"
            />
            <div>
              <span className="font-bold text-lg tracking-tight font-poppins">Vinayaka Kiranam</span>
              <span className="ml-2 text-xs bg-saffron text-white px-2 py-0.5 rounded-full font-medium">
                Store Manager
              </span>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => setView(item.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  view === item.id
                    ? "bg-saffron text-white"
                    : "text-green-100 hover:bg-green-700 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 rounded-lg text-sm font-medium text-green-100 hover:bg-red-700 hover:text-white transition-colors ml-2"
            >
              Logout
            </button>
          </nav>
        </div>
        {/* Mobile Nav */}
        <div className="md:hidden flex overflow-x-auto gap-1 px-4 pb-2">
          {navItems.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => setView(item.id)}
              className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                view === item.id
                  ? "bg-saffron text-white"
                  : "text-green-100 hover:bg-green-700"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full">
        {view === "dashboard" && (
          <AdminDashboard
            onNavigate={(v) => setView(v as AdminView)}
            onBack={onBack}
          />
        )}
        {view === "products" && (
          <ProductManagement onBack={() => setView("dashboard")} />
        )}
        {view === "orders" && (
          <OrderManagement onBack={() => setView("dashboard")} />
        )}
        {view === "analytics" && (
          <Analytics onBack={() => setView("dashboard")} />
        )}
        {view === "settings" && (
          <AppSettings onNavigate={(v) => setView(v as AdminView)} onBack={() => setView("dashboard")} />
        )}
      </main>

      <footer className="py-4 text-center text-xs text-gray-400 border-t border-gray-100 bg-white">
        © {new Date().getFullYear()} Vinayaka Kiranam & General Store · Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-saffron hover:underline font-medium"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}

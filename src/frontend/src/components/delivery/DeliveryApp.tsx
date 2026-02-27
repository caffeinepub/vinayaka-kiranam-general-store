import { useState } from "react";
import DeliveryPartnerHome from "./DeliveryPartnerHome";
import DeliveryPartnerDashboard from "./DeliveryPartnerDashboard";
import EarningsDashboard from "./EarningsDashboard";

type DeliveryView = "home" | "deliveries" | "earnings";

interface DeliveryAppProps {
  onBack: () => void;
}

export default function DeliveryApp({ onBack }: DeliveryAppProps) {
  const [view, setView] = useState<DeliveryView>("home");

  const navItems: { id: DeliveryView; label: string }[] = [
    { id: "home", label: "Home" },
    { id: "deliveries", label: "Deliveries" },
    { id: "earnings", label: "Earnings" },
  ];

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <header className="bg-deep-green text-white shadow-md sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/assets/generated/vk-logo-transparent.dim_200x200.png"
              alt="Vinayaka Kiranam"
              className="w-9 h-9 object-contain"
            />
            <div>
              <span className="font-bold text-lg tracking-tight font-poppins">Vinayaka Kiranam</span>
              <span className="ml-2 text-xs bg-saffron text-white px-2 py-0.5 rounded-full font-medium">
                Delivery Partner
              </span>
            </div>
          </div>
          <nav className="flex items-center gap-1">
            {navItems.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => setView(item.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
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
              onClick={onBack}
              className="px-3 py-1.5 rounded-lg text-sm font-medium text-green-100 hover:bg-red-700 hover:text-white transition-colors ml-1"
            >
              ← Back
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full">
        {view === "home" && (
          <DeliveryPartnerHome
            onNavigate={(page) => setView(page as DeliveryView)}
            onBack={onBack}
          />
        )}
        {view === "deliveries" && (
          <DeliveryPartnerDashboard
            onBack={() => setView("home")}
          />
        )}
        {view === "earnings" && (
          <EarningsDashboard
            onBack={() => setView("home")}
          />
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

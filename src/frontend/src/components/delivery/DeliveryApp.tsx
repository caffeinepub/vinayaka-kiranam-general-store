import { useState } from "react";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { useQueryClient } from "@tanstack/react-query";
import { useGetCallerUserProfile, useGetDeliveryPartners } from "../../hooks/useQueries";
import LoginPage from "../auth/LoginPage";
import DeliveryPartnerHome from "./DeliveryPartnerHome";
import DeliveryPartnerDashboard from "./DeliveryPartnerDashboard";
import EarningsDashboard from "./EarningsDashboard";

type DeliveryView = "login" | "home" | "deliveries" | "earnings";

interface DeliveryAppProps {
  onBack: () => void;
}

export default function DeliveryApp({ onBack }: DeliveryAppProps) {
  const { identity, clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const [view, setView] = useState<DeliveryView>("login");

  const isAuthenticated = !!identity;

  const { data: userProfile } = useGetCallerUserProfile();
  const { data: partners } = useGetDeliveryPartners();

  const partnerName = userProfile?.name;
  const matchedPartner = partners?.find(
    (p) => partnerName && p.name.toLowerCase() === partnerName.toLowerCase()
  );
  const partnerId = matchedPartner?.id;

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
    setView("login");
    onBack();
  };

  if (!isAuthenticated || view === "login") {
    return (
      <LoginPage
        role="delivery-partner"
        onLoginSuccess={() => setView("home")}
        onBack={onBack}
      />
    );
  }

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
              src="/assets/generated/delivery-partner.dim_400x400.png"
              alt="Delivery"
              className="w-9 h-9 rounded-full object-cover border-2 border-saffron"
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
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg text-sm font-medium text-green-100 hover:bg-red-700 hover:text-white transition-colors ml-1"
            >
              Logout
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full">
        {view === "home" && (
          <DeliveryPartnerHome
            onNavigate={(page) => setView(page as DeliveryView)}
            partnerName={partnerName}
            partnerId={partnerId}
            onBack={onBack}
          />
        )}
        {view === "deliveries" && (
          <DeliveryPartnerDashboard
            partnerId={partnerId}
            onBack={() => setView("home")}
          />
        )}
        {view === "earnings" && (
          <EarningsDashboard
            partnerId={partnerId}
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

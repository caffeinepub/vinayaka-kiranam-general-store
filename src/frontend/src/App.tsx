import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { CartProvider } from "./context/CartContext";
import { StoreSettingsProvider } from "./context/StoreSettingsContext";
import RoleSelection from "./components/RoleSelection";
import CustomerApp from "./components/customer/CustomerApp";
import AdminApp from "./components/admin/AdminApp";
import DeliveryApp from "./components/delivery/DeliveryApp";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 1000 * 60 * 2, retry: 1 },
  },
});

type AppRole = "selection" | "customer" | "admin" | "delivery";

function AppContent() {
  const [role, setRole] = useState<AppRole>("selection");

  return (
    <>
      {role === "selection" && (
        <RoleSelection
          onSelectCustomer={() => setRole("customer")}
          onSelectAdmin={() => setRole("admin")}
          onSelectDelivery={() => setRole("delivery")}
        />
      )}
      {role === "customer" && (
        <CustomerApp onBack={() => setRole("selection")} />
      )}
      {role === "admin" && (
        <AdminApp onBack={() => setRole("selection")} />
      )}
      {role === "delivery" && (
        <DeliveryApp onBack={() => setRole("selection")} />
      )}
    </>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <StoreSettingsProvider>
        <CartProvider>
          <AppContent />
        </CartProvider>
      </StoreSettingsProvider>
    </QueryClientProvider>
  );
}

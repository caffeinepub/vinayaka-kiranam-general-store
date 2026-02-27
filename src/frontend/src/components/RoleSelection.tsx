import { ShoppingCart, Store, Truck } from "lucide-react";

interface RoleSelectionProps {
  onSelectCustomer: () => void;
  onSelectAdmin: () => void;
  onSelectDelivery: () => void;
}

export default function RoleSelection({
  onSelectCustomer,
  onSelectAdmin,
  onSelectDelivery,
}: RoleSelectionProps) {
  return (
    <div className="min-h-screen bg-saffron-50 flex flex-col">
      {/* Header */}
      <header className="bg-deep-green text-cream-50 py-4 px-6 flex items-center gap-3 shadow-md">
        <img
          src="/assets/generated/vk-logo-transparent.dim_200x200.png"
          alt="Store Logo"
          className="w-10 h-10 object-contain"
        />
        <div>
          <h1 className="font-poppins font-bold text-xl text-saffron-300">
            Vinayaka Kiranam
          </h1>
          <p className="text-cream-300 text-xs">Your Neighbourhood Store</p>
        </div>
      </header>

      {/* Hero */}
      <div className="relative">
        <img
          src="/assets/generated/vk-store-banner.dim_800x300.jpg"
          alt="Store Banner"
          className="w-full h-40 sm:h-56 object-cover"
        />
        <div className="absolute inset-0 bg-deep-green/50 flex items-center justify-center">
          <h2 className="font-poppins font-bold text-2xl sm:text-3xl text-cream-50 text-center px-4">
            Welcome to Vinayaka Kiranam
          </h2>
        </div>
      </div>

      {/* Role Cards */}
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-10">
        <p className="text-center text-gray-600 mb-8 font-inter">
          Please select your role to continue
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <button
            type="button"
            onClick={onSelectCustomer}
            className="bg-white border-2 border-saffron-300 rounded-2xl p-6 flex flex-col items-center gap-4 hover:shadow-lg hover:border-saffron-500 transition-all group"
          >
            <div className="w-16 h-16 bg-saffron-100 rounded-full flex items-center justify-center group-hover:bg-saffron-200 transition-colors">
              <ShoppingCart className="w-8 h-8 text-saffron-600" />
            </div>
            <div className="text-center">
              <h3 className="font-poppins font-bold text-deep-green text-lg">
                Customer
              </h3>
              <p className="text-gray-500 text-sm mt-1">
                Browse and order groceries
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onSelectAdmin}
            className="bg-white border-2 border-deep-green/30 rounded-2xl p-6 flex flex-col items-center gap-4 hover:shadow-lg hover:border-deep-green transition-all group"
          >
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center group-hover:bg-green-200 transition-colors">
              <Store className="w-8 h-8 text-deep-green" />
            </div>
            <div className="text-center">
              <h3 className="font-poppins font-bold text-deep-green text-lg">
                Store Manager
              </h3>
              <p className="text-gray-500 text-sm mt-1">
                Manage products & orders
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onSelectDelivery}
            className="bg-white border-2 border-cream-300 rounded-2xl p-6 flex flex-col items-center gap-4 hover:shadow-lg hover:border-saffron-400 transition-all group"
          >
            <div className="w-16 h-16 bg-cream-100 rounded-full flex items-center justify-center group-hover:bg-cream-200 transition-colors">
              <Truck className="w-8 h-8 text-saffron-600" />
            </div>
            <div className="text-center">
              <h3 className="font-poppins font-bold text-deep-green text-lg">
                Delivery Partner
              </h3>
              <p className="text-gray-500 text-sm mt-1">
                Manage your deliveries
              </p>
            </div>
          </button>
        </div>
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

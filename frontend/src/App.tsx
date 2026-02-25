import React, { useState, useCallback } from 'react';
import { CartProvider } from './contexts/CartContext';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile, useIsCallerAdmin } from './hooks/useQueries';
import { Toaster } from '@/components/ui/sonner';

import LoginPage from './components/auth/LoginPage';
import ProfileSetup from './components/auth/ProfileSetup';
import Header from './components/layout/Header';
import CustomerHome from './components/customer/CustomerHome';
import Cart from './components/cart/Cart';
import Checkout from './components/checkout/Checkout';
import OrderHistory from './components/orders/OrderHistory';
import OrderTracking from './components/orders/OrderTracking';
import DeliveryPartnerHome from './components/delivery/DeliveryPartnerHome';
import DeliveryPartnerDashboard from './components/delivery/DeliveryPartnerDashboard';
import EarningsDashboard from './components/delivery/EarningsDashboard';
import AdminDashboard from './components/admin/AdminDashboard';
import ProductManagement from './components/admin/ProductManagement';
import OrderManagement from './components/admin/OrderManagement';
import AppSettings from './components/admin/AppSettings';

type PageParams = Record<string, string>;

function AppContent() {
  const { identity, isInitializing } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const { data: userProfile, isLoading: profileLoading, isFetched: profileFetched } = useGetCallerUserProfile();
  const { data: isAdmin } = useIsCallerAdmin();

  const [currentPage, setCurrentPage] = useState('home');
  const [pageParams, setPageParams] = useState<PageParams>({});

  const handleNavigate = useCallback((page: string, params?: PageParams) => {
    setCurrentPage(page);
    setPageParams(params || {});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Show loading while initializing
  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-3">
          <img
            src="/assets/generated/store-logo.dim_256x256.png"
            alt="Loading"
            className="w-16 h-16 rounded-2xl mx-auto animate-pulse object-cover"
          />
          <p className="text-muted-foreground text-sm font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  // Not authenticated → show login
  if (!isAuthenticated) {
    return <LoginPage />;
  }

  // Authenticated but profile not yet fetched → loading
  if (profileLoading && !profileFetched) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-3">
          <img
            src="/assets/generated/store-logo.dim_256x256.png"
            alt="Loading"
            className="w-16 h-16 rounded-2xl mx-auto animate-pulse object-cover"
          />
          <p className="text-muted-foreground text-sm font-medium">Setting up your account...</p>
        </div>
      </div>
    );
  }

  // Profile setup needed
  const showProfileSetup = isAuthenticated && !profileLoading && profileFetched && userProfile === null;

  const isDeliveryPartner = userProfile?.role === 'delivery_partner';

  const renderPage = () => {
    // Admin pages
    if (isAdmin) {
      switch (currentPage) {
        case 'admin-products': return <ProductManagement onNavigate={handleNavigate} />;
        case 'admin-orders': return <OrderManagement />;
        case 'admin-settings': return <AppSettings />;
        default: return <AdminDashboard onNavigate={handleNavigate} />;
      }
    }

    // Delivery partner pages
    if (isDeliveryPartner) {
      switch (currentPage) {
        case 'delivery-dashboard': return <DeliveryPartnerDashboard />;
        case 'delivery-earnings': return <EarningsDashboard />;
        default: return <DeliveryPartnerHome onNavigate={handleNavigate} />;
      }
    }

    // Customer pages
    switch (currentPage) {
      case 'cart': return <Cart onNavigate={handleNavigate} />;
      case 'checkout': return <Checkout onNavigate={handleNavigate} />;
      case 'orders': return <OrderHistory onNavigate={handleNavigate} />;
      case 'track-order':
        return pageParams.orderId
          ? <OrderTracking orderId={pageParams.orderId} onNavigate={handleNavigate} />
          : <OrderHistory onNavigate={handleNavigate} />;
      default: return <CustomerHome onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header currentPage={currentPage} onNavigate={handleNavigate} />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
        {renderPage()}
      </main>
      <footer className="border-t border-border bg-card mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <img
              src="/assets/generated/store-logo.dim_256x256.png"
              alt="VK Store"
              className="w-7 h-7 rounded-lg object-cover"
            />
            <div>
              <p className="text-sm font-semibold text-foreground">Vinayaka Kiranam & General Store</p>
              <p className="text-xs text-muted-foreground">Fresh groceries, delivered fast</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            © {new Date().getFullYear()} Vinayaka Kiranam. Built with{' '}
            <span className="text-saffron">♥</span> using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'vinayaka-kiranam')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-saffron hover:underline font-medium"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>

      {showProfileSetup && (
        <ProfileSetup
          open={showProfileSetup}
          onComplete={() => {
            // Profile saved, query will auto-refresh
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <CartProvider>
      <AppContent />
      <Toaster />
    </CartProvider>
  );
}

import React, { useState } from 'react';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { useGetCallerUserProfile } from '../../hooks/useQueries';
import { useStoreSettings } from '../../context/StoreSettingsContext';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  User,
  LogOut,
  Menu,
  X,
  Package,
  Settings,
  LayoutDashboard,
  Home,
  Store,
  ShoppingCart,
} from 'lucide-react';

interface HeaderProps {
  currentPage?: string;
  onNavigate: (page: string) => void;
  isStoreManager?: boolean;
}

export default function Header({ currentPage = '', onNavigate, isStoreManager = false }: HeaderProps) {
  const { identity, clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: userProfile } = useGetCallerUserProfile();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAuthenticated = !!identity;
  const isDeliveryPartner = userProfile?.role === 'delivery_partner';
  const { logoUrl } = useStoreSettings();

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
    onNavigate('home');
  };

  const navLinks = isStoreManager
    ? [
        { id: 'store-dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'store-products', label: 'Products', icon: Package },
        { id: 'store-orders', label: 'Orders', icon: ShoppingCart },
        { id: 'store-settings', label: 'Settings', icon: Settings },
      ]
    : isDeliveryPartner
    ? [
        { id: 'delivery-home', label: 'Home', icon: Home },
        { id: 'delivery-dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'delivery-earnings', label: 'Earnings', icon: Package },
      ]
    : [
        { id: 'home', label: 'Shop', icon: Home },
        { id: 'orders', label: 'My Orders', icon: Package },
      ];

  return (
    <header className="sticky top-0 z-50 bg-card border-b border-border shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button
            type="button"
            onClick={() => onNavigate(isStoreManager ? 'store-dashboard' : isDeliveryPartner ? 'delivery-home' : 'home')}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <img
              src={logoUrl}
              alt="Vinayaka Kiranam"
              className="w-9 h-9 object-contain"
              onError={(e) => { (e.target as HTMLImageElement).src = '/assets/generated/vk-logo-transparent.dim_200x200.png'; }}
            />
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-foreground leading-tight">Vinayaka Kiranam</p>
              <p className="text-xs text-muted-foreground font-medium">General Store</p>
            </div>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {isAuthenticated &&
              navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <button
                    type="button"
                    key={link.id}
                    onClick={() => onNavigate(link.id)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      currentPage === link.id
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {link.label}
                  </button>
                );
              })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="w-4 h-4 text-primary" />
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-3 py-2">
                    <p className="text-sm font-semibold">{userProfile?.name || 'User'}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {isStoreManager ? 'Store Manager' : userProfile?.role?.replace('_', ' ') || 'Customer'}
                    </p>
                  </div>
                  <DropdownMenuSeparator />
                  {!isStoreManager && !isDeliveryPartner && (
                    <DropdownMenuItem onClick={() => onNavigate('orders')}>
                      <Package className="w-4 h-4 mr-2" />
                      My Orders
                    </DropdownMenuItem>
                  )}
                  {isStoreManager && (
                    <DropdownMenuItem onClick={() => onNavigate('store-settings')}>
                      <Store className="w-4 h-4 mr-2" />
                      Store Settings
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                onClick={() => onNavigate('login')}
                size="sm"
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Login
              </Button>
            )}

            {/* Mobile Menu Toggle */}
            {isAuthenticated && (
              <button
                type="button"
                className="md:hidden p-2 rounded-lg hover:bg-accent"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && isAuthenticated && (
          <div className="md:hidden border-t border-border py-3 space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <button
                  type="button"
                  key={link.id}
                  onClick={() => {
                    onNavigate(link.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    currentPage === link.id
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {link.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </header>
  );
}

import React, { useState } from 'react';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { useCart } from '../../contexts/CartContext';
import { useGetCallerUserProfile, useIsCallerAdmin } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  ShoppingCart,
  User,
  LogOut,
  Menu,
  X,
  Package,
  Truck,
  Settings,
  LayoutDashboard,
  Home,
  Bell,
} from 'lucide-react';
import NotificationBell from '../notifications/NotificationBell';

interface HeaderProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export default function Header({ currentPage, onNavigate }: HeaderProps) {
  const { identity, clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { itemCount } = useCart();
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: isAdmin } = useIsCallerAdmin();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAuthenticated = !!identity;
  const isDeliveryPartner = userProfile?.role === 'delivery_partner';

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
    onNavigate('home');
  };

  const navLinks = isAdmin
    ? [
        { id: 'admin-dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'admin-products', label: 'Products', icon: Package },
        { id: 'admin-orders', label: 'Orders', icon: ShoppingCart },
        { id: 'admin-settings', label: 'Settings', icon: Settings },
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
            onClick={() => onNavigate(isAdmin ? 'admin-dashboard' : isDeliveryPartner ? 'delivery-home' : 'home')}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <img
              src="/assets/generated/store-logo.dim_256x256.png"
              alt="VK Store"
              className="w-9 h-9 rounded-lg object-cover"
            />
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-foreground leading-tight">Vinayaka Kiranam</p>
              <p className="text-xs text-saffron font-medium">& General Store</p>
            </div>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {isAuthenticated &&
              navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <button
                    key={link.id}
                    onClick={() => onNavigate(link.id)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      currentPage === link.id
                        ? 'bg-saffron-light text-saffron'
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
            {isAuthenticated && !isAdmin && !isDeliveryPartner && (
              <>
                <NotificationBell />
                <button
                  onClick={() => onNavigate('cart')}
                  className="relative p-2 rounded-lg hover:bg-accent transition-colors"
                >
                  <ShoppingCart className="w-5 h-5 text-foreground" />
                  {itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-saffron text-white text-xs rounded-full flex items-center justify-center font-bold">
                      {itemCount > 9 ? '9+' : itemCount}
                    </span>
                  )}
                </button>
              </>
            )}

            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <div className="w-8 h-8 rounded-full bg-saffron-light flex items-center justify-center">
                      <User className="w-4 h-4 text-saffron" />
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-3 py-2">
                    <p className="text-sm font-semibold">{userProfile?.name || 'User'}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {isAdmin ? 'Admin' : userProfile?.role?.replace('_', ' ') || 'Customer'}
                    </p>
                  </div>
                  <DropdownMenuSeparator />
                  {!isAdmin && !isDeliveryPartner && (
                    <DropdownMenuItem onClick={() => onNavigate('orders')}>
                      <Package className="w-4 h-4 mr-2" />
                      My Orders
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
                className="bg-saffron hover:bg-saffron-dark text-white"
              >
                Login
              </Button>
            )}

            {/* Mobile Menu Toggle */}
            {isAuthenticated && (
              <button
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
          <div className="md:hidden border-t border-border py-3 space-y-1 animate-fade-in">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <button
                  key={link.id}
                  onClick={() => {
                    onNavigate(link.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    currentPage === link.id
                      ? 'bg-saffron-light text-saffron'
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

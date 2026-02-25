import React from 'react';
import { useGetCallerUserProfile } from '../../hooks/useQueries';
import ProductCatalog from '../products/ProductCatalog';
import { Badge } from '@/components/ui/badge';
import { Star, Clock, Truck, ShieldCheck } from 'lucide-react';

interface CustomerHomeProps {
  onNavigate: (page: string) => void;
}

export default function CustomerHome({ onNavigate }: CustomerHomeProps) {
  const { data: profile } = useGetCallerUserProfile();

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden">
        <img
          src="/assets/generated/hero-banner.dim_1200x400.png"
          alt="Fresh Groceries"
          className="w-full h-40 sm:h-52 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/60 to-transparent flex items-center px-6">
          <div className="text-white">
            <p className="text-sm font-medium opacity-90">
              Welcome back, {profile?.name?.split(' ')[0] || 'Friend'}! 👋
            </p>
            <h2 className="text-xl sm:text-2xl font-bold mt-1 leading-tight">
              Fresh Groceries,<br />Delivered Fast
            </h2>
            <button
              onClick={() => onNavigate('home')}
              className="mt-3 bg-saffron hover:bg-saffron-dark text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
            >
              Shop Now
            </button>
          </div>
        </div>
      </div>

      {/* Feature Badges */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: Truck, label: 'Fast Delivery', sub: '30-60 min', color: 'text-saffron' },
          { icon: ShieldCheck, label: 'Fresh Quality', sub: '100% Fresh', color: 'text-deep-green' },
          { icon: Clock, label: 'COD Available', sub: 'Pay on delivery', color: 'text-gold' },
        ].map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.label} className="bg-card rounded-xl border border-border p-3 text-center">
              <Icon className={`w-5 h-5 mx-auto mb-1 ${f.color}`} />
              <p className="text-xs font-semibold text-foreground">{f.label}</p>
              <p className="text-xs text-muted-foreground">{f.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Promo Banner */}
      <div className="bg-gradient-to-r from-saffron to-saffron-dark rounded-xl p-4 text-white flex items-center justify-between">
        <div>
          <p className="font-bold text-sm">🎉 Special Offer!</p>
          <p className="text-xs opacity-90 mt-0.5">Free delivery on orders above ₹299</p>
        </div>
        <Badge className="bg-white text-saffron font-bold text-xs">TODAY ONLY</Badge>
      </div>

      {/* Product Catalog */}
      <div>
        <h2 className="text-lg font-bold text-foreground mb-4">Our Products</h2>
        <ProductCatalog />
      </div>
    </div>
  );
}

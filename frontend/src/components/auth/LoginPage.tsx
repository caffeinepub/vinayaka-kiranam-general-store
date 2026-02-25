import React, { useState } from 'react';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, ShoppingBag, Truck, Shield } from 'lucide-react';

export default function LoginPage() {
  const { login, loginStatus, isLoggingIn } = useInternetIdentity();
  const [activeTab, setActiveTab] = useState<'customer' | 'delivery' | 'admin'>('customer');

  const handleLogin = () => {
    login();
  };

  const tabs = [
    { id: 'customer' as const, label: 'Customer', icon: ShoppingBag },
    { id: 'delivery' as const, label: 'Delivery Partner', icon: Truck },
    { id: 'admin' as const, label: 'Admin', icon: Shield },
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-12">
      {/* Hero */}
      <div className="text-center mb-10 animate-fade-in">
        <div className="flex items-center justify-center mb-4">
          <img
            src="/assets/generated/store-logo.dim_256x256.png"
            alt="Vinayaka Kiranam Logo"
            className="w-20 h-20 rounded-2xl shadow-card object-cover"
          />
        </div>
        <h1 className="text-3xl font-bold text-foreground leading-tight">
          Vinayaka Kiranam
        </h1>
        <p className="text-lg font-medium text-saffron mt-1">& General Store</p>
        <p className="text-muted-foreground mt-2 text-sm">
          Fresh groceries delivered to your doorstep
        </p>
      </div>

      {/* Role Tabs */}
      <div className="flex gap-2 mb-6 bg-muted rounded-xl p-1 w-full max-w-sm">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex flex-col items-center gap-1 py-2 px-2 rounded-lg text-xs font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-saffron text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:block">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Login Card */}
      <Card className="w-full max-w-sm shadow-card border-border animate-fade-in">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl">
            {activeTab === 'customer' && 'Customer Login'}
            {activeTab === 'delivery' && 'Delivery Partner Login'}
            {activeTab === 'admin' && 'Admin Login'}
          </CardTitle>
          <CardDescription>
            {activeTab === 'customer' && 'Sign in to browse products and place orders'}
            {activeTab === 'delivery' && 'Sign in to manage deliveries and earnings'}
            {activeTab === 'admin' && 'Sign in to manage the store and orders'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-saffron-light rounded-lg p-3 text-sm text-foreground/80">
            <p className="font-medium mb-1">🔐 Secure Login</p>
            <p>We use Internet Identity for secure, passwordless authentication.</p>
          </div>

          <Button
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="w-full bg-saffron hover:bg-saffron-dark text-white font-semibold py-3 rounded-xl shadow-saffron transition-all"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                <Shield className="w-4 h-4 mr-2" />
                Sign in with Internet Identity
              </>
            )}
          </Button>

          {loginStatus === 'loginError' && (
            <p className="text-destructive text-sm text-center">
              Login failed. Please try again.
            </p>
          )}

          <p className="text-xs text-muted-foreground text-center">
            By signing in, you agree to our terms of service and privacy policy.
          </p>
        </CardContent>
      </Card>

      {/* Features */}
      <div className="mt-10 grid grid-cols-3 gap-4 w-full max-w-sm text-center">
        {[
          { icon: '🛒', label: 'Easy Shopping' },
          { icon: '🚚', label: 'Fast Delivery' },
          { icon: '💰', label: 'COD Available' },
        ].map((f) => (
          <div key={f.label} className="flex flex-col items-center gap-1">
            <span className="text-2xl">{f.icon}</span>
            <span className="text-xs text-muted-foreground font-medium">{f.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

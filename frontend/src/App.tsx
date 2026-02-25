import React, { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useActor } from './hooks/useActor';
import { useGetCallerUserProfile, useSaveCallerUserProfile } from './hooks/useQueries';
import { CartProvider } from './contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Toaster } from '@/components/ui/sonner';

// Pages / Panels
import CustomerHome from './components/customer/CustomerHome';
import AdminDashboard from './components/admin/AdminDashboard';
import ProductManagement from './components/admin/ProductManagement';
import OrderManagement from './components/admin/OrderManagement';
import AppSettings from './components/admin/AppSettings';
import ManageAdmins from './components/admin/ManageAdmins';
import EarningsDashboard from './components/delivery/EarningsDashboard';

// Icons
import {
  ShoppingBag,
  LayoutDashboard,
  Package,
  ClipboardList,
  Settings,
  LogOut,
  Menu,
  X,
  Shield,
  Truck,
  ChevronRight,
  Heart,
  Users,
} from 'lucide-react';

// ── Query Client ──────────────────────────────────────────────────────────────
const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});

// ── Admin Login Modal ─────────────────────────────────────────────────────────
interface AdminLoginModalProps {
  onSuccess: (email: string) => void;
  onCancel: () => void;
}

function AdminLoginModal({ onSuccess, onCancel }: AdminLoginModalProps) {
  const { actor } = useActor();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (!actor) {
      setError('System not ready. Please try again.');
      return;
    }
    setLoading(true);
    try {
      const result = await actor.isAdmin(email.trim().toLowerCase());
      if (result) {
        onSuccess(email.trim().toLowerCase());
      } else {
        setError('Access denied — you are not an authorized admin.');
      }
    } catch {
      setError('Failed to verify admin status. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="flex flex-col items-center mb-6">
          <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mb-3">
            <Shield className="h-7 w-7 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground">Admin Access</h2>
          <p className="text-sm text-muted-foreground mt-1 text-center">
            Enter your admin email address to continue.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="admin-email-input">Email Address</Label>
            <Input
              id="admin-email-input"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              autoFocus
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
              <Shield className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <Button type="button" variant="outline" onClick={onCancel} disabled={loading} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? (
                <>
                  <span className="animate-spin mr-2 h-4 w-4 border-2 border-current border-t-transparent rounded-full inline-block" />
                  Verifying...
                </>
              ) : (
                'Access Admin Panel'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Profile Setup Modal ───────────────────────────────────────────────────────
interface ProfileSetupModalProps {
  onSave: (name: string, mobile: string, role: string) => void;
}

function ProfileSetupModal({ onSave }: ProfileSetupModalProps) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [role, setRole] = useState('customer');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Name is required.'); return; }
    if (!mobile.trim()) { setError('Mobile number is required.'); return; }
    onSave(name.trim(), mobile.trim(), role);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="flex flex-col items-center mb-6">
          <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mb-3">
            <ShoppingBag className="h-7 w-7 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground">Complete Your Profile</h2>
          <p className="text-sm text-muted-foreground mt-1 text-center">
            Tell us a bit about yourself to get started.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="profile-name">Full Name</Label>
            <Input
              id="profile-name"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="profile-mobile">Mobile Number</Label>
            <Input
              id="profile-mobile"
              placeholder="+91 XXXXX XXXXX"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>I am a...</Label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: 'customer', label: 'Customer', icon: ShoppingBag },
                { value: 'delivery_partner', label: 'Delivery Partner', icon: Truck },
              ].map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRole(value)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                    role === value
                      ? 'border-primary bg-primary/5 text-primary'
                      : 'border-border text-muted-foreground hover:border-primary/40'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-sm font-medium">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit" className="w-full">
            Get Started
          </Button>
        </form>
      </div>
    </div>
  );
}

// ── Login Screen ──────────────────────────────────────────────────────────────
function LoginScreen() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoggingIn = loginStatus === 'logging-in';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md text-center space-y-8">
        <div className="flex flex-col items-center gap-4">
          <img src="/assets/generated/store-logo.dim_256x256.png" alt="Store Logo" className="h-20 w-20 rounded-2xl shadow-lg" />
          <div>
            <h1 className="text-3xl font-bold text-foreground">Vinayaka Kiranam</h1>
            <p className="text-muted-foreground mt-1">& General Store</p>
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-8 shadow-sm space-y-4">
          <p className="text-muted-foreground text-sm">
            Sign in to shop, track orders, or manage the store.
          </p>
          <Button
            onClick={() => login()}
            disabled={isLoggingIn}
            className="w-full"
            size="lg"
          >
            {isLoggingIn ? (
              <>
                <span className="animate-spin mr-2 h-4 w-4 border-2 border-current border-t-transparent rounded-full inline-block" />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          Powered by Internet Identity — secure, private authentication.
        </p>
      </div>
    </div>
  );
}

// ── Main App Inner ────────────────────────────────────────────────────────────
type AdminSection = 'dashboard' | 'products' | 'orders' | 'settings' | 'manage-admins';

function AppInner() {
  const { identity, clear, isInitializing } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const { data: userProfile, isLoading: profileLoading, isFetched: profileFetched } = useGetCallerUserProfile();
  const saveProfile = useSaveCallerUserProfile();

  const [showProfileSetup, setShowProfileSetup] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(() => sessionStorage.getItem('adminEmail'));
  const [adminSection, setAdminSection] = useState<AdminSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [customerPage, setCustomerPage] = useState('home');

  const isAdmin = userProfile?.role === 'admin' || !!adminEmail;
  const isDeliveryPartner = userProfile?.role === 'delivery_partner';

  // Show profile setup when authenticated but no profile
  useEffect(() => {
    if (isAuthenticated && !profileLoading && profileFetched && userProfile === null) {
      setShowProfileSetup(true);
    } else if (userProfile !== null) {
      setShowProfileSetup(false);
    }
  }, [isAuthenticated, profileLoading, profileFetched, userProfile]);

  const handleProfileSave = async (name: string, mobile: string, role: string) => {
    await saveProfile.mutateAsync({
      name,
      mobileNumber: mobile,
      role,
      savedAddresses: [],
    });
    setShowProfileSetup(false);
  };

  const handleAdminLoginSuccess = (email: string) => {
    setAdminEmail(email);
    sessionStorage.setItem('adminEmail', email);
    setShowAdminLogin(false);
    setAdminSection('dashboard');
  };

  const handleLogout = async () => {
    await clear();
    setAdminEmail(null);
    sessionStorage.removeItem('adminEmail');
    queryClient.clear();
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <span className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
          <p className="text-muted-foreground text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  if (showProfileSetup) {
    return <ProfileSetupModal onSave={handleProfileSave} />;
  }

  const footerContent = (
    <footer className="border-t border-border bg-card py-4 text-center text-xs text-muted-foreground">
      <p>
        © {new Date().getFullYear()} Vinayaka Kiranam & General Store · Built with{' '}
        <Heart className="inline h-3 w-3 text-destructive" />{' '}
        using{' '}
        <a
          href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground"
        >
          caffeine.ai
        </a>
      </p>
    </footer>
  );

  // ── Admin Panel Layout ──────────────────────────────────────────────────────
  if (isAdmin) {
    const adminNavItems = [
      { id: 'dashboard' as AdminSection, label: 'Dashboard', icon: LayoutDashboard },
      { id: 'products' as AdminSection, label: 'Products', icon: Package },
      { id: 'orders' as AdminSection, label: 'Orders', icon: ClipboardList },
      { id: 'manage-admins' as AdminSection, label: 'Manage Admins', icon: Users },
      { id: 'settings' as AdminSection, label: 'Settings', icon: Settings },
    ];

    const renderAdminSection = () => {
      switch (adminSection) {
        case 'dashboard': return <AdminDashboard onNavigate={setAdminSection} />;
        case 'products': return <ProductManagement />;
        case 'orders': return <OrderManagement />;
        case 'manage-admins': return <ManageAdmins />;
        case 'settings': return <AppSettings />;
        default: return <AdminDashboard onNavigate={setAdminSection} />;
      }
    };

    return (
      <div className="min-h-screen bg-background flex flex-col">
        {/* Admin Header */}
        <header className="sticky top-0 z-40 bg-card border-b border-border shadow-sm">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Shield className="h-4 w-4 text-primary" />
                </div>
                <div className="hidden sm:block">
                  <p className="font-bold text-foreground text-sm leading-tight">Admin Panel</p>
                  <p className="text-xs text-muted-foreground leading-tight">Vinayaka Kiranam</p>
                </div>
              </div>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {adminNavItems.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setAdminSection(id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    adminSection === id
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <div className="hidden sm:flex flex-col items-end">
                <p className="text-xs font-medium text-foreground">{userProfile?.name || 'Admin'}</p>
                <p className="text-xs text-muted-foreground">{adminEmail || 'Admin'}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={handleLogout} title="Logout" className="h-9 w-9">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Mobile Nav */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-border bg-card px-4 py-2 space-y-1">
              {adminNavItems.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => { setAdminSection(id); setMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    adminSection === id
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                  <ChevronRight className="h-4 w-4 ml-auto" />
                </button>
              ))}
            </div>
          )}
        </header>

        <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
          {renderAdminSection()}
        </main>

        {footerContent}
      </div>
    );
  }

  // ── Delivery Partner Layout ─────────────────────────────────────────────────
  if (isDeliveryPartner) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="sticky top-0 z-40 bg-card border-b border-border shadow-sm">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src="/assets/generated/store-logo.dim_256x256.png" alt="Logo" className="h-8 w-8 rounded-lg" />
              <div>
                <p className="font-bold text-foreground text-sm">Vinayaka Kiranam</p>
                <p className="text-xs text-muted-foreground">Delivery Partner</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground hidden sm:block">{userProfile?.name}</span>
              <Button variant="ghost" size="icon" onClick={handleLogout} className="h-9 w-9">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
          <EarningsDashboard />
        </main>
        {footerContent}
      </div>
    );
  }

  // ── Customer Layout ─────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-40 bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/assets/generated/store-logo.dim_256x256.png" alt="Logo" className="h-8 w-8 rounded-lg" />
            <div>
              <p className="font-bold text-foreground text-sm">Vinayaka Kiranam</p>
              <p className="text-xs text-muted-foreground">& General Store</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAdminLogin(true)}
              className="text-xs text-muted-foreground hover:text-foreground gap-1.5"
            >
              <Shield className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </Button>
            <span className="text-sm text-muted-foreground hidden sm:block">{userProfile?.name}</span>
            <Button variant="ghost" size="icon" onClick={handleLogout} className="h-9 w-9">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        <CustomerHome onNavigate={setCustomerPage} />
      </main>

      {footerContent}

      {showAdminLogin && (
        <AdminLoginModal
          onSuccess={handleAdminLoginSuccess}
          onCancel={() => setShowAdminLogin(false)}
        />
      )}
    </div>
  );
}

// ── Root App ──────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <AppInner />
        <Toaster />
      </CartProvider>
    </QueryClientProvider>
  );
}

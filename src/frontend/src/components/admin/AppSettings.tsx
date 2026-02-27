import { useState } from 'react';
import { Store, Package, ShoppingBag, TrendingUp, Users, Loader2 } from 'lucide-react';
import BackButton from '../common/BackButton';

interface AppSettingsProps {
  onNavigate?: (page: string) => void;
  onBack?: () => void;
}

export default function AppSettings({ onNavigate, onBack }: AppSettingsProps) {
  const [storeName, setStoreName] = useState('Fresh Grocery Store');
  const [storeTagline, setStoreTagline] = useState('Fresh groceries delivered to your door');
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    setIsSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="min-h-screen bg-cream">
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="mb-4">
          <BackButton onClick={onBack} />
        </div>

        <h1 className="text-2xl font-bold text-deep-green font-poppins mb-6 flex items-center gap-2">
          <Store className="w-6 h-6 text-saffron" />
          Store Settings
        </h1>

        {/* Store Branding */}
        <div className="bg-white rounded-xl shadow-card p-5 border border-deep-green/10 mb-4">
          <h2 className="font-semibold text-deep-green font-poppins mb-4">Store Branding</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-deep-green/70 mb-1">Store Name</label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="w-full px-3 py-2.5 border border-deep-green/20 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-saffron/30 focus:border-saffron bg-cream/50"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-deep-green/70 mb-1">Tagline</label>
              <input
                type="text"
                value={storeTagline}
                onChange={(e) => setStoreTagline(e.target.value)}
                className="w-full px-3 py-2.5 border border-deep-green/20 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-saffron/30 focus:border-saffron bg-cream/50"
              />
            </div>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center gap-2 bg-saffron hover:bg-saffron/90 disabled:opacity-60 text-white font-semibold px-4 py-2 rounded-lg transition-colors text-sm"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : saved ? (
                'Saved!'
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </div>

        {/* Quick Navigation */}
        {onNavigate && (
          <div className="bg-white rounded-xl shadow-card p-5 border border-deep-green/10">
            <h2 className="font-semibold text-deep-green font-poppins mb-4">Store Management</h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Products', icon: Package, page: 'products' },
                { label: 'Orders', icon: ShoppingBag, page: 'orders' },
                { label: 'Analytics', icon: TrendingUp, page: 'analytics' },
                { label: 'Delivery Partners', icon: Users, page: 'delivery-partners' },
              ].map(({ label, icon: Icon, page }) => (
                <button
                  key={page}
                  onClick={() => onNavigate(page)}
                  className="flex items-center gap-2 p-3 border border-deep-green/20 rounded-lg hover:bg-deep-green/5 transition-colors text-sm text-deep-green"
                >
                  <Icon className="w-4 h-4 text-saffron" />
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

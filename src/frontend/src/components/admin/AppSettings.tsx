import { useState, useRef, useCallback } from 'react';
import { Store, Package, ShoppingBag, TrendingUp, Users, Loader2, Upload, Link, RotateCcw, ImageIcon } from 'lucide-react';
import BackButton from '../common/BackButton';
import { useStoreSettings } from '../../context/StoreSettingsContext';

interface AppSettingsProps {
  onNavigate?: (page: string) => void;
  onBack?: () => void;
}

function ImageEditor({
  label,
  currentUrl,
  onSave,
  onReset,
  isBanner,
}: {
  label: string;
  currentUrl: string;
  onSave: (url: string) => void;
  onReset: () => void;
  isBanner?: boolean;
}) {
  const [tab, setTab] = useState<'upload' | 'url'>('upload');
  const [urlInput, setUrlInput] = useState('');
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File must be under 10MB.');
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPreview(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleUrlPreview = () => {
    if (!urlInput.trim()) { setError('Please enter a URL.'); return; }
    setError('');
    setPreview(urlInput.trim());
  };

  const handleSave = async () => {
    const url = preview ?? (tab === 'url' ? urlInput.trim() : null);
    if (!url) { setError('Please choose an image first.'); return; }
    setSaving(true);
    await new Promise((r) => setTimeout(r, 400));
    onSave(url);
    setSaving(false);
    setSaved(true);
    setPreview(null);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = () => {
    setPreview(null);
    setUrlInput('');
    setError('');
    onReset();
  };

  const previewHeight = isBanner ? 'h-32' : 'h-20';

  return (
    <div className="bg-white rounded-xl shadow-card p-5 border border-deep-green/10 mb-4">
      <h2 className="font-semibold text-deep-green font-poppins mb-1">{label}</h2>
      <p className="text-xs text-deep-green/60 mb-4">Upload from your device or paste an image URL. Changes appear live across the app.</p>

      {/* Current / preview image */}
      <div className={`mb-4 rounded-lg overflow-hidden border border-deep-green/10 bg-cream/50 flex items-center justify-center ${previewHeight}`}>
        {(preview || currentUrl) ? (
          <img
            src={preview || currentUrl}
            alt={label}
            className="max-h-full max-w-full object-contain"
          />
        ) : (
          <div className="flex flex-col items-center gap-1 text-deep-green/30">
            <ImageIcon className="w-8 h-8" />
            <span className="text-xs">No image set</span>
          </div>
        )}
      </div>
      {preview && (
        <p className="text-amber-600 text-xs mb-3 flex items-center gap-1">
          <span className="w-1.5 h-1.5 bg-amber-500 rounded-full inline-block" />
          Preview — click Save to apply
        </p>
      )}

      {/* Tab selector */}
      <div className="flex rounded-lg border border-deep-green/20 overflow-hidden mb-4">
        <button
          type="button"
          onClick={() => { setTab('upload'); setError(''); }}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-sm font-medium transition-colors ${tab === 'upload' ? 'bg-saffron text-white' : 'text-deep-green/70 hover:bg-cream'}`}
        >
          <Upload className="w-3.5 h-3.5" />
          Upload File
        </button>
        <button
          type="button"
          onClick={() => { setTab('url'); setError(''); }}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-sm font-medium transition-colors ${tab === 'url' ? 'bg-saffron text-white' : 'text-deep-green/70 hover:bg-cream'}`}
        >
          <Link className="w-3.5 h-3.5" />
          Image URL
        </button>
      </div>

      {tab === 'upload' && (
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            id={`file-input-${label.replace(/\s+/g, '-')}`}
            onChange={handleFile}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full border-2 border-dashed border-deep-green/20 rounded-lg py-6 flex flex-col items-center gap-2 hover:border-saffron/60 hover:bg-saffron/5 transition-colors text-deep-green/50 text-sm cursor-pointer"
          >
            <Upload className="w-6 h-6" />
            <span>Tap to choose image from your device</span>
            <span className="text-xs">JPG, PNG, WEBP — max 10MB</span>
          </button>
        </div>
      )}

      {tab === 'url' && (
        <div className="flex gap-2">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => { setUrlInput(e.target.value); setError(''); }}
            placeholder="https://example.com/image.jpg"
            className="flex-1 px-3 py-2 border border-deep-green/20 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-saffron/30 focus:border-saffron bg-cream/50"
          />
          <button
            type="button"
            onClick={handleUrlPreview}
            className="px-3 py-2 bg-deep-green/10 hover:bg-deep-green/20 text-deep-green text-sm rounded-lg transition-colors whitespace-nowrap"
          >
            Preview
          </button>
        </div>
      )}

      {error && <p className="text-red-500 text-xs mt-2">{error}</p>}

      <div className="flex gap-2 mt-4">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 bg-saffron hover:bg-saffron/90 disabled:opacity-60 text-white font-semibold px-4 py-2 rounded-lg transition-colors text-sm"
        >
          {saving ? (
            <><Loader2 className="w-4 h-4 animate-spin" />Saving...</>
          ) : saved ? (
            '✓ Saved!'
          ) : (
            'Save'
          )}
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="flex items-center gap-2 border border-deep-green/20 text-deep-green/70 hover:bg-cream px-4 py-2 rounded-lg transition-colors text-sm"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Default
        </button>
      </div>
    </div>
  );
}

export default function AppSettings({ onNavigate, onBack }: AppSettingsProps) {
  const [storeName, setStoreName] = useState('Vinayaka Kiranam');
  const [storeTagline, setStoreTagline] = useState('Fresh groceries & home needs delivered to your door');
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const { logoUrl, bannerUrl, setLogoUrl, setBannerUrl, resetLogo, resetBanner } = useStoreSettings();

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

        {/* Store Name & Tagline */}
        <div className="bg-white rounded-xl shadow-card p-5 border border-deep-green/10 mb-4">
          <h2 className="font-semibold text-deep-green font-poppins mb-4">Store Name & Tagline</h2>
          <div className="space-y-3">
            <div>
              <label htmlFor="store-name" className="block text-xs font-medium text-deep-green/70 mb-1">Store Name</label>
              <input
                id="store-name"
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="w-full px-3 py-2.5 border border-deep-green/20 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-saffron/30 focus:border-saffron bg-cream/50"
              />
            </div>
            <div>
              <label htmlFor="store-tagline" className="block text-xs font-medium text-deep-green/70 mb-1">Tagline</label>
              <input
                id="store-tagline"
                type="text"
                value={storeTagline}
                onChange={(e) => setStoreTagline(e.target.value)}
                className="w-full px-3 py-2.5 border border-deep-green/20 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-saffron/30 focus:border-saffron bg-cream/50"
              />
            </div>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center gap-2 bg-saffron hover:bg-saffron/90 disabled:opacity-60 text-white font-semibold px-4 py-2 rounded-lg transition-colors text-sm"
            >
              {isSaving ? (
                <><Loader2 className="w-4 h-4 animate-spin" />Saving...</>
              ) : saved ? '✓ Saved!' : 'Save Changes'}
            </button>
          </div>
        </div>

        {/* Logo Editor */}
        <ImageEditor
          label="Store Logo"
          currentUrl={logoUrl}
          onSave={setLogoUrl}
          onReset={resetLogo}
        />

        {/* Banner Editor */}
        <ImageEditor
          label="Store Banner"
          currentUrl={bannerUrl}
          onSave={setBannerUrl}
          onReset={resetBanner}
          isBanner
        />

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
                  type="button"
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

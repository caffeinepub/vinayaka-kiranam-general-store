import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle2, Settings, Store } from 'lucide-react';

const DEFAULT_STORE_NAME = 'Vinayaka Kiranam & General Store';
const DEFAULT_TAGLINE = 'Fresh groceries delivered to your doorstep';
const SETTINGS_KEY = 'vk_store_settings';

function loadSettings() {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (stored) return JSON.parse(stored);
  } catch {
    // ignore
  }
  return {
    storeName: DEFAULT_STORE_NAME,
    tagline: DEFAULT_TAGLINE,
    logoUrl: '/assets/generated/store-logo.dim_256x256.png',
  };
}

export default function AppSettings() {
  const initial = loadSettings();
  const [storeName, setStoreName] = useState(initial.storeName);
  const [tagline, setTagline] = useState(initial.tagline);
  const [logoUrl, setLogoUrl] = useState(initial.logoUrl);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const settings = {
      storeName: storeName.trim() || DEFAULT_STORE_NAME,
      tagline: tagline.trim() || DEFAULT_TAGLINE,
      logoUrl: logoUrl.trim() || '/assets/generated/store-logo.dim_256x256.png',
    };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = () => {
    setStoreName(DEFAULT_STORE_NAME);
    setTagline(DEFAULT_TAGLINE);
    setLogoUrl('/assets/generated/store-logo.dim_256x256.png');
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-2">
        <Settings className="w-5 h-5 text-saffron" />
        <div>
          <h1 className="text-xl font-bold text-foreground">App Settings</h1>
          <p className="text-sm text-muted-foreground">Manage store branding and configuration</p>
        </div>
      </div>

      {saved && (
        <div className="flex items-center gap-2 bg-deep-green-light text-deep-green rounded-xl p-3 text-sm font-medium animate-fade-in">
          <CheckCircle2 className="w-4 h-4" />
          Settings saved successfully!
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        {/* Store Branding Card */}
        <div className="bg-card rounded-xl border border-border p-5 space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <Store className="w-4 h-4 text-saffron" />
            <h3 className="font-semibold text-foreground">Store Branding</h3>
          </div>

          <div>
            <Label htmlFor="store-name">Store Name</Label>
            <Input
              id="store-name"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              placeholder={DEFAULT_STORE_NAME}
              className="mt-1"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Default: "{DEFAULT_STORE_NAME}"
            </p>
          </div>

          <div>
            <Label htmlFor="tagline">Tagline</Label>
            <Textarea
              id="tagline"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder={DEFAULT_TAGLINE}
              rows={2}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="logo-url">Logo URL</Label>
            <Input
              id="logo-url"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="/assets/generated/store-logo.dim_256x256.png"
              className="mt-1"
            />
            {logoUrl && (
              <div className="mt-2 flex items-center gap-3">
                <img
                  src={logoUrl}
                  alt="Logo Preview"
                  className="w-14 h-14 rounded-xl object-cover border border-border"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
                <p className="text-xs text-muted-foreground">Logo preview</p>
              </div>
            )}
          </div>
        </div>

        {/* Preview Card */}
        <div className="bg-card rounded-xl border border-border p-5">
          <h3 className="font-semibold text-foreground mb-3">Preview</h3>
          <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
            <img
              src={logoUrl || '/assets/generated/store-logo.dim_256x256.png'}
              alt="Store Logo"
              className="w-12 h-12 rounded-xl object-cover"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
            <div>
              <p className="font-bold text-foreground text-sm">{storeName || DEFAULT_STORE_NAME}</p>
              <p className="text-xs text-muted-foreground">{tagline || DEFAULT_TAGLINE}</p>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={handleReset}
            className="flex-1"
          >
            Reset to Default
          </Button>
          <Button
            type="submit"
            className="flex-1 bg-saffron hover:bg-saffron-dark text-white"
          >
            Save Settings
          </Button>
        </div>
      </form>

      {/* Info Note */}
      <div className="bg-saffron-light rounded-xl p-4 text-sm text-foreground/80">
        <p className="font-semibold mb-1">ℹ️ Note</p>
        <p>Settings are stored locally. Full backend persistence for store settings will be available in a future update.</p>
      </div>
    </div>
  );
}

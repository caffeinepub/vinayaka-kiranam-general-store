import React, { createContext, useContext, useState, useCallback } from 'react';

const DEFAULT_LOGO = '/assets/generated/vk-logo-transparent.dim_200x200.png';
const DEFAULT_BANNER = '/assets/generated/hero-grocery.dim_1200x400.png';

const LS_LOGO_KEY = 'vk_store_logo_url';
const LS_BANNER_KEY = 'vk_store_banner_url';

interface StoreSettingsContextType {
  logoUrl: string;
  bannerUrl: string;
  setLogoUrl: (url: string) => void;
  setBannerUrl: (url: string) => void;
  resetLogo: () => void;
  resetBanner: () => void;
}

const StoreSettingsContext = createContext<StoreSettingsContextType>({
  logoUrl: DEFAULT_LOGO,
  bannerUrl: DEFAULT_BANNER,
  setLogoUrl: () => {},
  setBannerUrl: () => {},
  resetLogo: () => {},
  resetBanner: () => {},
});

export function StoreSettingsProvider({ children }: { children: React.ReactNode }) {
  const [logoUrl, setLogoState] = useState<string>(
    () => localStorage.getItem(LS_LOGO_KEY) || DEFAULT_LOGO
  );
  const [bannerUrl, setBannerState] = useState<string>(
    () => localStorage.getItem(LS_BANNER_KEY) || DEFAULT_BANNER
  );

  const setLogoUrl = useCallback((url: string) => {
    localStorage.setItem(LS_LOGO_KEY, url);
    setLogoState(url);
  }, []);

  const setBannerUrl = useCallback((url: string) => {
    localStorage.setItem(LS_BANNER_KEY, url);
    setBannerState(url);
  }, []);

  const resetLogo = useCallback(() => {
    localStorage.removeItem(LS_LOGO_KEY);
    setLogoState(DEFAULT_LOGO);
  }, []);

  const resetBanner = useCallback(() => {
    localStorage.removeItem(LS_BANNER_KEY);
    setBannerState(DEFAULT_BANNER);
  }, []);

  return (
    <StoreSettingsContext.Provider value={{ logoUrl, bannerUrl, setLogoUrl, setBannerUrl, resetLogo, resetBanner }}>
      {children}
    </StoreSettingsContext.Provider>
  );
}

export function useStoreSettings() {
  return useContext(StoreSettingsContext);
}

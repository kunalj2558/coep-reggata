import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export interface PublicTabConfig {
  path: string;
  label: string;
  description: string;
  inNavbar: boolean;
}

export const PUBLIC_TABS: PublicTabConfig[] = [
  { path: '/legacy', label: 'Legacy', description: 'Logbook of Legends & 99-year history', inNavbar: true },
  { path: '/events', label: 'Events', description: 'Signature races & night shows', inNavbar: true },
  { path: '/schedule', label: 'Schedule', description: 'Race day timeline & fixtures', inNavbar: true },
  { path: '/rivercourse', label: 'River Course', description: 'Mula River 500m arena & enclosures', inNavbar: true },
  { path: '/boats', label: 'Boats', description: 'Interactive 3D naval fleet showcase', inNavbar: true },
  { path: '/gallery', label: 'Gallery', description: 'Official Regatta photography archive', inNavbar: true },
  { path: '/passes', label: 'Passes', description: 'Digital spectator pass & QR engine', inNavbar: true },
  { path: '/team', label: 'Team', description: 'Leadership & Core Committee heads', inNavbar: true },
  { path: '/partners', label: 'Partners', description: 'Sponsors & corporate partnerships', inNavbar: true },
  { path: '/contact', label: 'Contact', description: 'Boat Club contact & inquiry form', inNavbar: true },
  { path: '/jaldoot', label: 'Jaldoot', description: 'Jaldoot newsletter & dispatches', inNavbar: false },
  { path: '/quiz', label: 'Quiz', description: 'Regatta heritage trivia challenge', inNavbar: false },
  { path: '/memories', label: 'Memories', description: 'Alumni & spectator memories wall', inNavbar: false },
];

export type TabVisibilityMap = Record<string, boolean>;

const DEFAULT_VISIBILITY: TabVisibilityMap = PUBLIC_TABS.reduce((acc, tab) => {
  acc[tab.path] = true;
  return acc;
}, {} as TabVisibilityMap);

const STORAGE_KEY = 'regatta_nav_visibility_v1';

interface SiteConfigContextType {
  visibleTabs: TabVisibilityMap;
  isTabVisible: (path: string) => boolean;
  saveTabVisibility: (nextMap: TabVisibilityMap) => Promise<void>;
  loadingConfig: boolean;
}

const SiteConfigContext = createContext<SiteConfigContextType>({
  visibleTabs: DEFAULT_VISIBILITY,
  isTabVisible: () => true,
  saveTabVisibility: async () => {},
  loadingConfig: false,
});

export function SiteConfigProvider({ children }: { children: ReactNode }) {
  const [visibleTabs, setVisibleTabs] = useState<TabVisibilityMap>(() => {
    try {
      const cached = localStorage.getItem(STORAGE_KEY);
      if (cached) {
        return { ...DEFAULT_VISIBILITY, ...JSON.parse(cached) };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_VISIBILITY;
  });
  const [loadingConfig, setLoadingConfig] = useState(true);

  useEffect(() => {
    async function loadVisibility() {
      if (!isSupabaseConfigured) {
        setLoadingConfig(false);
        return;
      }
      try {
        const { data } = await supabase
          .from('settings')
          .select('value')
          .eq('key', 'navigation_visibility')
          .maybeSingle();

        if (data && data.value && typeof data.value === 'object') {
          const merged = { ...DEFAULT_VISIBILITY, ...data.value };
          setVisibleTabs(merged);
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          } catch {
            // ignore
          }
        }
      } catch (err) {
        console.error('Failed to load navigation visibility:', err);
      } finally {
        setLoadingConfig(false);
      }
    }
    loadVisibility();
  }, []);

  const isTabVisible = (path: string) => {
    if (path === '/') return true;
    return visibleTabs[path] !== false;
  };

  const saveTabVisibility = async (nextMap: TabVisibilityMap) => {
    const merged = { ...DEFAULT_VISIBILITY, ...nextMap };
    setVisibleTabs(merged);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    } catch {
      // ignore
    }

    if (isSupabaseConfigured) {
      const { error } = await supabase.from('settings').upsert({
        key: 'navigation_visibility',
        value: merged,
        updated_at: new Date().toISOString(),
      });
      if (error) {
        throw error;
      }
    }
  };

  return (
    <SiteConfigContext.Provider value={{ visibleTabs, isTabVisible, saveTabVisibility, loadingConfig }}>
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig() {
  return useContext(SiteConfigContext);
}

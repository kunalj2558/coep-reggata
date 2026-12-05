import React, { createContext, useContext, useState, useRef, useCallback, ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export const ROUTE_TITLES: Record<string, { index: string; label: string }> = {
  '/': { index: '00', label: 'Home' },
  '/legacy': { index: '01', label: 'Logbook of Legends' },
  '/events': { index: '02', label: 'Events & Races' },
  '/schedule': { index: '03', label: 'Race Day Schedule' },
  '/rivercourse': { index: '04', label: 'Mula River Course' },
  '/boats': { index: '05', label: 'The Naval Fleet' },
  '/gallery': { index: '06', label: 'Archival Gallery' },
  '/team': { index: '07', label: 'Core Committee' },
  '/partners': { index: '08', label: 'Partners & Sponsors' },
  '/contact': { index: '09', label: 'Contact & Venue' },
  '/memories': { index: '10', label: 'Alumni Memories' },
  '/jaldoot': { index: '11', label: 'Jaldoot Dispatch' },
  '/quiz': { index: '12', label: 'Heritage Quiz' },
};

interface NavigationTransitionContextType {
  isTransitioning: boolean;
  targetMeta: { index: string; label: string };
  navigateWithTransition: (to: string) => void;
}

const NavigationTransitionContext = createContext<NavigationTransitionContextType>({
  isTransitioning: false,
  targetMeta: { index: '00', label: 'COEP Regatta' },
  navigateWithTransition: () => {},
});

export function NavigationTransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [targetMeta, setTargetMeta] = useState({ index: '00', label: 'COEP Regatta' });
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const navigateWithTransition = useCallback(
    (to: string) => {
      if (to === location.pathname) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        navigate(to);
        window.scrollTo(0, 0);
        return;
      }

      clearTimers();
      const meta = ROUTE_TITLES[to] || { index: '99', label: 'COEP Regatta' };
      setTargetMeta(meta);
      setIsTransitioning(true);

      // Step 1 (240ms): Veil is fully opaque -> swap route & reset scroll invisibly
      const t1 = window.setTimeout(() => {
        navigate(to);
        window.scrollTo(0, 0);
      }, 240);

      // Step 2 (480ms): Hold briefly so user can read destination title, then dissolve veil
      const t2 = window.setTimeout(() => {
        setIsTransitioning(false);
      }, 480);

      timersRef.current = [t1, t2];
    },
    [location.pathname, navigate]
  );

  return (
    <NavigationTransitionContext.Provider
      value={{ isTransitioning, targetMeta, navigateWithTransition }}
    >
      {children}
    </NavigationTransitionContext.Provider>
  );
}

export function useNavigationTransition() {
  return useContext(NavigationTransitionContext);
}

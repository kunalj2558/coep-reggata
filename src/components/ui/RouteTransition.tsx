import { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const ROUTE_TITLES: Record<string, { index: string; label: string }> = {
  '/': { index: '00', label: 'HOME' },
  '/legacy': { index: '01', label: 'LOGBOOK OF LEGENDS' },
  '/events': { index: '02', label: 'EVENTS & RACES' },
  '/schedule': { index: '03', label: 'RACE DAY SCHEDULE' },
  '/rivercourse': { index: '04', label: 'MULA RIVER COURSE' },
  '/boats': { index: '05', label: 'THE NAVAL FLEET' },
  '/gallery': { index: '06', label: 'ARCHIVAL GALLERY' },
  '/team': { index: '07', label: 'CORE COMMITTEE' },
  '/partners': { index: '08', label: 'PARTNERS & SPONSORS' },
  '/contact': { index: '09', label: 'CONTACT & VENUE' },
  '/memories': { index: '10', label: 'ALUMNI MEMORIES' },
  '/jaldoot': { index: '11', label: 'JALDOOT DISPATCH' },
  '/quiz': { index: '12', label: 'HERITAGE QUIZ' },
};

/**
 * Theatrical 1928 Archival Curtain transition when switching public tabs.
 * Skips initial page load so LCP is unaffected.
 */
export default function RouteTransition() {
  const location = useLocation();
  const isFirstMount = useRef(true);
  const [transitioning, setTransitioning] = useState(false);
  const [meta, setMeta] = useState({ index: '00', label: 'COEP REGATTA' });

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }

    const info = ROUTE_TITLES[location.pathname] || { index: '99', label: 'COEP REGATTA' };
    setMeta(info);
    setTransitioning(true);

    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

    const timer = setTimeout(() => {
      setTransitioning(false);
    }, 440);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <AnimatePresence>
      {transitioning && (
        <motion.div
          key={location.pathname}
          initial={{ y: '100%' }}
          animate={{ y: '0%' }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.36, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[9000] flex flex-col items-center justify-center bg-[#13293D] text-[#FAF6EE] pointer-events-none select-none"
        >
          <div className="flex flex-col items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#C9A050]/50">
              <span className="font-crest text-lg font-bold tracking-wider text-[#F5EFE6]">
                99
              </span>
            </div>
            <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.35em] uppercase text-[#C9A050]">
              <span>{meta.index}</span>
              <span className="h-[1px] w-6 bg-[#C9A050]/50" />
              <span className="text-[#FAF6EE]">{meta.label}</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

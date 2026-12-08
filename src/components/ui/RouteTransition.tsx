import { motion, AnimatePresence } from 'framer-motion';
import { useNavigationTransition } from '@/context/NavigationTransitionContext';
import { useTheme } from '@/context/ThemeContext';

/**
 * Calm, museum-grade archival veil transition between public tabs.
 * Covers before route swap so there is zero scroll-jump flash or double-loader flicker.
 */
export default function RouteTransition() {
  const { isTransitioning, targetMeta } = useNavigationTransition();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  return (
    <AnimatePresence>
      {isTransitioning && (
        <motion.div
          key="editorial-veil"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className={`fixed inset-0 z-[9000] flex flex-col items-center justify-center pointer-events-auto select-none ${
            isLight
              ? 'bg-[#FAF6EE] text-[#1C1917]'
              : 'bg-[#0B0E14] text-[#F5EFE6]'
          }`}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -4 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-4 text-center px-6"
          >
            <img
              src="/regatta-99-logo.jpg"
              alt="99th Regatta - Legacy in Motion"
              className="regatta-logo-adaptive h-16 sm:h-20 w-auto object-contain"
            />

            <div className="flex flex-col items-center gap-1.5">
              <span
                className={`font-mono text-[10px] font-bold tracking-[0.35em] uppercase ${
                  isLight ? 'text-[#8B2630]' : 'text-[#C9A050]'
                }`}
              >
                {targetMeta.index} • COEP Boat Club
              </span>
              <h2 className="font-cinzel text-2xl sm:text-3xl font-semibold tracking-wide">
                {targetMeta.label}
              </h2>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

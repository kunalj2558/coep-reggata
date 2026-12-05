import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Sun, Moon, Flame } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useSiteConfig } from '@/context/SiteConfigContext';
import { useNavigationTransition } from '@/context/NavigationTransitionContext';

const NAV_LINKS = [
  { label: 'Legacy', path: '/legacy' },
  { label: 'Events', path: '/events' },
  { label: 'Schedule', path: '/schedule' },
  { label: 'River Course', path: '/rivercourse' },
  { label: 'Boats', path: '/boats' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Passes', path: '/passes' },
  { label: 'Team', path: '/team' },
  { label: 'Partners', path: '/partners' },
  { label: 'Contact', path: '/contact' },
] as const;

const PREFETCH_MAP: Record<string, () => Promise<unknown>> = {
  '/legacy': () => import('@/pages/LegacyPage'),
  '/events': () => import('@/pages/EventsPage'),
  '/schedule': () => import('@/pages/SchedulePage'),
  '/rivercourse': () => import('@/pages/RiverCoursePage'),
  '/boats': () => import('@/pages/BoatsPage'),
  '/gallery': () => import('@/pages/GalleryPage'),
  '/team': () => import('@/pages/TeamPage'),
  '/partners': () => import('@/pages/PartnersPage'),
  '/contact': () => import('@/pages/ContactPage'),
};

function prefetchRoute(path: string) {
  const loader = PREFETCH_MAP[path];
  if (loader) {
    loader().catch(() => {});
  }
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { isTabVisible } = useSiteConfig();
  const { navigateWithTransition } = useNavigationTransition();
  const activeNavLinks = NAV_LINKS.filter((link) => isTabVisible(link.path));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change & prevent body scroll when open
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <header
      className={`fixed top-0 left-0 z-50 w-full transition-all duration-500 ${
        scrolled ? 'px-3 sm:px-6 pt-2.5' : 'py-3 sm:py-5'
      }`}
    >
      <nav
        className={`mx-auto flex items-center justify-between transition-all duration-500 ${
          scrolled
            ? 'max-w-6xl rounded-2xl border border-molten-gold/25 bg-river-surface/85 backdrop-blur-xl px-4 sm:px-6 py-2.5 shadow-[0_12px_36px_-10px_rgba(11,19,43,0.18)]'
            : 'max-w-7xl px-4 sm:px-6 lg:px-8'
        }`}
      >
        {/* Heritage Crest & Logo */}
        <Link
          to="/"
          onClick={(e) => {
            e.preventDefault();
            navigateWithTransition('/');
          }}
          className="relative z-50 flex items-center gap-2.5 leading-none group"
          aria-label="99th Regatta Home"
        >
          <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-molten-gold/30 bg-gradient-to-br from-molten-gold/25 via-river-surface to-transparent shadow-sm group-hover:border-molten-gold transition-all flex-shrink-0">
            <span className="font-cinzel text-xs sm:text-sm font-black text-champagne">99</span>
          </div>
          <div className="flex flex-col">
            <span className="font-cinzel text-xs sm:text-sm font-bold tracking-[0.2em] sm:tracking-[0.28em] text-molten-gold group-hover:text-champagne transition-colors">
              COEP REGATTA
            </span>
            <span className="mt-0.5 text-[8px] sm:text-[9px] tracking-[0.15em] sm:tracking-[0.2em] text-steel-dim uppercase font-mono">
              Est. 1928 • Mula River
            </span>
          </div>
        </Link>

        {/* Desktop Navigation & Actions */}
        <div className="hidden items-center gap-1 lg:flex">
          {activeNavLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                onMouseEnter={() => prefetchRoute(link.path)}
                onFocus={() => prefetchRoute(link.path)}
                onClick={(e) => {
                  e.preventDefault();
                  navigateWithTransition(link.path);
                }}
                className={`relative px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors duration-200 ${
                  isActive
                    ? 'text-mashaal-ember'
                    : 'text-steel hover:text-steel-light'
                }`}
              >
                {link.label}
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute bottom-0 left-3 right-3 h-[1.5px] bg-mashaal-ember"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}

          {/* Theme Toggle Button (Desktop) */}
          <button
            onClick={toggleTheme}
            className="ml-3 flex h-9 w-9 items-center justify-center rounded-full border border-molten-gold/25 bg-river-surface/80 text-champagne hover:border-molten-gold hover:text-molten-gold hover:scale-105 transition-all shadow-sm"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? (
              <Sun size={15} className="text-molten-gold animate-[spin_10s_linear_infinite]" />
            ) : (
              <Moon size={15} className="text-champagne" />
            )}
          </button>
        </div>

        {/* Mobile Actions: Theme Toggle + Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2 lg:hidden">
          <button
            onClick={toggleTheme}
            className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-molten-gold/25 bg-river-surface/80 text-champagne hover:border-molten-gold transition-all"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <Sun size={14} className="text-molten-gold" />
            ) : (
              <Moon size={14} className="text-champagne" />
            )}
          </button>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="relative z-50 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg border border-molten-gold/20 bg-river-surface/60 text-steel-light"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Drawer (Scrollable & Touch-friendly) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-river-abyss/98 px-6 pt-20 pb-8 backdrop-blur-2xl lg:hidden"
          >
            <div className="flex flex-col items-center gap-3 sm:gap-4 my-auto py-4">
              {activeNavLinks.map((link, i) => {
                const isActive = location.pathname === link.path;
                return (
                  <motion.div
                    key={link.path}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.03 * i, duration: 0.25 }}
                    className="w-full text-center"
                  >
                    <Link
                      to={link.path}
                      onClick={(e) => {
                        e.preventDefault();
                        setMobileOpen(false);
                        navigateWithTransition(link.path);
                      }}
                      className={`block py-1.5 font-cinzel text-sm sm:text-base tracking-[0.2em] transition-colors ${
                        isActive
                          ? 'text-molten-gold font-bold scale-105'
                          : 'text-steel-light hover:text-champagne'
                      }`}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                );
              })}
            </div>

            {/* Mobile Drawer Bottom Actions */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="mt-6 border-t border-molten-gold/20 pt-4 flex flex-col items-center gap-3"
            >
              {isTabVisible('/passes') && (
                <Link
                  to="/passes"
                  onClick={() => setMobileOpen(false)}
                  className="w-full max-w-xs flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-molten-gold to-amber-500 py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian shadow-lg"
                >
                  <Flame size={15} />
                  <span>Claim Spectator Pass</span>
                </Link>
              )}

              <button
                onClick={toggleTheme}
                className="flex items-center gap-2 rounded-full border border-molten-gold/30 bg-river-surface px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-champagne"
              >
                {theme === 'dark' ? <Sun size={13} className="text-molten-gold" /> : <Moon size={13} />}
                <span>{theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

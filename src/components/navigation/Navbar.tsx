import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Sun, Moon } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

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

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={`fixed top-0 left-0 z-50 w-full transition-all duration-500 ${
        scrolled
          ? 'bg-river-abyss/90 backdrop-blur-md shadow-[0_1px_0_rgba(212,175,55,0.15)] py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 lg:px-8">
        {/* Logo */}
        <Link
          to="/"
          className="relative z-50 flex flex-col leading-none group"
          aria-label="99th Regatta Home"
        >
          <span className="font-cinzel text-xs font-bold tracking-[0.35em] text-molten-gold group-hover:text-champagne transition-colors">
            99TH REGATTA
          </span>
          <span className="mt-0.5 text-[9px] tracking-[0.25em] text-steel-dim uppercase">
            COEP Boat Club
          </span>
        </Link>

        {/* Desktop Navigation & Actions */}
        <div className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`relative px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors duration-300 ${
                  isActive
                    ? 'text-molten-gold'
                    : 'text-steel hover:text-champagne'
                }`}
              >
                {link.label}
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute bottom-0 left-3 right-3 h-[1.5px] bg-molten-gold"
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
        <div className="flex items-center gap-2 lg:hidden">
          <button
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-molten-gold/25 bg-river-surface/80 text-champagne hover:border-molten-gold transition-all"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <Sun size={15} className="text-molten-gold" />
            ) : (
              <Moon size={15} className="text-champagne" />
            )}
          </button>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="relative z-50 flex h-10 w-10 items-center justify-center text-steel-light"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-5 bg-river-abyss/98 backdrop-blur-2xl lg:hidden"
          >
            {NAV_LINKS.map((link, i) => (
              <motion.div
                key={link.path}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 * i, duration: 0.3 }}
              >
                <Link
                  to={link.path}
                  className={`font-cinzel text-base tracking-[0.2em] transition-colors ${
                    location.pathname === link.path
                      ? 'text-molten-gold font-bold'
                      : 'text-steel-light hover:text-champagne'
                  }`}
                >
                  {link.label}
                </Link>
              </motion.div>
            ))}

            {/* Mobile Theme Switch Button in Drawer */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className="mt-4 pt-4 border-t border-molten-gold/20 flex items-center gap-2"
            >
              <button
                onClick={toggleTheme}
                className="flex items-center gap-2 rounded-full border border-molten-gold/30 bg-river-surface px-5 py-2 text-xs font-bold uppercase tracking-wider text-champagne"
              >
                {theme === 'dark' ? <Sun size={14} className="text-molten-gold" /> : <Moon size={14} />}
                <span>Current Mode: {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

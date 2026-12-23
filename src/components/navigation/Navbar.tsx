import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useNavigationTransition } from '@/context/NavigationTransitionContext';

const NAV_LINKS = [
  { label: 'Events', path: '/events' },
  { label: 'Schedule', path: '/schedule' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Legacy', path: '/legacy' },
  { label: 'Visit', path: '/visit' },
] as const;

const PREFETCH_MAP: Record<string, () => Promise<unknown>> = {
  '/events': () => import('@/pages/EventsPage'),
  '/schedule': () => import('@/pages/SchedulePage'),
  '/gallery': () => import('@/pages/GalleryPage'),
  '/legacy': () => import('@/pages/LegacyPage'),
  '/visit': () => import('@/pages/RiverCoursePage'),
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
  const { navigateWithTransition } = useNavigationTransition();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const isLegacyPage = location.pathname === '/legacy';

  return (
    <header
      className={`fixed top-0 left-0 z-50 w-full transition-colors duration-300 ${
        scrolled || isLegacyPage
          ? 'bg-[#07090F]/95 border-b border-[#1E3843]'
          : 'bg-gradient-to-b from-[#07090F]/85 to-transparent'
      }`}
    >
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 h-16 sm:h-20"
      >
        <Link
          to="/"
          onClick={(e) => {
            e.preventDefault();
            navigateWithTransition('/');
          }}
          className="relative z-50 flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A2A] rounded"
          aria-label="99th Regatta Home"
        >
          <img
            src="/regatta-99-logo.png"
            alt="99th Regatta - Forge in Legacy"
            width={533}
            height={230}
            className="regatta-logo-adaptive h-9 sm:h-11 w-auto object-contain"
          />
        </Link>

        {/* Desktop 5-item Menu */}
        <div className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => {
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
                className={`relative py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A2A] rounded ${
                  isActive
                    ? 'text-[#FF8A2A]'
                    : 'text-[#F2EBDD]/85 hover:text-[#F2EBDD]'
                }`}
              >
                {link.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#FF8A2A]"
                  />
                )}
              </Link>
            );
          })}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="relative z-50 flex h-10 w-10 items-center justify-center rounded border border-[#1E3843] bg-[#07090F] text-[#F2EBDD] md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A2A]"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-[#07090F] pt-24 px-6 pb-8 md:hidden flex flex-col justify-between">
          <div className="flex flex-col divide-y divide-[#1E3843]">
            {NAV_LINKS.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileOpen(false);
                    navigateWithTransition(link.path);
                  }}
                  className={`py-4 font-cinzel text-2xl font-medium transition-colors ${
                    isActive ? 'text-[#FF8A2A]' : 'text-[#F2EBDD]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#C9C3B8]">
            Sat 20 Mar 2027 • COEP Boat Club, Pune
          </p>
        </div>
      )}
    </header>
  );
}

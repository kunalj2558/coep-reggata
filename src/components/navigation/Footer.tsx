import { Link } from 'react-router-dom';
import { useSiteConfig } from '@/context/SiteConfigContext';

const FOOTER_LINKS = [
  {
    heading: 'Navigate',
    links: [
      { label: 'Events', path: '/events' },
      { label: 'Schedule', path: '/schedule' },
      { label: 'Gallery', path: '/gallery' },
      { label: 'Team', path: '/team' },
    ],
  },
  {
    heading: 'Experience',
    links: [
      { label: 'Legacy', path: '/legacy' },
      { label: 'Boats', path: '/boats' },
      { label: 'River Course', path: '/rivercourse' },
      { label: 'Jaldoot', path: '/jaldoot' },
    ],
  },
  {
    heading: 'Connect',
    links: [
      { label: 'Partners', path: '/partners' },
      { label: 'Contact', path: '/contact' },
      { label: 'Digital Pass', path: '/passes' },
      { label: 'Quiz', path: '/quiz' },
    ],
  },
] as const;

const SOCIAL_LINKS = [
  { label: 'Instagram', url: 'https://www.instagram.com/coepregatta', handle: '@coepregatta' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/company/coepregatta/', handle: 'coepregatta' },
  { label: 'X (Twitter)', url: 'https://x.com/CoepRegatta', handle: '@CoepRegatta' },
] as const;

export default function Footer() {
  const { isTabVisible } = useSiteConfig();

  return (
    <footer className="relative overflow-hidden border-t border-molten-gold/20 bg-river-abyss">
      {/* Subtle oversized editorial watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap font-cinzel text-[90px] sm:text-[150px] lg:text-[210px] font-black tracking-[0.08em] text-molten-gold/[0.04] leading-none"
      >
        REGATTA 99
      </div>

      {/* Upper section */}
      <div className="relative z-10 mx-auto max-w-7xl px-6 pb-16 pt-20 lg:px-8">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-5">
            <h2 className="font-cinzel text-4xl font-bold tracking-tight text-gradient-gold lg:text-5xl">
              REGATTA
              <span className="font-playfair italic text-steel-dim">.</span>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-steel">
              The flow of tradition continues. Witness the 99th edition of
              India&apos;s most prestigious boating heritage — forged through
              generations on the banks of the Mula River.
            </p>
            <div className="mt-8 inline-block rounded-lg border border-molten-gold/20 bg-river-surface/50 px-5 py-3">
              <p className="font-cinzel text-xs font-bold tracking-[0.3em] text-champagne">
                99 YEARS STRONG
              </p>
              <p className="mt-1 font-playfair text-xs italic text-steel">
                &ldquo;Every stroke a story, every wave a memory.&rdquo;
              </p>
            </div>
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-4">
            {FOOTER_LINKS.map((group) => {
              const visibleLinks = group.links.filter((link) => isTabVisible(link.path));
              if (visibleLinks.length === 0) return null;
              return (
                <div key={group.heading}>
                  <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-steel-dim">
                    {group.heading}
                  </h4>
                  <ul className="mt-4 space-y-3">
                    {visibleLinks.map((link) => (
                      <li key={link.path}>
                        <Link
                          to={link.path}
                          className="text-sm text-steel transition-colors hover:text-champagne"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          {/* Contact & Socials */}
          <div className="lg:col-span-3">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-steel-dim">
              Get in Touch
            </h4>
            <div className="mt-4 space-y-2 text-sm text-steel">
              <p>
                COEP Boat Club,
                <br />
                Shivajinagar, Pune 411005
              </p>
              <a
                href="mailto:boatclub@coeptech.ac.in"
                className="block text-champagne underline-offset-4 transition-colors hover:underline"
              >
                boatclub@coeptech.ac.in
              </a>
            </div>
            <h4 className="mt-8 text-[10px] font-bold uppercase tracking-[0.4em] text-steel-dim">
              Socials
            </h4>
            <ul className="mt-3 space-y-2">
              {SOCIAL_LINKS.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-steel transition-colors hover:text-champagne"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-river-mist/30 bg-obsidian/50">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-5 text-xs text-steel-dim sm:flex-row lg:px-8">
          <p>&copy; {new Date().getFullYear()} COEP Boat Club Regatta. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/admin" className="text-steel-dim hover:text-molten-gold transition-colors font-mono text-[11px]">
              Coordinator Control
            </Link>
            <p className="font-cinzel tracking-[0.2em] text-molten-gold/60">
              FORGED IN LEGACY
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

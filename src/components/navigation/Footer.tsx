import { Link } from 'react-router-dom';
import { REGATTA_METADATA } from '@/data/regattaData';

const FOOTER_GROUPS = [
  {
    heading: 'Festival',
    links: [
      { label: 'Events', path: '/events' },
      { label: 'Schedule', path: '/schedule' },
      { label: 'Gallery', path: '/gallery' },
    ],
  },
  {
    heading: 'Boat Club',
    links: [
      { label: 'Legacy (1928–2027)', path: '/legacy' },
      { label: 'Visit & Directions', path: '/visit' },
      { label: 'Team', path: '/team' },
      { label: 'Partners', path: '/partners' },
    ],
  },
] as const;

const SOCIAL_LINKS = [
  { label: 'Instagram', url: 'https://www.instagram.com/coepregatta' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/company/coepregatta/' },
  { label: 'X', url: 'https://x.com/CoepRegatta' },
] as const;

export default function Footer() {
  return (
    <footer className="border-t border-[#1E3843] bg-[#07090F] text-[#F2EBDD]">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-5 space-y-4">
            <img
              src="/regatta-99-logo.png"
              alt="99th Regatta - Forge in Legacy"
              width={533}
              height={230}
              className="regatta-logo-adaptive h-14 sm:h-16 w-auto object-contain"
            />
            <p className="max-w-sm text-sm leading-relaxed text-[#C9C3B8]">
              {REGATTA_METADATA.motto}
            </p>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#FF8A2A]">
              {REGATTA_METADATA.eventDateLabel} • {REGATTA_METADATA.venueShort}
            </p>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 lg:col-span-4">
            {FOOTER_GROUPS.map((group) => (
              <div key={group.heading}>
                <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9CA3AF]">
                  {group.heading}
                </h3>
                <ul className="mt-4 space-y-3">
                  {group.links.map((link) => (
                    <li key={link.path}>
                      <Link
                        to={link.path}
                        className="text-sm text-[#F2EBDD]/85 transition-colors hover:text-[#FF8A2A]"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Venue & Contact */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9CA3AF]">
              COEP Boat Club
            </h3>
            <p className="text-sm leading-relaxed text-[#C9C3B8]">
              Wellesley Road, Shivajinagar,
              <br />
              Pune 411005, Maharashtra
            </p>
            <a
              href="mailto:boatclub@coeptech.ac.in"
              className="block text-sm text-[#F2EBDD] underline underline-offset-4 hover:text-[#FF8A2A]"
            >
              boatclub@coeptech.ac.in
            </a>
            <div className="pt-2 flex items-center gap-5">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.label}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium uppercase tracking-wider text-[#C9C3B8] hover:text-[#FF8A2A] transition-colors"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-[#1E3843] bg-[#05070B]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 py-5 text-xs text-[#9CA3AF] sm:flex-row lg:px-8">
          <p>&copy; {new Date().getFullYear()} COEP Boat Club Regatta. Established 1928.</p>
          <p className="font-cinzel tracking-[0.18em] text-[#FF8A2A]">FORGE IN LEGACY</p>
        </div>
      </div>
    </footer>
  );
}

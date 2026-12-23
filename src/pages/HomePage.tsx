import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import WaterReflectionBar from '@/components/hero/WaterReflectionBar';
import {
  SIGNATURE_EVENTS,
  LOGBOOK_CHAPTERS,
  REGATTA_METADATA,
} from '@/data/regattaData';
import { RegattaEvent, EventCategory } from '@/types';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

const HISTORY_IMAGES: Record<string, string> = {
  '1928': '/gallery/6.jpg',
  '1944': '/gallery/mashaal-fire-crown.jpg',
  '1976': '/gallery/3.jpg',
  '2005': '/gallery/4.jpg',
  '2027': '/gallery/5.jpg',
};

const GALLERY_PREVIEW = [
  { src: '/gallery/5.jpg', alt: 'Mashaal fire crown reflected on the Mula River', span: 'md:col-span-2 md:row-span-2' },
  { src: '/gallery/1.jpg', alt: 'Kayak Ballet formation with Indian flag on the Mula River', span: '' },
  { src: '/gallery/2.jpg', alt: 'Pyrotechnic fountain over the night river', span: '' },
  { src: '/gallery/7.jpg', alt: 'Illuminated wooden punts aligned on the Mula basin', span: '' },
  { src: '/gallery/10.jpg', alt: 'Full fleet formation across the Mula River', span: '' },
];

export default function HomePage() {
  const [events, setEvents] = useState<RegattaEvent[]>(SIGNATURE_EVENTS);

  useEffect(() => {
    async function loadDynamicEvents() {
      if (!isSupabaseConfigured) return;
      try {
        const { data } = await supabase.from('events').select('*').limit(6);
        if (data && data.length > 0) {
          const mapped: RegattaEvent[] = data.map((d: any) => ({
            id: d.id,
            title: d.title,
            category: (d.category as EventCategory) || 'Olympic Racing',
            shortDesc: d.short_desc || d.shortDesc,
            fullDesc: d.full_desc || d.fullDesc || '',
            timing: d.timing,
            period: (d.period as 'Day' | 'Night') || 'Day',
            venue: d.venue || 'COEP Boat Club, Mula River',
            specs: d.specs || {
              length: '7.5 m',
              weight: '25 kg',
              crew: '4 Rowers',
              material: 'Carbon Composite / Teak',
              strokeRate: '28-32 spm',
            },
            image: d.title?.toLowerCase().includes('shell')
              ? '/gallery/6.jpg'
              : d.image || '/gallery/1.jpg',
            historyNote: d.history_note || d.historyNote || '',
          }));
          setEvents(mapped);
        }
      } catch {
        // Fallback to static SIGNATURE_EVENTS
      }
    }
    loadDynamicEvents();
  }, []);

  const chapters = [...LOGBOOK_CHAPTERS].sort((a, b) => Number(a.year) - Number(b.year));

  return (
    <div className="bg-[#07090F] text-[#F2EBDD]">
      {/* ===== 1. FULL-BLEED NIGHT HERO ===== */}
      <section className="relative min-h-[92vh] sm:min-h-screen w-full overflow-hidden flex items-end">
        <picture className="absolute inset-0 h-full w-full">
          <source media="(min-width: 768px)" srcSet="/gallery/5.jpg" />
          <img
            src="/gallery/2.jpg"
            alt="Fire formations reflected on the Mula River at the COEP Boat Club Regatta"
            width={1920}
            height={1280}
            fetchPriority="high"
            className="h-full w-full object-cover object-center"
          />
        </picture>

        {/* Directional dark scrims for WCAG AA legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07090F] via-[#07090F]/45 to-[#07090F]/50"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07090F]/85 via-[#07090F]/35 to-transparent"
        />

        {/* Subtle water-reflection shader along the bottom */}
        <WaterReflectionBar />

        {/* Off-centre editorial title lockup */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-16 pt-32 sm:pb-24 lg:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#FF8A2A]">
              99th COEP Boat Club Regatta • Est. 1928
            </p>
            <h1 className="mt-4 font-cinzel text-5xl sm:text-7xl lg:text-[5.25rem] font-semibold leading-[0.95] tracking-tight text-[#F2EBDD]">
              Forge in Legacy
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#F2EBDD] leading-relaxed">
              {REGATTA_METADATA.eventDateLabel} &bull; {REGATTA_METADATA.venueShort}
            </p>
            <div className="mt-8">
              <Link
                to="/schedule"
                className="inline-flex items-center gap-3 rounded bg-[#A8261F] px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-[#F2EBDD] transition-colors hover:bg-[#8E1F19] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A2A]"
              >
                <span>See the schedule</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== 2. SIGNATURE 3D SCENE SLOT (Phase 3 will mount R3F Flame Formations here) ===== */}
      <section className="border-t border-[#1E3843] bg-[#07090F] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#FF8A2A]">
                Fire on Water
              </p>
              <h2 className="font-cinzel text-3xl sm:text-5xl font-semibold text-[#F2EBDD] leading-tight">
                Light held steady on dark water.
              </h2>
              <p className="text-sm sm:text-base text-[#C9C3B8] leading-relaxed">
                As dusk settles over the Mula River, wooden punts lock together and kerosene torches trace the classic Regatta formations across the basin.
              </p>
              <div className="pt-2 flex flex-wrap gap-6 border-t border-[#1E3843] font-mono text-xs uppercase tracking-wider text-[#C9C3B8]">
                <span>01 Punt Formation</span>
                <span>02 Arrow Formation</span>
                <span>03 99th Edition</span>
              </div>
            </div>
            <div className="lg:col-span-7">
              <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#1E3843] bg-[#10252D]">
                <img
                  src="/gallery/18.jpg"
                  alt="Night river formation at COEP Boat Club"
                  loading="lazy"
                  width={1280}
                  height={800}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07090F]/80 via-transparent to-transparent" />
                <p className="absolute bottom-4 left-4 font-mono text-xs uppercase tracking-wider text-[#F2EBDD]">
                  Mula River Night Basin
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== 3. THE SIX EVENTS ===== */}
      <section className="border-t border-[#1E3843] bg-[#10252D]/35 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10 border-b border-[#1E3843]">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#FF8A2A]">
                Programme
              </p>
              <h2 className="mt-2 font-cinzel text-3xl sm:text-5xl font-semibold text-[#F2EBDD]">
                Six Events on the Mula
              </h2>
            </div>
            <Link
              to="/events"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#FF8A2A] hover:underline underline-offset-4"
            >
              <span>All event details</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {events.slice(0, 6).map((ev) => (
              <article key={ev.id} className="group flex flex-col">
                <div className="aspect-[16/10] w-full overflow-hidden border border-[#1E3843] bg-[#07090F]">
                  <img
                    src={ev.image || '/gallery/1.jpg'}
                    alt={ev.title}
                    loading="lazy"
                    width={800}
                    height={500}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-4 flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#FF8A2A]">
                  <span>{ev.category}</span>
                  <span className="text-[#C9C3B8]">{ev.timing}</span>
                </div>
                <h3 className="mt-2 font-cinzel text-2xl font-semibold text-[#F2EBDD]">
                  {ev.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#C9C3B8]">
                  {ev.shortDesc}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===== 4. HISTORY STRIP (1928 – 2027) ===== */}
      <section className="border-t border-[#1E3843] bg-[#07090F] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10 border-b border-[#1E3843]">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#FF8A2A]">
                1928 – 2027
              </p>
              <h2 className="mt-2 font-cinzel text-3xl sm:text-5xl font-semibold text-[#F2EBDD]">
                Ninety-Nine Years on the Water
              </h2>
            </div>
            <Link
              to="/legacy"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#FF8A2A] hover:underline underline-offset-4"
            >
              <span>Read the full history</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {chapters.map((ch) => (
              <Link
                key={ch.id}
                to="/legacy"
                className="group block border-t-2 border-[#1E3843] pt-4 hover:border-[#FF8A2A] transition-colors"
              >
                <div className="flex items-baseline justify-between">
                  <span className="font-cinzel text-3xl font-semibold text-[#F2EBDD]">
                    {ch.year}
                  </span>
                  <span className="font-mono text-xs text-[#FF8A2A]">
                    Ch. {ch.id}
                  </span>
                </div>
                <div className="mt-3 aspect-[16/10] w-full overflow-hidden border border-[#1E3843] bg-[#10252D]">
                  <img
                    src={HISTORY_IMAGES[ch.year] || '/gallery/1.jpg'}
                    alt={`${ch.year} — ${ch.title}`}
                    loading="lazy"
                    width={640}
                    height={400}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <h3 className="mt-3 font-cinzel text-base font-semibold text-[#F2EBDD] group-hover:text-[#FF8A2A] transition-colors">
                  {ch.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#C9C3B8] line-clamp-3">
                  {ch.text}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== 5. GALLERY PREVIEW ===== */}
      <section className="border-t border-[#1E3843] bg-[#10252D]/35 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10 border-b border-[#1E3843]">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#FF8A2A]">
                Archive
              </p>
              <h2 className="mt-2 font-cinzel text-3xl sm:text-5xl font-semibold text-[#F2EBDD]">
                From the Riverbank
              </h2>
            </div>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#FF8A2A] hover:underline underline-offset-4"
            >
              <span>Open gallery</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {GALLERY_PREVIEW.map((photo, idx) => (
              <Link
                key={idx}
                to="/gallery"
                className={`group relative overflow-hidden border border-[#1E3843] bg-[#07090F] ${photo.span} aspect-[4/3]`}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  width={900}
                  height={675}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== 6. SPONSORS & PARTNERS ===== */}
      <section className="border-t border-[#1E3843] bg-[#07090F] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#FF8A2A]">
              Partnerships
            </p>
            <h2 className="mt-2 font-cinzel text-2xl sm:text-3xl font-semibold text-[#F2EBDD]">
              Support the 99th Regatta
            </h2>
            <p className="mt-2 text-sm text-[#C9C3B8] leading-relaxed">
              Partner with the COEP Boat Club Regatta on Saturday, 20 March 2027. Verified sponsors for this edition will be published here once confirmed.
            </p>
          </div>
          <Link
            to="/partners"
            className="inline-flex shrink-0 items-center gap-2 rounded border border-[#FF8A2A] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#FF8A2A] transition-colors hover:bg-[#FF8A2A] hover:text-[#07090F]"
          >
            <span>Partner with us</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
}

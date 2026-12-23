import { useState, useEffect, useMemo, useRef, lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { ChevronDown, ChevronLeft, ChevronRight, ArrowRight, Flame, Pause, Play, Calendar, MapPin } from 'lucide-react';
import Button from '@/components/ui/Button';
import MarqueeRibbon from '@/components/ui/MarqueeRibbon';
import AnimatedCounter from '@/components/ui/AnimatedCounter';
import HeritageTimeline from '@/components/home/HeritageTimeline';
import { SIGNATURE_EVENTS, REGATTA_METADATA } from '@/data/regattaData';
import { RegattaEvent, EventCategory } from '@/types';
import { useTheme } from '@/context/ThemeContext';
import { useSiteConfig } from '@/context/SiteConfigContext';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

// Lazy load 3D Canvas to guarantee that 3D rendering never blocks initial render
const MulaRiverCanvas = lazy(() => import('@/components/hero/MulaRiverCanvas'));

const DEFAULT_REGATTA_DATE = new Date(REGATTA_METADATA.targetDate);

function useCountdown(target: Date) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return useMemo(() => {
    const diff = Math.max(0, target.getTime() - now.getTime());
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    return { days, hours, minutes, seconds, expired: diff === 0 };
  }, [now, target]);
}

function CountdownUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center py-0.5">
      <span className="font-sans text-2xl xs:text-[1.75rem] font-bold tabular-nums tracking-tight !text-[#FAF6EE] sm:text-3xl md:text-[2.25rem] leading-none">
        {String(value).padStart(2, '0')}
      </span>
      <span className="mt-1.5 font-mono text-[8px] xs:text-[9px] font-semibold uppercase tracking-[0.24em] sm:tracking-[0.28em] !text-[#D4AF37]">
        {label}
      </span>
    </div>
  );
}

export default function HomePage() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroContentY = useTransform(heroScroll, [0, 1], ['0%', '18%']);
  const heroOpacity = useTransform(heroScroll, [0, 0.85], [1, 0.15]);

  const [targetDate, setTargetDate] = useState<Date>(DEFAULT_REGATTA_DATE);
  const countdown = useCountdown(targetDate);
  const { theme } = useTheme();
  const { isTabVisible } = useSiteConfig();
  const isLight = theme === 'light';
  const [events, setEvents] = useState<RegattaEvent[]>(SIGNATURE_EVENTS);
  const [inchargeName, setInchargeName] = useState<string>('Dr. Satish Kumbhar');
  const [mount3D, setMount3D] = useState(false);
  const [activePerfIdx, setActivePerfIdx] = useState(0);
  const [perfPaused, setPerfPaused] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMount3D(true), 120);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (events.length <= 1) return;
    const id = window.setInterval(() => {
      if (!perfPaused) {
        setActivePerfIdx((prev) => (prev + 1) % events.length);
      }
    }, 4000);
    return () => window.clearInterval(id);
  }, [perfPaused, events.length]);

  useEffect(() => {
    async function loadDynamicHomeData() {
      if (!isSupabaseConfigured) return;
      try {
        const [{ data: eventData }, { data: settingsData }, { data: inchargeData }] = await Promise.all([
          supabase
            .from('events')
            .select('*')
            .limit(6),
          supabase
            .from('settings')
            .select('value')
            .eq('key', 'general_metadata')
            .maybeSingle(),
          supabase
            .from('team_members')
            .select('name')
            .eq('id', 'ri')
            .maybeSingle(),
        ]);

        if (inchargeData?.name) {
          setInchargeName(inchargeData.name);
        }

        if (settingsData?.value?.targetDate) {
          const parsed = new Date(settingsData.value.targetDate);
          if (!isNaN(parsed.getTime())) {
            setTargetDate(parsed);
          }
        }

        if (eventData && eventData.length > 0) {
          const mapped: RegattaEvent[] = eventData.map((d: any) => ({
            id: d.id,
            title: d.title,
            category: (d.category as EventCategory) || 'Olympic Racing',
            shortDesc: d.short_desc || d.shortDesc,
            fullDesc: d.full_desc || d.fullDesc || '',
            timing: d.timing,
            period: (d.period as 'Day' | 'Night') || 'Day',
            venue: d.venue || 'Mula River Arena',
            specs: d.specs || {
              length: '7.5 m',
              weight: '25 kg',
              crew: '4 Rowers',
              material: 'Carbon Composite / Teak',
              strokeRate: '28-32 spm',
            },
            image: d.title?.toLowerCase().includes('shell') ? '/events/shell-games.jpg' : (d.image || '/gallery/1.jpg'),
            historyNote: d.history_note || d.historyNote || 'Historic event of the COEP Boat Club Regatta since 1928.',
          }));
          setEvents(mapped);
        }
      } catch (err) {
        // fallback
      }
    }
    loadDynamicHomeData();
  }, []);

  return (
    <>
      {/* ===== HERO SECTION: THE MULA RIVER NOCTURNE ===== */}
      <section ref={heroRef} className="relative flex min-h-screen flex-col items-center justify-start overflow-hidden px-4 sm:px-6 pt-24 sm:pt-24 md:pt-28 pb-14">
        {/* 3D River Surface with Embers & Boat Silhouette */}
        {mount3D ? (
          <Suspense
            fallback={
              <div
                className={`absolute inset-0 transition-colors duration-500 ${
                  isLight
                    ? 'bg-gradient-to-b from-[#FAF6EE] via-[#dce5e8] to-[#244752]'
                    : 'bg-gradient-to-b from-[#0B0E14] via-[#111b26] to-[#162c36]'
                } opacity-90`}
              />
            }
          >
            <MulaRiverCanvas />
          </Suspense>
        ) : (
          <div
            className={`absolute inset-0 ${
              isLight
                ? 'bg-gradient-to-b from-[#FAF6EE] via-[#dce5e8] to-[#244752]'
                : 'bg-gradient-to-b from-[#0B0E14] via-[#111b26] to-[#162c36]'
            } opacity-90`}
          />
        )}

        {/* Cinematic Vignette adapted to preserve crisp water clarity */}
        <div
          className={`absolute inset-0 pointer-events-none transition-colors duration-500 ${
            isLight
              ? 'bg-[radial-gradient(ellipse_85%_65%_at_50%_40%,transparent_58%,rgba(250,248,245,0.16)_100%)]'
              : 'bg-[radial-gradient(ellipse_85%_65%_at_50%_40%,transparent_48%,rgba(6,7,9,0.28)_100%)]'
          }`}
        />

        {/* Ambient Gold & Ember Flares */}
        <div className="pointer-events-none absolute left-1/2 top-1/3 h-[320px] sm:h-[500px] w-[340px] sm:w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-molten-gold/[0.04] blur-[100px] sm:blur-[140px]" />

        {/* Hero Content with Smooth Scroll Parallax */}
        <motion.div
          style={{ y: heroContentY, opacity: heroOpacity }}
          className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto w-full"
        >
          {/* Archival Edition Stamp (Immediately visible for fast LCP) */}
          <div className="mb-3 sm:mb-4 inline-flex items-center gap-3">
            <span className="h-px w-6 sm:w-10 bg-mashaal-ember/55" />
            <span className="font-mono text-xs font-bold tracking-[0.26em] uppercase text-mashaal-ember">
              99th Edition
            </span>
            <span className="text-molten-gold text-xs">•</span>
            <span className="font-mono text-xs tracking-[0.22em] uppercase text-steel">
              COEP Boat Club
            </span>
            <span className="h-px w-6 sm:w-10 bg-mashaal-ember/55" />
          </div>

          {/* Editorial Serif Hero Typography (Zero opacity-0 delay for instant FCP/LCP) */}
          <h1 className="font-cinzel text-4xl xs:text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] xl:text-[6.25rem] font-semibold leading-[0.94] tracking-tight px-2 text-steel-light">
            <span>FORGE IN </span>
            <span className="font-playfair italic font-medium text-mashaal-ember">Legacy</span>
          </h1>

          {/* Balanced Tagline + Event Date & Venue */}
          <p
            className={`mt-2.5 sm:mt-3 max-w-2xl font-playfair italic text-base sm:text-xl md:text-[1.35rem] leading-snug tracking-wide ${
              isLight ? '!text-[#13293D]' : '!text-[#FAF6EE]/95'
            }`}
          >
            Ninety-nine years of rowing, grit, and river tradition.
          </p>

          <div
            className={`mt-2.5 inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-mono uppercase tracking-[0.16em] ${
              isLight ? '!text-[#1E3A5F]' : '!text-[#D4AF37]'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Calendar size={13} className="text-mashaal-ember" />
              Sat 20 Feb 2027
            </span>
            <span aria-hidden="true" className="opacity-50">•</span>
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <MapPin size={13} className="text-mashaal-ember" />
              Sangam Basin, Pune
            </span>
          </div>

          {/* Sculpted Brass & Navy Regatta Chronometer */}
          <div className="mt-10 sm:mt-16 md:mt-20 w-full max-w-sm sm:max-w-lg">
            <div
              className={`relative rounded-xl border px-3 py-3.5 sm:px-7 sm:py-4 backdrop-blur-md ring-1 ring-inset ring-[#D4AF37]/15 ${
                isLight
                  ? 'border-[#C9A050]/45 bg-[#0F2336]/92 text-white shadow-[0_18px_40px_-12px_rgba(15,35,54,0.55)]'
                  : 'border-[#C9A050]/30 bg-[#0B0E14]/88 text-white shadow-[0_18px_42px_rgba(0,0,0,0.68)]'
              }`}
            >
              <p className="mb-2.5 font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.28em] !text-[#D4AF37]">
                Until the 99th Regatta
              </p>
              <div className="grid grid-cols-4 divide-x divide-[#C9A050]/25">
                <div className="px-2 sm:px-4"><CountdownUnit value={countdown.days} label="Days" /></div>
                <div className="px-2 sm:px-4"><CountdownUnit value={countdown.hours} label="Hours" /></div>
                <div className="px-2 sm:px-4"><CountdownUnit value={countdown.minutes} label="Minutes" /></div>
                <div className="px-2 sm:px-4"><CountdownUnit value={countdown.seconds} label="Seconds" /></div>
              </div>
            </div>
          </div>

          {/* Call to Actions (Visitor-focused primary + browse secondary) */}
          <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row w-full sm:w-auto items-stretch sm:items-center justify-center gap-3 sm:gap-4 px-3 sm:px-0">
            {isTabVisible('/schedule') && (
              <Link to="/schedule" className="w-full sm:w-auto">
                <Button variant="primary" size="lg" className="w-full flex items-center justify-center gap-2">
                  <span>View Schedule</span>
                  <ArrowRight size={16} />
                </Button>
              </Link>
            )}
            {isTabVisible('/events') && (
              <Link to="/events" className="w-full sm:w-auto">
                <Button variant="secondary" size="lg" className="w-full justify-center">
                  Discover Events
                </Button>
              </Link>
            )}
            {isTabVisible('/passes') && (
              <Link to="/passes" className="w-full sm:w-auto">
                <Button variant="ember" size="lg" className="w-full flex items-center justify-center gap-2">
                  <Flame size={16} />
                  <span>Claim Spectator Pass</span>
                </Button>
              </Link>
            )}
          </div>
        </motion.div>

        {/* Subtle Bottom Edge Fade into Marquee & Content */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-b from-transparent to-river-abyss/90"
        />

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8, duration: 0.6 }}
          className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-10"
        >
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ChevronDown className="h-5 w-5 sm:h-6 sm:w-6 text-molten-gold/60" />
          </motion.div>
        </motion.div>
      </section>

      {/* ===== KINETIC HERITAGE MARQUEE RIBBON ===== */}
      <MarqueeRibbon />

      {/* ===== ARCHITECTURAL STATS LEDGER (BORDERLESS) ===== */}
      <section className="relative border-b border-river-mist bg-river-abyss px-4 sm:px-6 py-12 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 divide-y xs:divide-y-0 lg:divide-x divide-river-mist">
            {[
              {
                num: 1928,
                suffix: '',
                label: 'Year Established',
                desc: 'Started on the banks of the Mula River in Pune.',
              },
              {
                num: 99,
                suffix: 'th',
                label: 'Edition Milestone',
                desc: 'Continuous student tradition leading toward 2028.',
              },
              {
                num: 12000,
                suffix: '+',
                label: 'Annual Spectators',
                desc: 'Students, alumni, and Pune residents along the river.',
              },
              {
                textValue: 'Limca Record',
                label: 'National Recognition',
                desc: "Listed in the Limca Book of Records as India's oldest college festival.",
              },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                viewport={{ once: true, margin: '-40px' }}
                className="px-4 py-6 lg:px-8 lg:py-2"
              >
                <span className="font-cinzel text-3xl sm:text-4xl font-semibold text-steel-light">
                  {stat.textValue ? (
                    stat.textValue
                  ) : (
                    <AnimatedCounter
                      target={stat.num!}
                      suffix={stat.suffix}
                      formatNumber={stat.num !== 1928}
                    />
                  )}
                </span>
                <p className="mt-2 font-mono text-xs font-bold uppercase tracking-[0.2em] text-mashaal-ember">
                  {stat.label}
                </p>
                <p className="mt-1.5 text-xs text-steel leading-relaxed">{stat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== SIGNATURE PERFORMANCES: CONTINUOUS LOOPING RIVER STAGE + FILMSTRIP ===== */}
      <section className="bg-obsidian px-4 sm:px-6 py-16 sm:py-24 lg:px-8 relative overflow-hidden">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 sm:mb-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.32em] text-mashaal-ember">
                On the Mula River - Est. 1928
              </span>
              <h2 className="mt-2 font-cinzel text-3xl sm:text-5xl font-semibold text-steel-light">
                Signature <span className="italic font-normal text-mashaal-ember">Performances</span>
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPerfPaused((p) => !p)}
                aria-label={perfPaused ? 'Resume slideshow' : 'Pause slideshow'}
                title={perfPaused ? 'Resume slideshow' : 'Pause slideshow'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-river-mist bg-river-surface text-steel-light hover:border-molten-gold transition-colors"
              >
                {perfPaused ? <Play size={13} /> : <Pause size={13} />}
              </button>
              <span className="font-mono text-xs text-steel-dim tabular-nums">
                {String(activePerfIdx + 1).padStart(2, '0')} / {String(events.length).padStart(2, '0')}
              </span>
              {isTabVisible('/events') && (
                <Link
                  to="/events"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-river-mist bg-river-surface px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-steel-light hover:border-molten-gold transition-colors"
                >
                  <span>All Events</span>
                  <ArrowRight size={13} />
                </Link>
              )}
            </div>
          </div>

          {(() => {
            const activeEvent = events[activePerfIdx] || events[0];
            if (!activeEvent) return null;
            return (
              <div className="space-y-4 sm:space-y-5">
                {/* 1. Sharp Split Exhibition Stage (Photo never over-stretched or blurred!) */}
                <div
                  className="relative overflow-hidden rounded-2xl border border-river-mist bg-river-surface shadow-[0_20px_50px_-16px_rgba(11,19,43,0.22)]"
                  onMouseEnter={() => setPerfPaused(true)}
                  onMouseLeave={() => setPerfPaused(false)}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                    {/* Left: Crisp, Native-Sharpness Photograph (No heavy dark fog or zoom blur) */}
                    <div className="lg:col-span-7 relative h-[280px] xs:h-[340px] sm:h-[420px] lg:h-[460px] overflow-hidden bg-[#0B0E14]">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={activeEvent.id}
                          initial={{ opacity: 0, x: 45 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -45 }}
                          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                          className="absolute inset-0"
                        >
                          <img
                            src={activeEvent.image || '/events/kayak.jpg'}
                            alt={activeEvent.title}
                            className="h-full w-full object-cover object-center"
                            onError={(e) => {
                              const target = e.currentTarget;
                              target.onerror = null;
                              target.src = '/events/kayak.jpg';
                            }}
                          />
                          {/* Light edge vignette only so photo stays crystal clear */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15 pointer-events-none" />
                        </motion.div>
                      </AnimatePresence>

                      {/* Crisp Corner Badge */}
                      <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-2 rounded-lg bg-[#0B0E14]/80 backdrop-blur-md border border-white/15 px-3 py-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#D4AF37]" />
                        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] !text-[#FAF6EE]">
                          {activeEvent.category} • {activeEvent.period}
                        </span>
                      </div>

                      {/* Prev / Next Controls on Photo Corner */}
                      <div className="absolute bottom-4 right-4 z-10 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setActivePerfIdx((prev) => (prev - 1 + events.length) % events.length)
                          }
                          aria-label="Previous event"
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0B0E14]/80 backdrop-blur-md border border-white/20 !text-[#FAF6EE] hover:border-[#D4AF37] hover:!text-[#D4AF37] transition-colors"
                        >
                          <ChevronLeft size={17} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setActivePerfIdx((prev) => (prev + 1) % events.length)}
                          aria-label="Next event"
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0B0E14]/80 backdrop-blur-md border border-white/20 !text-[#FAF6EE] hover:border-[#D4AF37] hover:!text-[#D4AF37] transition-colors"
                        >
                          <ChevronRight size={17} />
                        </button>
                      </div>
                    </div>

                    {/* Right: Clean, Concise Humanized Information Panel */}
                    <div className="lg:col-span-5 p-6 sm:p-9 lg:p-11 flex flex-col justify-center gap-8 bg-river-surface">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`panel-${activeEvent.id}`}
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                          className="space-y-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-river-mist pb-3">
                            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-mashaal-ember">
                              {activeEvent.category}
                            </span>
                            <span className="font-mono text-[11px] text-steel-dim">
                              {activeEvent.venue}
                            </span>
                          </div>

                          <h3 className="font-playfair text-3xl sm:text-[2.35rem] font-semibold text-steel-light leading-[1.15] tracking-tight">
                            {activeEvent.title}
                          </h3>

                          <p className="text-sm sm:text-[15.5px] text-steel leading-[1.7] font-normal">
                            {activeEvent.shortDesc}
                          </p>
                        </motion.div>
                      </AnimatePresence>

                      <div className="mt-8 pt-4 border-t border-river-mist flex items-center justify-between">
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-steel-dim">
                          {activeEvent.period} Session
                        </span>
                        {isTabVisible('/events') && (
                          <Link
                            to="/events"
                            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-mashaal-ember hover:text-steel-light transition-colors"
                          >
                            <span>Explore Event</span>
                            <ArrowRight size={14} />
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Continuous Loop Progress Bar */}
                  {!perfPaused && (
                    <motion.div
                      key={`progress-${activePerfIdx}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 4.0, ease: 'linear' }}
                      style={{ transformOrigin: 'left center' }}
                      className="absolute bottom-0 left-0 right-0 h-[3px] bg-mashaal-ember z-30"
                    />
                  )}
                </div>

                {/* 2. Interactive Looping Filmstrip Dock */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
                  {events.map((event, idx) => {
                    const isActive = idx === activePerfIdx;
                    return (
                      <button
                        key={event.id}
                        type="button"
                        onClick={() => setActivePerfIdx(idx)}
                        className={`group relative overflow-hidden rounded-xl border p-2 text-left transition-all duration-300 ${
                          isActive
                            ? 'border-mashaal-ember bg-river-surface shadow-md -translate-y-0.5'
                            : 'border-river-mist bg-river-surface/50 hover:border-molten-gold/60 hover:-translate-y-0.5'
                        }`}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="filmstripActiveBar"
                            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                            className="absolute inset-x-0 top-0 h-[3px] bg-mashaal-ember z-10"
                          />
                        )}
                        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#0B0E14] mb-2">
                          <img
                            src={event.image || '/events/kayak.jpg'}
                            alt={event.title}
                            loading="lazy"
                            className={`h-full w-full object-cover object-center transition-transform duration-500 ${
                              isActive ? 'scale-105' : 'opacity-80 group-hover:opacity-100 group-hover:scale-105'
                            }`}
                          />
                          <span className="absolute top-1.5 left-1.5 rounded bg-[#0B0E14]/80 px-1.5 py-0.5 font-mono text-[8px] font-bold !text-[#FAF6EE]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>
                        <p className="font-cinzel text-xs sm:text-sm font-semibold text-steel-light truncate">
                          {event.title}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* ===== HORIZONTAL 1928–2027 HERITAGE ARCHIVE REEL ===== */}
      <HeritageTimeline />

      {/* ===== ALUMNI & FACULTY CHRONICLES: VOICES OF THE MULA ===== */}
      <section className="relative border-t border-river-mist bg-river-abyss px-4 sm:px-6 py-20 sm:py-28 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <span className="font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.35em] text-mashaal-ember">
              Living Heritage • Est. 1928
            </span>
            <h2 className="mt-3 font-cinzel text-3xl sm:text-5xl font-semibold text-steel-light">
              Voices of the Mula River
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-xs sm:text-sm text-steel leading-relaxed">
              Words from the faculty and crews who shaped the Boat Club.
            </p>
          </div>

          {/* Open Editorial Pull-Quotes (No Heavy Boxes) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
            {[
              {
                quote: "Practice begins before sunrise on the Mula. What students take away from those mornings at the Boat Club stays with them long after they graduate.",
                author: inchargeName,
                title: "Regatta Incharge",
                batch: "COEP Technological University",
              },
              {
                quote: "Standing on a wooden punt in the dark with a lit mashaal is something you never forget. Everyone moves together in complete silence except for the oars.",
                author: "Er. Vijay Shinde",
                title: "Alumni Stroke Rower",
                batch: "Batch of 1984 • Alumni Rowers Guild",
              },
              {
                quote: "The Boat Club taught us patience and trust in the crew sitting behind you. Coming back to the riverbanks every year feels like coming home.",
                author: "Priya Deshpande",
                title: "National Rowing Medalist",
                batch: "Batch of 2012",
              },
            ].map((t, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                viewport={{ once: true, margin: '-40px' }}
                className="border-l-2 border-mashaal-ember/70 pl-6 flex flex-col justify-between"
              >
                <p className="font-playfair text-base sm:text-lg italic leading-relaxed text-steel-light">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="mt-6 pt-4 border-t border-river-mist">
                  <h3 className="font-cinzel text-lg font-semibold text-steel-light">{t.author}</h3>
                  <p className="text-xs text-mashaal-ember font-medium mt-0.5">{t.title}</p>
                  <p className="text-xs font-mono text-steel-dim mt-0.5">{t.batch}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Centenary Horizon Callout */}
          <div className="mt-20 rounded-xl border border-river-mist bg-river-surface p-8 sm:p-12 text-center shadow-sm">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-mashaal-ember block mb-2">
              1928 – 2028 • The Centenary Horizon
            </span>
            <h2 className="font-cinzel text-2xl sm:text-4xl font-semibold text-steel-light max-w-3xl mx-auto">
              Road to the 100th Centenary
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-steel max-w-xl mx-auto leading-relaxed">
              Browse the 1928–2027 archive or add your own Boat Club memory.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              {isTabVisible('/legacy') && (
                <Link to="/legacy" className="w-full sm:w-auto">
                  <Button variant="primary" size="lg" className="w-full">
                    Open 1928 Chronicle
                  </Button>
                </Link>
              )}
              {isTabVisible('/memories') && (
                <Link to="/memories" className="w-full sm:w-auto">
                  <Button variant="secondary" size="lg" className="w-full">
                    Submit Alumni Story
                  </Button>
                </Link>
              )}
              {isTabVisible('/passes') && (
                <Link to="/passes" className="w-full sm:w-auto">
                  <Button variant="ember" size="lg" className="w-full flex items-center justify-center gap-2">
                    <Flame size={15} />
                    <span>Get VIP / Spectator Pass</span>
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

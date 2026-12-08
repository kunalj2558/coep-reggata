import { useState, useEffect, useMemo, useRef, lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { ChevronDown, ChevronLeft, ChevronRight, ArrowRight, Flame } from 'lucide-react';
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
    <div className="flex flex-col items-center">
      <span className="font-mono text-xl xs:text-2xl font-bold tabular-nums tracking-tight !text-[#FAF6EE] sm:text-3xl md:text-4xl">
        {String(value).padStart(2, '0')}
      </span>
      <span className="mt-0.5 text-[8px] xs:text-[9px] font-semibold uppercase tracking-[0.22em] sm:tracking-[0.28em] !text-[#D4AF37]/90">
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
            .or('status.eq.published,status.is.null')
            .order('display_order', { ascending: true })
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
            image: d.image || '/gallery/1.jpg',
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
      <section ref={heroRef} className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 sm:px-6 pt-16 sm:pt-20 pb-14">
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

        {/* Cinematic Vignette adapted to preserve dynamic water level visibility */}
        <div
          className={`absolute inset-0 pointer-events-none transition-colors duration-500 ${
            isLight
              ? 'bg-[radial-gradient(ellipse_80%_60%_at_50%_35%,transparent_50%,rgba(250,248,245,0.3)_100%)]'
              : 'bg-[radial-gradient(ellipse_80%_60%_at_50%_35%,transparent_40%,rgba(6,7,9,0.35)_100%)]'
          }`}
        />

        {/* Ambient Gold & Ember Flares */}
        <div className="pointer-events-none absolute left-1/2 top-1/3 h-[320px] sm:h-[500px] w-[340px] sm:w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-molten-gold/[0.04] blur-[100px] sm:blur-[140px]" />

        {/* Hero Content with Smooth Scroll Parallax */}
        <motion.div
          style={{ y: heroContentY, opacity: heroOpacity }}
          className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto w-full"
        >
          {/* Archival Edition Stamp */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.6 }}
            className="mb-3 sm:mb-4 inline-flex items-center gap-2.5 border-b border-molten-gold/45 pb-1.5"
          >
            <span className="font-mono text-[10px] sm:text-xs font-bold tracking-[0.28em] uppercase text-mashaal-ember">
              99th Edition
            </span>
            <span className="text-steel-dim">•</span>
            <span className="font-mono text-[10px] sm:text-xs tracking-[0.24em] uppercase text-steel">
              Est. 1928 • COEP Boat Club
            </span>
          </motion.div>

          {/* Editorial Serif Hero Typography */}
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="font-cinzel text-4xl xs:text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] xl:text-[6.25rem] font-semibold leading-[0.94] tracking-tight px-2 text-steel-light"
          >
            <span>FORGED IN </span>
            <span className="italic font-normal text-mashaal-ember">Legacy</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.65 }}
            className="mt-2.5 sm:mt-3"
          >
            <p className="font-playfair text-base italic sm:text-xl md:text-2xl text-champagne">
              99 Years of Tradition, Passion &amp; Perseverance
            </p>
          </motion.div>

          {/* Core Message - Refined Frosted Parchment Card */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65, duration: 0.65 }}
            className={`mt-4 sm:mt-5 max-w-xl rounded-2xl border px-5 py-3.5 sm:px-7 sm:py-4 backdrop-blur-md transition-colors duration-300 ${
              isLight
                ? 'border-[#13293D]/12 bg-[#FAF6EE]/82 shadow-[0_10px_30px_-10px_rgba(19,41,61,0.14)]'
                : 'border-white/12 bg-[#0B0E14]/68 shadow-[0_12px_32px_rgba(0,0,0,0.45)]'
            }`}
          >
            <p
              className={`text-xs sm:text-[13.5px] md:text-[14.5px] leading-[1.65] font-normal ${
                isLight ? '!text-[#1E293B]' : '!text-slate-200'
              }`}
            >
              Forged in Legacy represents 99 years of tradition, passion, and perseverance that have shaped Regatta into what it is today. Like metal strengthened through fire and pressure, Regatta has grown stronger with every generation, carrying forward the spirit, sacrifices, and achievements of those who came before us. As we approach a historic milestone, we celebrate not just our past, but the responsibility of carrying this extraordinary legacy into the future.
            </p>
          </motion.div>

          {/* Sculpted Brass & Navy Regatta Chronometer */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85, duration: 0.65 }}
            className={`mt-4 sm:mt-6 grid grid-cols-4 divide-x divide-[#C9A050]/25 rounded-2xl border px-2 py-3 sm:px-7 sm:py-4 w-full max-w-sm sm:max-w-lg backdrop-blur-md ${
              isLight
                ? 'border-[#C9A050]/35 bg-[#13293D]/95 text-white shadow-[0_16px_36px_-12px_rgba(19,41,61,0.5)]'
                : 'border-[#C9A050]/25 bg-[#0B0E14]/90 text-white shadow-[0_16px_40px_rgba(0,0,0,0.65)]'
            }`}
          >
            <div className="px-2 sm:px-4"><CountdownUnit value={countdown.days} label="Days" /></div>
            <div className="px-2 sm:px-4"><CountdownUnit value={countdown.hours} label="Hours" /></div>
            <div className="px-2 sm:px-4"><CountdownUnit value={countdown.minutes} label="Minutes" /></div>
            <div className="px-2 sm:px-4"><CountdownUnit value={countdown.seconds} label="Seconds" /></div>
          </motion.div>

          {/* Call to Actions (Above-the-fold fit on Desktop & Mobile) */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.05, duration: 0.65 }}
            className="mt-4 sm:mt-6 flex flex-col sm:flex-row w-full sm:w-auto items-stretch sm:items-center justify-center gap-3 sm:gap-4 px-3 sm:px-0"
          >
            {isTabVisible('/legacy') && (
              <Link to="/legacy" className="w-full sm:w-auto">
                <Button variant="primary" size="lg" className="w-full flex items-center justify-center gap-2">
                  <span>Explore the Legacy</span>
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
          </motion.div>
        </motion.div>

        {/* Seamless Bottom Fade into Marquee & Content */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-river-abyss"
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
                    <AnimatedCounter target={stat.num!} suffix={stat.suffix} />
                  )}
                </span>
                <p className="mt-2 font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-mashaal-ember">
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

                    {/* Right: Clean Editorial Information Panel */}
                    <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between bg-river-surface">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`panel-${activeEvent.id}`}
                          initial={{ opacity: 0, y: 16 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -12 }}
                          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                          className="space-y-4"
                        >
                          <div className="flex items-center justify-between border-b border-river-mist pb-3">
                            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-mashaal-ember">
                              Event {String(activePerfIdx + 1).padStart(2, '0')}
                            </span>
                            <span className="font-mono text-xs font-semibold text-steel-light">
                              {activeEvent.timing}
                            </span>
                          </div>

                          <h3 className="font-cinzel text-3xl sm:text-4xl font-bold text-steel-light leading-tight">
                            {activeEvent.title}
                          </h3>

                          <p className="text-xs sm:text-sm text-steel leading-relaxed">
                            {activeEvent.shortDesc}
                          </p>

                          {/* Accurate Factual Specs */}
                          <div className="pt-2 space-y-2 border-t border-river-mist/70 text-xs">
                            <div className="flex justify-between gap-2">
                              <span className="font-mono text-steel-dim">Venue</span>
                              <span className="font-medium text-steel-light text-right">{activeEvent.venue}</span>
                            </div>
                            <div className="flex justify-between gap-2">
                              <span className="font-mono text-steel-dim">Craft Length</span>
                              <span className="font-medium text-steel-light text-right">{activeEvent.specs.length}</span>
                            </div>
                            <div className="flex justify-between gap-2">
                              <span className="font-mono text-steel-dim">Crew</span>
                              <span className="font-medium text-steel-light text-right">{activeEvent.specs.crew}</span>
                            </div>
                          </div>
                        </motion.div>
                      </AnimatePresence>

                      <div className="mt-6 pt-4 border-t border-river-mist flex items-center justify-between">
                        <span className="font-mono text-[10px] uppercase tracking-widest text-steel-dim">
                          COEP Boat Club
                        </span>
                        {isTabVisible('/events') && (
                          <Link to="/events">
                            <Button variant="primary" size="sm" className="flex items-center gap-1.5">
                              <span>Full Specs</span>
                              <ArrowRight size={13} />
                            </Button>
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
                        <p className="font-mono text-[9px] text-steel-dim truncate mt-0.5">
                          {event.timing}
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
            <p className="mx-auto mt-4 max-w-2xl text-xs sm:text-base text-steel leading-relaxed">
              Reflections from the faculty, alumni rowers, and crews who keep the Boat Club running across generations.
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
                  <h4 className="font-cinzel text-lg font-semibold text-steel-light">{t.author}</h4>
                  <p className="text-xs text-mashaal-ember font-medium mt-0.5">{t.title}</p>
                  <p className="text-[10px] font-mono text-steel-dim mt-0.5">{t.batch}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Centenary Horizon Callout */}
          <div className="mt-20 rounded-xl border border-river-mist bg-river-surface p-8 sm:p-12 text-center shadow-sm">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.28em] text-mashaal-ember block mb-2">
              1928 – 2028 • The Centenary Horizon
            </span>
            <h3 className="font-cinzel text-2xl sm:text-4xl font-semibold text-steel-light max-w-3xl mx-auto">
              Ninety-Nine Years on the Mula River
            </h3>
            <p className="mt-4 text-xs sm:text-sm text-steel max-w-2xl mx-auto leading-relaxed">
              Students, alumni, and faculty who have rowed these waters or carried a Mashaal torch can explore the Boat Club archives or share their own memories.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              {isTabVisible('/legacy') && (
                <Link to="/legacy" className="w-full sm:w-auto">
                  <Button variant="primary" size="lg" className="w-full">
                    Explore Logbook of Legends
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

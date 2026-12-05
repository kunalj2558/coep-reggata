import { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronDown, ArrowRight, ShieldCheck, Flame, Anchor, Award } from 'lucide-react';
import Button from '@/components/ui/Button';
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
      <span className="font-mono text-2xl xs:text-3xl font-bold tabular-nums text-champagne sm:text-4xl md:text-5xl">
        {String(value).padStart(2, '0')}
      </span>
      <span className="mt-1 text-[8px] xs:text-[9px] font-bold uppercase tracking-[0.2em] sm:tracking-[0.3em] text-steel-dim">
        {label}
      </span>
    </div>
  );
}

export default function HomePage() {
  const [targetDate, setTargetDate] = useState<Date>(DEFAULT_REGATTA_DATE);
  const countdown = useCountdown(targetDate);
  const { theme } = useTheme();
  const { isTabVisible } = useSiteConfig();
  const isLight = theme === 'light';
  const [events, setEvents] = useState<RegattaEvent[]>(SIGNATURE_EVENTS);
  const [inchargeName, setInchargeName] = useState<string>('Mr. Satish S. Kumbhar');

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
      <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 sm:px-6 pt-20 sm:pt-24 pb-16">
        {/* 3D River Surface with Embers & Boat Silhouette */}
        <Suspense
          fallback={
            <div
              className={`absolute inset-0 transition-colors duration-500 ${
                isLight
                  ? 'bg-gradient-to-b from-[#faf8f5] via-[#e0f2fe] to-[#0284c7]'
                  : 'bg-gradient-to-b from-[#060709] via-[#09111c] to-[#ffffff]'
              } opacity-90`}
            />
          }
        >
          <MulaRiverCanvas />
        </Suspense>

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

        {/* Hero Content */}
        <div className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto w-full">
          {/* Royal Centenary Insignia Badge */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.7 }}
            className={`mb-5 sm:mb-7 inline-flex items-center gap-2 sm:gap-3 rounded-full border px-4 py-1.5 sm:px-5 sm:py-2 backdrop-blur-xl transition-all duration-300 shadow-md ${
              isLight
                ? 'border-molten-gold/40 bg-gradient-to-r from-amber-50/90 via-white/95 to-amber-50/90 text-amber-950 shadow-[0_2px_15px_rgba(212,175,55,0.15)]'
                : 'border-molten-gold/50 bg-gradient-to-r from-molten-gold/15 via-black/85 to-molten-gold/15 text-champagne shadow-[0_0_25px_rgba(212,175,55,0.2)]'
            }`}
          >
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-molten-gold/20 border border-molten-gold/40 text-molten-gold flex-shrink-0">
              <Flame size={12} className="animate-pulse" />
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2.5 font-cinzel text-[9px] xs:text-[10px] sm:text-xs font-bold tracking-[0.15em] sm:tracking-[0.2em] uppercase">
              <span>99TH REGATTA</span>
              <span className="text-molten-gold/50">•</span>
              <span>EST. 1928</span>
              <span className="text-molten-gold/50">•</span>
              <span className="text-molten-gold">ROAD TO CENTENARY</span>
            </div>
          </motion.div>

          {/* Monumental Hero Typography with Theme-Aware Depth */}
          <motion.h1
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className={`font-cinzel text-4xl xs:text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-black leading-[0.92] sm:leading-[0.88] tracking-tight px-2 transition-all duration-300 ${
              isLight
                ? 'drop-shadow-[0_2px_8px_rgba(179,129,24,0.18)]'
                : 'drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]'
            }`}
          >
            <span className={`text-gradient-gold block ${isLight ? '' : 'text-glow-gold'}`}>
              FORGED IN LEGACY
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65, duration: 0.7 }}
            className="mt-3 sm:mt-5"
          >
            <p
              className={`font-playfair text-xl italic font-bold sm:text-2xl md:text-3xl transition-colors duration-300 ${
                isLight ? 'text-slate-900' : 'text-champagne'
              }`}
            >
              99 Years of Tradition, Passion &amp; Perseverance
            </p>
          </motion.div>

          {/* Core Message */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.8 }}
            className={`mt-4 sm:mt-6 max-w-2xl text-xs sm:text-sm md:text-base leading-relaxed transition-colors duration-300 px-3 ${
              isLight ? 'text-slate-800 font-medium' : 'text-slate-200 font-normal'
            }`}
          >
            Forged in Legacy represents 99 years of tradition, passion, and perseverance that have shaped Regatta into what it is today. Like metal strengthened through fire and pressure, Regatta has grown stronger with every generation, carrying forward the spirit, sacrifices, and achievements of those who came before us. As we approach a historic milestone, we celebrate not just our past, but the responsibility of carrying this extraordinary legacy into the future.
          </motion.p>

          {/* Live Countdown Card (Responsive & Wrap-safe on all screens) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.7 }}
            className={`mt-6 sm:mt-9 flex items-center justify-center gap-2 xs:gap-3 sm:gap-6 rounded-2xl border border-molten-gold/40 px-3 py-3 sm:px-8 sm:py-5 backdrop-blur-xl transition-all duration-300 w-full max-w-xs xs:max-w-sm sm:max-w-none ${
              isLight
                ? 'bg-slate-900/85 text-white shadow-[0_10px_35px_rgba(2,132,199,0.35)]'
                : 'bg-black/90 text-white shadow-[0_10px_40px_rgba(0,0,0,0.7)]'
            }`}
          >
            <CountdownUnit value={countdown.days} label="Days" />
            <span className="text-base xs:text-xl sm:text-2xl text-molten-gold/40 pb-2">:</span>
            <CountdownUnit value={countdown.hours} label="Hours" />
            <span className="text-base xs:text-xl sm:text-2xl text-molten-gold/40 pb-2">:</span>
            <CountdownUnit value={countdown.minutes} label="Minutes" />
            <span className="text-base xs:text-xl sm:text-2xl text-molten-gold/40 pb-2">:</span>
            <CountdownUnit value={countdown.seconds} label="Seconds" />
          </motion.div>

          {/* Call to Actions (Full touch-targets on Mobile, respecting Admin Tab Visibility) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.7 }}
            className="mt-6 sm:mt-9 flex flex-col sm:flex-row w-full sm:w-auto items-stretch sm:items-center justify-center gap-3 sm:gap-4 px-3 sm:px-0"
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
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8, duration: 0.6 }}
          className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ChevronDown className="h-5 w-5 sm:h-6 sm:w-6 text-molten-gold/40" />
          </motion.div>
        </motion.div>
      </section>

      {/* ===== HISTORICAL STATS STRIP ===== */}
      <section className="relative border-y border-molten-gold/20 bg-river-abyss px-4 sm:px-6 py-12 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 xs:grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {[
              {
                value: '1928',
                label: 'Year Established',
                desc: 'Founded on the Mula riverbanks at Pune',
                icon: <Anchor className="text-molten-gold" size={22} />,
              },
              {
                value: '99TH',
                label: 'Edition Milestone',
                desc: 'Uninterrupted heritage towards the 2028 Centenary',
                icon: <Flame className="text-mashaal-ember" size={22} />,
              },
              {
                value: '12,000+',
                label: 'Spectators Annually',
                desc: 'Crowding the riverbanks and Sangam Bridge every February',
                icon: <ShieldCheck className="text-champagne" size={22} />,
              },
              {
                value: 'LIMCA',
                label: 'National Record',
                desc: "Certified in the Limca Book of Records as India's Oldest College Festival",
                icon: <Award className="text-molten-gold" size={22} />,
              },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                viewport={{ once: true }}
                className="card-prestige rounded-2xl p-6 relative overflow-hidden group"
              >
                <div className="absolute top-0 right-0 h-16 w-16 bg-molten-gold/5 rounded-bl-full pointer-events-none transition-all group-hover:scale-125" />
                <div className="flex items-center justify-between">
                  <span className="font-cinzel text-3xl sm:text-4xl font-black text-gold-foil">
                    {stat.value}
                  </span>
                  <div className="p-2 rounded-xl bg-molten-gold/10 border border-molten-gold/20">
                    {stat.icon}
                  </div>
                </div>
                <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.3em] text-molten-gold">
                  {stat.label}
                </p>
                <p className="mt-1 text-xs text-steel leading-relaxed">{stat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== SIGNATURE PERFORMANCES PREVIEW ===== */}
      <section className="bg-obsidian px-4 sm:px-6 py-20 sm:py-28 lg:px-8 relative overflow-hidden">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 sm:mb-20 text-center">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.4em] text-molten-gold">
              Nautical Prowess & Fire Choreography
            </span>
            <h2 className="mt-3 font-cinzel text-3xl sm:text-5xl lg:text-6xl font-black text-gold-foil">
              Signature Performances
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-xs sm:text-base text-steel leading-relaxed">
              From daylight sprint heats to the sacred darkness of the Mashaal Dance — the culmination of 99 years of river mastery.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event, i) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08 * i }}
                viewport={{ once: true }}
                className={`card-prestige group relative flex flex-col justify-between overflow-hidden rounded-2xl p-5 sm:p-6 transition-all duration-500 hover:-translate-y-1.5 ${
                  event.id.includes('mashaal')
                    ? 'hover:border-mashaal-ember/60 hover:shadow-[0_0_35px_rgba(255,69,0,0.25)]'
                    : 'hover:border-molten-gold/50 hover:shadow-[0_0_35px_rgba(212,175,55,0.2)]'
                }`}
              >
                <div>
                  {/* Authentic Regatta Photo Showcase */}
                  <div className="relative h-48 sm:h-52 w-full overflow-hidden rounded-xl mb-4 bg-river-abyss/80 border border-river-mist/30 shadow-inner">
                    <img
                      src={event.image || '/gallery/1.jpg'}
                      alt={event.title}
                      className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                      loading="lazy"
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.onerror = null;
                        target.src = '/gallery/1.jpg';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-black/30 pointer-events-none" />

                    {/* Category Badge & Timing Pills on Image */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
                      <span className={`rounded-full px-3 py-1 text-[9px] font-bold uppercase tracking-widest backdrop-blur-md shadow-sm ${
                        event.id.includes('mashaal')
                          ? 'bg-mashaal-ember/30 text-amber-200 border border-mashaal-ember/50'
                          : 'bg-black/60 text-champagne border border-molten-gold/40'
                      }`}>
                        {event.category}
                      </span>
                      <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md text-champagne/90 border border-white/15 shadow-sm">
                        {event.timing}
                      </span>
                    </div>

                    {/* Period tag at bottom right of image */}
                    <div className="absolute bottom-2.5 right-3 z-10">
                      <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-black/75 backdrop-blur-sm text-steel-dim border border-white/10">
                        {event.period} Regatta
                      </span>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3 className="font-cinzel text-xl sm:text-2xl font-bold text-champagne transition-colors group-hover:text-molten-gold">
                    {event.title}
                  </h3>
                  <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-steel font-light">
                    {event.shortDesc}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-river-mist/30 flex items-center justify-between text-xs">
                  <span className="text-steel-dim font-mono text-[11px]">COEP Boat Club</span>
                  {isTabVisible('/events') && (
                    <Link
                      to="/events"
                      className="font-bold text-molten-gold uppercase tracking-wider flex items-center gap-1.5 group-hover:translate-x-1.5 transition-transform"
                    >
                      <span>Inspect</span>
                      <ArrowRight size={13} />
                    </Link>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== ALUMNI & FACULTY CHRONICLES: VOICES OF THE MULA ===== */}
      <section className="relative border-t border-molten-gold/20 bg-gradient-to-b from-river-abyss via-[#0b0e14] to-river-abyss px-4 sm:px-6 py-20 sm:py-28 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.4em] text-molten-gold">
              Living Heritage • Est. 1928
            </span>
            <h2 className="mt-3 font-cinzel text-3xl sm:text-5xl font-black text-gold-foil">
              Voices of the Mula River
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-xs sm:text-base text-steel leading-relaxed">
              Words from the faculty guardians, national rowers, and alumni whose sweat and spirit forged the Boat Club across generations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                quote: "For 99 unbroken years, the Boat Club has forged engineers into leaders. The discipline learned at 5:00 AM in the chilly Mula mist remains etched in a rower's character for life.",
                author: inchargeName,
                title: "Regatta Incharge & Faculty Leader",
                batch: "COEP Technological University",
              },
              {
                quote: "Standing on the punt in pitch-black darkness, holding the roaring fire torch during the Mashaal Dance, is an emotion that no corporate success can ever match. It is pure brotherhood.",
                author: "Er. Vijay Shinde",
                title: "Veteran Stroke Rower",
                batch: "Batch of 1984 • Alumni Rowers Guild",
              },
              {
                quote: "COEP Boat Club gave me the grit to row for the National Championship. The river taught us that limits exist only until the starter's flag drops. The centenary will be legendary.",
                author: "Priya Deshpande",
                title: "National Rowing Champion",
                batch: "Batch of 2012 • Gold Medalist",
              },
            ].map((t, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.12 }}
                viewport={{ once: true }}
                className="card-prestige rounded-2xl p-6 sm:p-8 flex flex-col justify-between"
              >
                <div>
                  <span className="font-playfair text-4xl sm:text-5xl text-molten-gold/30 block mb-2 leading-none">“</span>
                  <p className="font-playfair text-sm sm:text-base italic text-amber-100/90 leading-relaxed font-light">
                    {t.quote}
                  </p>
                </div>
                <div className="mt-6 pt-5 border-t border-molten-gold/15">
                  <h4 className="font-cinzel text-base font-bold text-champagne">{t.author}</h4>
                  <p className="text-xs text-molten-gold font-medium mt-0.5">{t.title}</p>
                  <p className="text-[10px] font-mono text-steel-dim mt-0.5">{t.batch}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Centenary Countdown Callout */}
          <div className="mt-16 rounded-3xl border border-molten-gold/30 bg-gradient-to-r from-molten-gold/15 via-champagne/10 to-amber-600/15 p-8 sm:p-12 text-center backdrop-blur-xl">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.3em] text-molten-gold block mb-2">
              The Centenary Horizon (1928 – 2028)
            </span>
            <h3 className="font-cinzel text-2xl sm:text-4xl font-black text-champagne max-w-3xl mx-auto">
              You Are Standing at the Threshold of 100 Years of Nautical Glory
            </h3>
            <p className="mt-4 text-xs sm:text-sm text-steel-light max-w-2xl mx-auto leading-relaxed">
              Every alumnus, faculty mentor, and student who ever stroked an oar or held a Mashaal torch is invited to inscribe their story in the permanent records.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/legacy" className="w-full sm:w-auto">
                <Button variant="primary" size="lg" className="w-full">
                  Explore Logbook of Legends
                </Button>
              </Link>
              <Link to="/memories" className="w-full sm:w-auto">
                <Button variant="secondary" size="lg" className="w-full">
                  Submit Alumni Story
                </Button>
              </Link>
              <Link to="/passes" className="w-full sm:w-auto">
                <Button variant="ember" size="lg" className="w-full flex items-center justify-center gap-2">
                  <Flame size={15} />
                  <span>Get VIP / Spectator Pass</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

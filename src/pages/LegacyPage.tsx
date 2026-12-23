import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, BookOpen, ChevronLeft, ChevronRight, Compass, History, RotateCcw } from 'lucide-react';
import PageWrapper from '@/components/ui/PageWrapper';
import { LOGBOOK_CHAPTERS } from '@/data/regattaData';
import { useTheme } from '@/context/ThemeContext';

type BookState = 'closed' | 'opening' | 'open' | 'closing';

// Chronological order: 1928 (Genesis) -> 1944 -> 1976 -> 2005 -> 2027 (Forged in Legacy)
const CHRONOLOGICAL_CHAPTERS = [...LOGBOOK_CHAPTERS].sort(
  (a, b) => Number(a.year) - Number(b.year)
);

// Vintage Sepia Sun & Nautical Compass Rose (from antique manuscript template)
function VintageSunCompassInk({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {/* Rays */}
      <path
        d="M48 4L52 24L48 20L44 24ZM48 92L52 72L48 76L44 72ZM4 48L24 44L20 48L24 52ZM92 48L72 44L76 48L72 52Z"
        fill="currentColor"
        fillOpacity="0.55"
      />
      <path
        d="M16 16L32 28L28 32ZM80 16L64 28L68 32ZM16 80L32 68L28 64ZM80 80L64 68L68 64Z"
        fill="currentColor"
        fillOpacity="0.35"
      />
      <circle cx="48" cy="48" r="18" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.08" />
      <circle cx="48" cy="48" r="13" stroke="currentColor" strokeWidth="0.9" strokeDasharray="2 2" />
      <text x="48" y="13" textAnchor="middle" fill="currentColor" fontSize="8" fontFamily="serif" fontWeight="bold">N</text>
      <text x="48" y="90" textAnchor="middle" fill="currentColor" fontSize="8" fontFamily="serif" fontWeight="bold">S</text>
      <text x="86" y="51" textAnchor="middle" fill="currentColor" fontSize="8" fontFamily="serif" fontWeight="bold">E</text>
      <text x="10" y="51" textAnchor="middle" fill="currentColor" fontSize="8" fontFamily="serif" fontWeight="bold">W</text>
    </svg>
  );
}

// Vintage Sepia Ink Etching: Rope-Twined Admiralty Anchor
function VintageAnchorInk({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 96"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {/* Ring */}
      <circle cx="40" cy="12" r="7" stroke="currentColor" strokeWidth="2.2" />
      {/* Stock crossbar */}
      <path d="M22 25H58" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="20" cy="25" r="2.2" fill="currentColor" />
      <circle cx="60" cy="25" r="2.2" fill="currentColor" />
      {/* Shank */}
      <path d="M40 19V80" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
      {/* Twined Rope */}
      <path
        d="M40 19C48 26 32 34 40 42C48 50 32 58 40 66C44 70 46 74 42 78"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeDasharray="3 2"
        opacity="0.75"
      />
      {/* Flukes & Arms */}
      <path
        d="M14 58C15 76 28 84 40 84C52 84 65 76 66 58"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path d="M10 62L14 54L20 60Z" fill="currentColor" />
      <path d="M70 62L66 54L60 60Z" fill="currentColor" />
    </svg>
  );
}

// Vintage Sepia Ink Etching: Classic Sailing Vessel & Oars on River Waves
function VintageTallShipEtching({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 260 115"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {/* Subtle Horizon & Sun Arc */}
      <circle cx="202" cy="40" r="18" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 3" opacity="0.5" />
      <path d="M22 86H238" stroke="currentColor" strokeWidth="0.8" opacity="0.35" />

      {/* Ship Hull (wood-plank etching lines) */}
      <path
        d="M52 72C72 86 172 86 198 67L186 84C152 93 90 93 64 83L52 72Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M68 78C105 84 155 83 185 75" stroke="currentColor" strokeWidth="0.9" opacity="0.7" />
      {/* Bowsprit */}
      <path d="M196 68L226 56" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />

      {/* Main & Fore Masts */}
      <path d="M122 76V14M156 75V24M88 76V32" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />

      {/* Rigging Lines */}
      <path
        d="M122 16L62 72M122 16L194 68M156 26L222 57M88 34L56 72"
        stroke="currentColor"
        strokeWidth="0.7"
        opacity="0.55"
      />

      {/* Sails with Etched Shading */}
      <path
        d="M122 20C140 28 144 46 122 56Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M156 28C173 36 175 52 156 62Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <path
        d="M88 36C104 42 106 56 88 64Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      {/* Pennant Flag */}
      <path d="M122 14L138 18L122 22Z" fill="currentColor" fillOpacity="0.65" />

      {/* Hand-drawn River Wave Ripples */}
      <path
        d="M24 94C46 88 64 98 86 93C108 88 126 98 148 93C170 88 190 98 212 93C224 90 232 92 238 94"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.75"
      />
      <path
        d="M42 102C64 97 82 105 104 101C126 97 146 105 168 101C186 98 202 103 218 101"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  );
}

// Ornate Antique Corner Filigree SVG
function CornerFiligree({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={`w-10 h-10 sm:w-12 sm:h-12 pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M4 60V14C4 8.5 8.5 4 14 4H60"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.6"
      />
      <path
        d="M11 46V16C11 13.2 13.2 11 16 11H46"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.4"
      />
      <path
        d="M14 22C14 16 18 14 24 14C19 19 19 24 26 24C21 28 15 26 14 22Z"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.55"
      />
      <circle cx="8" cy="8" r="1.8" fill="currentColor" fillOpacity="0.65" />
    </svg>
  );
}

// Aged Burnt-Edge Parchment CSS Background + Tattered Deckled Edge Clip-Path
const AGED_PARCHMENT_LIGHT = {
  background:
    'radial-gradient(ellipse at 50% 48%, #F2DEC0 0%, #DFBE8A 58%, #B2834A 88%, #73471E 100%)',
};

const AGED_PARCHMENT_DARK = {
  background:
    'radial-gradient(ellipse at 50% 48%, #261D14 0%, #1C140E 65%, #110B07 100%)',
};

// Organic jagged deckled/torn paper edge silhouette (inspired by weathered pirate parchment)
const TORN_PARCHMENT_CLIP =
  'polygon(0.5% 1.2%, 4% 0.3%, 8% 1.1%, 13% 0.2%, 18% 1%, 24% 0.3%, 30% 0.9%, 36% 0.2%, 43% 1.1%, 50% 0.4%, 57% 1%, 64% 0.2%, 71% 1.1%, 78% 0.3%, 85% 1%, 92% 0.2%, 96% 1.1%, 99.4% 0.4%, 99.8% 6%, 99% 12%, 99.7% 19%, 99.1% 27%, 99.8% 35%, 99% 43%, 99.7% 52%, 99.1% 61%, 99.8% 70%, 99% 79%, 99.7% 88%, 99.2% 95%, 99.6% 99.2%, 95% 99.8%, 90% 99%, 84% 99.7%, 77% 99.1%, 70% 99.8%, 63% 99%, 56% 99.7%, 49% 99.1%, 42% 99.8%, 35% 99%, 28% 99.7%, 21% 99.1%, 14% 99.8%, 8% 99.1%, 3% 99.7%, 0.4% 99%, 0.9% 92%, 0.2% 84%, 0.8% 75%, 0.2% 66%, 0.9% 57%, 0.2% 48%, 0.8% 39%, 0.2% 30%, 0.9% 21%, 0.3% 12%, 0.8% 5%)';

export default function LegacyPage() {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [bookState, setBookState] = useState<BookState>('closed');
  const [currentChapterIdx, setCurrentChapterIdx] = useState(0);
  const [flipDirection, setFlipDirection] = useState<1 | -1>(1);
  const openTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    };
  }, []);

  const currentChapter = CHRONOLOGICAL_CHAPTERS[currentChapterIdx] || CHRONOLOGICAL_CHAPTERS[0];
  const dropCap = currentChapter.text.charAt(0).toUpperCase();
  const bodyRemainder = currentChapter.text.slice(1);

  const handleOpenBook = () => {
    if (bookState !== 'closed') return;
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    setBookState('opening');
    // Slow cinematic movie-like reveal: cover swings open (1.45s) + 5 cascading pages flip (~2.65s total)
    openTimerRef.current = window.setTimeout(() => {
      setBookState('open');
    }, 2650);
  };

  const handleCloseBook = () => {
    if (bookState !== 'open') return;
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    setBookState('closing');
    // Smooth, precise reverse closing animation: pages tuck in + leather cover swings shut + rope ties
    openTimerRef.current = window.setTimeout(() => {
      setBookState('closed');
    }, 1750);
  };

  const handleSelectChapter = (idx: number) => {
    setFlipDirection(idx >= currentChapterIdx ? 1 : -1);
    setCurrentChapterIdx(idx);
    if (bookState === 'closed') {
      handleOpenBook();
    }
  };

  const handleNext = () => {
    if (currentChapterIdx < CHRONOLOGICAL_CHAPTERS.length - 1) {
      setFlipDirection(1);
      setCurrentChapterIdx(currentChapterIdx + 1);
    }
  };

  const handlePrev = () => {
    if (currentChapterIdx > 0) {
      setFlipDirection(-1);
      setCurrentChapterIdx(currentChapterIdx - 1);
    }
  };

  const getShortTitle = (year: string) =>
    year === '2027'
      ? 'Forged in Legacy'
      : year === '2005'
        ? 'Limca Record'
        : year === '1976'
          ? 'Golden Fleet'
          : year === '1944'
            ? 'Mashaal Spark'
            : 'Genesis';

  return (
    <PageWrapper className="min-h-screen bg-obsidian px-4 sm:px-6 pt-22 sm:pt-26 pb-20 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Archival Page Header */}
        <div className="text-center mb-5 sm:mb-7">
          <div className="mb-2.5 flex items-center justify-center gap-3">
            <span className="h-[1px] w-10 bg-mashaal-ember/45" />
            <span className="font-manuscript text-xs sm:text-sm italic tracking-[0.22em] uppercase text-mashaal-ember">
              Est. 1928 - Captain&apos;s Archive
            </span>
            <span className="h-[1px] w-10 bg-mashaal-ember/45" />
          </div>
          <h1 className="font-cinzel text-3xl sm:text-5xl font-semibold tracking-tight text-steel-light">
            The Logbook of <span className="italic font-normal text-mashaal-ember">Legends</span>
          </h1>
          <p className="mx-auto mt-2 max-w-xl font-manuscript italic text-sm sm:text-base text-steel">
            Ninety-nine years on the Mula River. Click the 1928 chronicle below to open its pages.
          </p>
        </div>

        {/* Connected Archival Era Timeline Strip (1928 -> 2027) */}
        <div className="relative mb-6 sm:mb-8 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          {CHRONOLOGICAL_CHAPTERS.map((ch, idx) => {
            const isActive = bookState === 'open' && currentChapterIdx === idx;
            return (
              <button
                key={ch.id}
                onClick={() => handleSelectChapter(idx)}
                className={`group relative rounded-md px-3.5 py-1.5 text-[11px] sm:text-xs font-manuscript tracking-wider transition-all duration-300 border ${
                  isActive
                    ? 'bg-[#13293D] border-[#13293D] !text-[#FAF6EE] shadow-[0_6px_18px_-4px_rgba(19,41,61,0.45)]'
                    : isLight
                      ? 'border-[#C6AF88] bg-[#F6ECD7]/75 !text-[#3A2312] hover:border-[#8B2630] hover:bg-[#EFE0BE]'
                      : 'border-[#C9A050]/30 bg-[#1B1510]/80 !text-[#E7E5E4] hover:border-[#C9A050]'
                }`}
              >
                <span className={`font-bold ${isActive ? '!text-[#F3E2A3]' : isLight ? '!text-[#8B2630]' : '!text-[#D4AF37]'}`}>
                  {ch.year}
                </span>
                <span className="mx-1.5 opacity-40">-</span>
                <span>{getShortTitle(ch.year)}</span>
              </button>
            );
          })}
          {bookState === 'open' && (
            <button
              onClick={handleCloseBook}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[11px] font-manuscript tracking-wider transition-colors ${
                isLight
                  ? 'border-[#8B2630]/40 bg-[#F6ECD7]/75 !text-[#8B2630] hover:bg-[#8B2630] hover:!text-white'
                  : 'border-[#C9A050]/40 bg-[#1B1510] !text-[#F3E2A3] hover:border-mashaal-ember'
              }`}
              title="Close & re-tie the chronicle"
            >
              <RotateCcw size={12} />
              <span>Close Book</span>
            </button>
          )}
        </div>

        {/* ============================================================
            CINEMATIC STAGE: CLOSED BOOK -> SLOW COVER OPEN + MULTI-PAGE FLIP -> OPEN BOOK
            ============================================================ */}
        <AnimatePresence mode="wait">
          {bookState !== 'open' ? (
            <motion.div
              key="antique-book-opening-stage"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-8 py-4 sm:py-8"
              style={{ perspective: 2200 }}
            >
              {/* LEFT DESK FLANK: Captain's Chart Coordinates & Era Index */}
              <div className="hidden lg:flex lg:col-span-3 flex-col items-end text-right space-y-5 pr-2">
                <VintageSunCompassInk
                  className={`w-24 h-24 ${
                    isLight ? 'text-[#5C3A18]/55' : 'text-[#C9A050]/45'
                  }`}
                />
                <div className="space-y-1.5 border-r-2 border-molten-gold/35 pr-4">
                  <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-mashaal-ember block font-bold">
                    Mula River Chart
                  </span>
                  <p className="font-manuscript italic text-sm text-steel-light">
                    18°31&apos;49&quot;N • 73°51&apos;42&quot;E
                  </p>
                  <p className="font-manuscript text-xs text-steel-dim">
                    Sangam Basin, Pune
                  </p>
                </div>

                <div className="space-y-2 border-r-2 border-river-mist pr-4 pt-2">
                  <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-steel-dim block">
                    Five Eras Inside
                  </span>
                  <div className="flex flex-col items-end gap-1 font-copperplate text-xs text-steel">
                    {CHRONOLOGICAL_CHAPTERS.map((ch, idx) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => handleSelectChapter(idx)}
                        className="hover:text-mashaal-ember transition-colors"
                      >
                        {ch.year} - {getShortTitle(ch.year)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* CENTER: 3D LEATHER-BOUND CAPTAIN'S LOGBOOK */}
              <div className="lg:col-span-6 flex justify-center">
              <motion.div
                onClick={handleOpenBook}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') handleOpenBook();
                }}
                whileHover={
                  bookState === 'closed'
                    ? { y: -8, rotateY: -6, rotateX: 3, scale: 1.02 }
                    : undefined
                }
                animate={
                  bookState === 'opening'
                    ? { scale: 1.08, y: -4 }
                    : { scale: 1, y: 0 }
                }
                transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-full max-w-[340px] sm:max-w-[420px] aspect-[3/4] cursor-pointer select-none"
                style={{ transformStyle: 'preserve-3d' }}
                aria-label="Open the 1928 Antique Logbook"
              >
                {/* Aged Thick Deckled Paper Block & Back Cover */}
                <div
                  className="absolute inset-y-2.5 left-3 right-0 rounded-r-xl border-2 border-[#3C2010] shadow-[0_32px_70px_-14px_rgba(0,0,0,0.65)] overflow-hidden"
                  style={{
                    background: 'radial-gradient(ellipse at 40% 50%, #EFE0BE 0%, #D9BE8C 75%, #B99660 100%)',
                  }}
                >
                  {/* Visible Aged Page Ridges along right edge */}
                  <div
                    className="absolute inset-y-0 right-0 w-4"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(to right, rgba(90,52,24,0.22) 0px, rgba(90,52,24,0.22) 1px, transparent 1px, transparent 3px)',
                    }}
                  />

                  {/* Faint preview of first parchment page underneath */}
                  <div className="h-full w-full p-7 sm:p-9 flex flex-col justify-between opacity-90">
                    <CornerFiligree className="text-[#6E4D1F]/70" />
                    <div className="text-center space-y-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.28em] !text-[#8B2630]">
                        Unsealing 1928 - 2027
                      </span>
                      <p className="font-cinzel text-xl sm:text-2xl font-bold !text-[#2A1C12]">
                        Turning Through 99 Years...
                      </p>
                    </div>
                    <CornerFiligree className="self-end rotate-180 text-[#6E4D1F]/70" />
                  </div>
                </div>

                {/* CASCADING FLIPPING PARCHMENT PAGES (Open & Reverse Close!) */}
                {(bookState === 'opening' || bookState === 'closing') &&
                  [0, 1, 2, 3, 4].map((pageIdx) => (
                    <motion.div
                      key={`cascade-page-${bookState}-${pageIdx}`}
                      initial={
                        bookState === 'opening'
                          ? { rotateY: 0, opacity: 0.96 }
                          : { rotateY: -172, opacity: 0.25 }
                      }
                      animate={
                        bookState === 'opening'
                          ? { rotateY: -172, opacity: 0.2 }
                          : { rotateY: 0, opacity: 0.95 }
                      }
                      transition={{
                        duration: bookState === 'opening' ? 1.05 : 0.85,
                        delay:
                          bookState === 'opening'
                            ? 0.65 + pageIdx * 0.26
                            : pageIdx * 0.14,
                        ease: [0.32, 0.08, 0.24, 1],
                      }}
                      style={{
                        transformOrigin: 'left center',
                        transformStyle: 'preserve-3d',
                        background:
                          'linear-gradient(to right, #C9AC7B 0%, #EFE0BE 14%, #F5E8CA 70%, #D9BF8E 100%)',
                      }}
                      className="pointer-events-none absolute inset-y-2.5 left-3 right-1 rounded-r-lg border border-[#8A6D3B]/45 shadow-[4px_0_18px_rgba(0,0,0,0.28)] flex items-center justify-center p-8"
                    >
                      <div className="w-full h-full border border-[#8A6D3B]/25 flex flex-col justify-between p-4 opacity-50">
                        <div className="h-2 w-2/3 bg-[#6E4D1F]/20 rounded" />
                        <div className="space-y-2">
                          <div className="h-1.5 w-full bg-[#6E4D1F]/15 rounded" />
                          <div className="h-1.5 w-5/6 bg-[#6E4D1F]/15 rounded" />
                          <div className="h-1.5 w-4/5 bg-[#6E4D1F]/15 rounded" />
                        </div>
                        <span className="font-mono text-[9px] !text-[#5C4630] self-end">
                          Edition {1928 + pageIdx * 24}
                        </span>
                      </div>
                    </motion.div>
                  ))}

                {/* HEAVY WEATHERED LEATHER FRONT COVER (Smooth slow open & precise close) */}
                <motion.div
                  initial={
                    bookState === 'closing'
                      ? { rotateY: -168, opacity: 0.15 }
                      : false
                  }
                  animate={
                    bookState === 'opening'
                      ? { rotateY: -168, opacity: 0.1 }
                      : { rotateY: 0, opacity: 1 }
                  }
                  transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    transformOrigin: 'left center',
                    transformStyle: 'preserve-3d',
                    backfaceVisibility: 'hidden',
                    background:
                      'radial-gradient(circle at 60% 35%, #4A2411 0%, #311508 65%, #1D0B03 100%)',
                  }}
                  className="relative h-full w-full rounded-r-xl rounded-l-md border-2 border-[#5D331B] shadow-[inset_0_0_55px_rgba(0,0,0,0.65),0_22px_55px_rgba(0,0,0,0.5)] p-6 sm:p-8 flex flex-col justify-between overflow-hidden"
                >
                  {/* Worn Leather Scuff & Patina Overlay */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-25 mix-blend-overlay"
                    style={{
                      backgroundImage:
                        'radial-gradient(circle at 20% 25%, rgba(255,220,170,0.35), transparent 45%), radial-gradient(circle at 80% 80%, rgba(0,0,0,0.8), transparent 55%)',
                    }}
                  />

                  {/* Stitched Leather Spine & Raised Ribs */}
                  <div className="absolute inset-y-0 left-0 w-9 sm:w-11 bg-gradient-to-r from-[#140702] via-[#2B1206] to-[#3E1B0B] border-r border-black/50 flex flex-col justify-evenly py-8 px-1.5">
                    {[0, 1, 2, 3].map((rib) => (
                      <div key={rib} className="space-y-1">
                        <div className="h-1.5 rounded-full bg-[#5C2D14]/80 shadow-sm" />
                        <div className="text-center font-mono text-[8px] text-[#C9A050]/45">✕</div>
                      </div>
                    ))}
                  </div>

                  {/* Aged Tarnished Brass Corner Guards */}
                  <div className="absolute top-0 right-0 h-11 w-11 border-t-4 border-r-4 border-[#B0893D]/85 rounded-tr-lg" />
                  <div className="absolute bottom-0 right-0 h-11 w-11 border-b-4 border-r-4 border-[#B0893D]/85 rounded-br-lg" />

                  {/* Woven Hemp Rope Tie */}
                  <motion.div
                    animate={
                      bookState === 'opening'
                        ? { scaleX: 1.25, opacity: 0 }
                        : { scaleX: 1, opacity: 1 }
                    }
                    transition={{ duration: 0.65 }}
                    className="pointer-events-none absolute inset-x-0 top-[56%] -translate-y-1/2 z-20 flex items-center"
                  >
                    <div className="w-full h-2.5 bg-gradient-to-r from-[#7B5A31] via-[#BA9258] to-[#6B4D27] shadow-[0_4px_8px_rgba(0,0,0,0.6)] border-y border-[#3E2810]" />
                    <div className="absolute left-[46%] -translate-x-1/2 flex items-center justify-center">
                      <div className="h-6 w-6 rounded-full bg-[#A88048] border-2 border-[#4A3013] shadow-md" />
                    </div>
                  </motion.div>

                  {/* Official COEP Tech Boat Club Medallion & Gold-Foil Title */}
                  <div className="relative z-10 pl-8 sm:pl-10 flex flex-col items-center text-center pt-3">
                    <div className="flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-full border-2 border-[#C9A050] bg-[#EFE0BE] p-3 overflow-hidden shadow-[0_0_28px_rgba(201,160,80,0.3)]">
                      <img
                        src="/coep-boat-club-logo.png"
                        alt="COEP Tech Boat Club - Row to Win"
                        className="h-full w-full object-contain mix-blend-multiply scale-110"
                      />
                    </div>
                    <span className="mt-4 font-mono text-[9px] sm:text-[10px] tracking-[0.28em] uppercase !text-[#C9A050]">
                      COEP Boat Club • Est. 1928
                    </span>
                    <h2 className="mt-1.5 font-cinzel text-2xl sm:text-3xl font-bold tracking-wide !text-[#F5E8CA] drop-shadow">
                      Logbook of Legends
                    </h2>
                    <div className="mt-2 h-[1px] w-20 bg-[#C9A050]/45" />
                  </div>

                  {/* Interactive Cue */}
                  <div className="relative z-10 pl-8 sm:pl-10 flex flex-col items-center pb-2">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#C9A050]/45 bg-[#160803]/85 px-4 py-2 font-mono text-[10px] sm:text-xs font-semibold uppercase tracking-[0.18em] !text-[#EFE0BE] shadow-lg">
                      <BookOpen size={13} />
                      <span>
                        {bookState === 'opening'
                          ? 'Opening Chronicle...'
                          : bookState === 'closing'
                            ? 'Sealing Chronicle...'
                            : 'Click to Open Logbook'}
                      </span>
                    </span>
                  </div>
                </motion.div>
              </motion.div>
              </div>

              {/* RIGHT DESK FLANK: Tall Ship Sketch, Anchor & Archival Ledger */}
              <div className="hidden lg:flex lg:col-span-3 flex-col items-start text-left space-y-5 pl-2">
                <VintageTallShipEtching
                  className={`w-48 h-auto ${
                    isLight ? 'text-[#5C3A18]/65' : 'text-[#C9A050]/50'
                  }`}
                />
                <div className="space-y-1.5 border-l-2 border-molten-gold/35 pl-4">
                  <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-mashaal-ember block font-bold">
                    Archival Ledger
                  </span>
                  <p className="font-manuscript italic text-base text-steel-light">
                    99 Unbroken Editions
                  </p>
                  <p className="font-copperplate text-xs text-steel leading-relaxed">
                    India&apos;s oldest college festival, recorded on the Mula since February 1928.
                  </p>
                </div>

                <div className="flex items-center gap-3 pl-4 pt-1">
                  <VintageAnchorInk
                    className={`w-8 h-10 ${
                      isLight ? 'text-[#5C3A18]/50' : 'text-[#C9A050]/45'
                    }`}
                  />
                  <div className="font-mono text-[10px] uppercase tracking-widest text-steel-dim">
                    <span className="block text-steel-light font-bold">Limca Record</span>
                    <span>1928 - 2027</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            /* ============================================================
               OPEN ANTIQUE TWO-PAGE 3D BOOK (Fits Screen + Realistic 3D Page Curvature)
               ============================================================ */
            <motion.div
              key="open-antique-book"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              style={{ perspective: 1800 }}
              className="relative mx-auto max-w-3xl"
            >
              {/* 3D Desk-Tilted Leather Hardcover Binding */}
              <div
                className="relative bg-gradient-to-b from-[#33180A] via-[#261208] to-[#1A0B04] p-2 sm:p-3 rounded-lg shadow-[0_32px_65px_-14px_rgba(0,0,0,0.62)]"
                style={{
                  transform: 'rotateX(4deg)',
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* 3D Stacked Page Thickness Ridges (Left, Right & Bottom Deck) */}
                <div
                  className="relative px-2 sm:px-3.5 pt-1 pb-2.5 rounded-sm shadow-inner"
                  style={{
                    background:
                      'repeating-linear-gradient(to right, #B08E5C 0px, #DFC79C 2px, #C1A170 3px, #E8D5AF 5px)',
                  }}
                >
                  {/* Open Two-Page Tattered Weathered Parchment Spread */}
                  <div
                    className="relative overflow-hidden shadow-[0_12px_28px_rgba(0,0,0,0.42)]"
                    style={{
                      ...(isLight ? AGED_PARCHMENT_LIGHT : AGED_PARCHMENT_DARK),
                      clipPath: TORN_PARCHMENT_CLIP,
                    }}
                  >
                    {/* Realistic Deep Curved 3D Spine Shadow down the center */}
                    <div
                      aria-hidden="true"
                      className="hidden lg:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-24 z-20"
                      style={{
                        background: isLight
                          ? 'linear-gradient(to right, rgba(60,34,12,0) 0%, rgba(60,34,12,0.22) 38%, rgba(28,14,4,0.45) 50%, rgba(60,34,12,0.22) 62%, rgba(60,34,12,0) 100%)'
                          : 'linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,0.4) 40%, rgba(0,0,0,0.75) 50%, rgba(0,0,0,0.4) 60%, rgba(0,0,0,0) 100%)',
                      }}
                    />

                    {/* Burnt / Weathered Parchment Aging Vignette */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-10"
                      style={{
                        boxShadow: isLight
                          ? 'inset 0 0 70px rgba(92, 52, 18, 0.42), inset 0 0 18px rgba(48, 24, 6, 0.28)'
                          : 'inset 0 0 75px rgba(0, 0, 0, 0.72)',
                      }}
                    />

                    {/* Slow, Realistic 3D Hinged Page Turn between Years */}
                    <AnimatePresence mode="wait" custom={flipDirection}>
                      <motion.div
                        key={currentChapter.id}
                        custom={flipDirection}
                        variants={{
                          enter: (dir: number) => ({
                            opacity: 0,
                            rotateY: dir > 0 ? 55 : -55,
                            scaleX: 0.94,
                          }),
                          center: {
                            opacity: 1,
                            rotateY: 0,
                            scaleX: 1,
                          },
                          exit: (dir: number) => ({
                            opacity: 0,
                            rotateY: dir > 0 ? -55 : 55,
                            scaleX: 0.94,
                          }),
                        }}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ duration: 0.95, ease: [0.32, 0.08, 0.24, 1] }}
                        style={{
                          transformOrigin: 'center center',
                          transformStyle: 'preserve-3d',
                        }}
                        className="relative z-10 grid grid-cols-1 lg:grid-cols-2"
                      >
                        {/* LEFT PAGE: 3D Curved Arch Lighting + Illuminated Drop Cap */}
                        <div
                          className="relative p-4 sm:p-5 lg:p-6 flex flex-col justify-between border-b lg:border-b-0 border-[#8A6D3B]/20"
                          style={{
                            transform: 'rotateY(2.4deg)',
                            transformOrigin: 'right center',
                            background: isLight
                              ? 'linear-gradient(to right, rgba(80,45,15,0.12) 0%, rgba(255,248,230,0.18) 32%, rgba(255,248,230,0.04) 76%, rgba(45,22,6,0.22) 100%)'
                              : 'linear-gradient(to right, rgba(0,0,0,0.22) 0%, rgba(255,255,255,0.03) 35%, rgba(0,0,0,0.35) 100%)',
                          }}
                        >
                          <CornerFiligree className={`absolute top-2 left-2 !w-7 !h-7 ${isLight ? 'text-[#6E4D1F]/75' : 'text-[#C9A050]/70'}`} />
                          <CornerFiligree className={`absolute top-2 right-2 rotate-90 !w-7 !h-7 ${isLight ? 'text-[#6E4D1F]/75' : 'text-[#C9A050]/70'}`} />
                          <CornerFiligree className={`absolute bottom-2 left-2 -rotate-90 !w-7 !h-7 ${isLight ? 'text-[#6E4D1F]/75' : 'text-[#C9A050]/70'}`} />
                          <CornerFiligree className={`absolute bottom-2 right-2 rotate-180 !w-7 !h-7 ${isLight ? 'text-[#6E4D1F]/75' : 'text-[#C9A050]/70'}`} />

                          <div className="relative z-10 pt-1 space-y-2.5 sm:space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#6E441E]/40 pb-2">
                              <div className="flex items-center gap-1.5">
                                <History size={12} className={isLight ? 'text-[#7A2018]' : 'text-[#D4AF37]'} />
                                <span
                                  className={`font-copperplate text-[11px] sm:text-xs tracking-wide ${isLight ? '!text-[#7A2018]' : '!text-[#D4AF37]'
                                    }`}
                                >
                                  {currentChapter.subtitle}
                                </span>
                              </div>
                              <span
                                className={`font-quill text-xl sm:text-2xl tabular-nums ${isLight ? '!text-[#2B170A]' : '!text-[#F3E2A3]'
                                  }`}
                              >
                                Anno {currentChapter.year}
                              </span>
                            </div>

                            <h2
                              className={`font-quill text-2xl sm:text-[1.85rem] leading-[1.12] ${isLight ? '!text-[#241206]' : '!text-[#FAF6EE]'
                                }`}
                            >
                              {currentChapter.title}
                            </h2>

                            <div className="flex items-center gap-2.5 opacity-60">
                              <div className="h-px flex-1 bg-[#6E441E]/55" />
                              <Compass size={12} className={isLight ? 'text-[#5C3515]' : 'text-[#C9A050]'} />
                              <div className="h-px flex-1 bg-[#6E441E]/55" />
                            </div>

                            {/* Illuminated Drop-Cap Hand-Quilled Manuscript Paragraph */}
                            <div
                              className={`font-copperplate text-[12px] sm:text-[13px] leading-[1.72] clearfix ${isLight ? '!text-[#29160A]' : '!text-[#EDE3D2]'
                                }`}
                            >
                              <span
                                className={`float-left mr-2.5 mt-0.5 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center border-2 font-quill text-3xl sm:text-4xl shadow-inner ${isLight
                                    ? 'border-[#5D331B] bg-[#D8B47E]/75 !text-[#2A1205]'
                                    : 'border-[#C9A050]/70 bg-[#2A2016] !text-[#F3E2A3]'
                                  }`}
                              >
                                {dropCap}
                              </span>
                              {bodyRemainder}
                            </div>
                          </div>

                          <div className="relative z-10 pt-4 flex items-end justify-between">
                            <div
                              className={`flex items-center gap-2 font-manuscript text-[10px] uppercase tracking-[0.18em] ${isLight ? '!text-[#6E4D1F]/80' : '!text-[#A8A29E]/80'
                                }`}
                            >
                              <span>COEP Boat Club</span>
                              <span>•</span>
                              <span>Folio {String(currentChapterIdx * 2 + 1).padStart(2, '0')}</span>
                            </div>
                            <VintageAnchorInk
                              className={`w-7 h-9 sm:w-8 sm:h-10 ${isLight ? 'text-[#5C3A18]/45' : 'text-[#C9A050]/35'
                                }`}
                            />
                          </div>
                        </div>

                        {/* RIGHT PAGE: 3D Curved Arch Lighting + Sun Compass + Tall Ship */}
                        <div
                          className="relative p-4 sm:p-5 lg:p-6 flex flex-col justify-between"
                          style={{
                            transform: 'rotateY(-2.4deg)',
                            transformOrigin: 'left center',
                            background: isLight
                              ? 'linear-gradient(to left, rgba(80,45,15,0.12) 0%, rgba(255,248,230,0.18) 32%, rgba(255,248,230,0.04) 76%, rgba(45,22,6,0.22) 100%)'
                              : 'linear-gradient(to left, rgba(0,0,0,0.22) 0%, rgba(255,255,255,0.03) 35%, rgba(0,0,0,0.35) 100%)',
                          }}
                        >
                          <CornerFiligree className={`absolute top-2 left-2 !w-7 !h-7 ${isLight ? 'text-[#6E4D1F]/75' : 'text-[#C9A050]/70'}`} />
                          <CornerFiligree className={`absolute top-2 right-2 rotate-90 !w-7 !h-7 ${isLight ? 'text-[#6E4D1F]/75' : 'text-[#C9A050]/70'}`} />
                          <CornerFiligree className={`absolute bottom-2 left-2 -rotate-90 !w-7 !h-7 ${isLight ? 'text-[#6E4D1F]/75' : 'text-[#C9A050]/70'}`} />
                          <CornerFiligree className={`absolute bottom-2 right-2 rotate-180 !w-7 !h-7 ${isLight ? 'text-[#6E4D1F]/75' : 'text-[#C9A050]/70'}`} />

                          <div className="relative z-10 pt-1 space-y-3">
                            {/* Top Entry Line + Sun Compass Rose */}
                            <div className="flex items-start justify-between border-b border-[#7B5A2E]/35 pb-2">
                              <div>
                                <span
                                  className={`font-manuscript text-[11px] sm:text-xs italic block ${isLight ? '!text-[#6E4D1F]' : '!text-[#C9A050]'
                                    }`}
                                >
                                  Log Entry #{currentChapterIdx + 1} of {CHRONOLOGICAL_CHAPTERS.length}
                                </span>
                                <span
                                  className={`inline-flex items-center gap-1 font-manuscript text-[10px] uppercase tracking-widest mt-0.5 ${isLight ? '!text-[#8B2630]' : '!text-[#F3E2A3]'
                                    }`}
                                >
                                  <Award size={11} />
                                  <span>COEP 1928 - Pune</span>
                                </span>
                              </div>
                              <VintageSunCompassInk
                                className={`w-10 h-10 sm:w-12 sm:h-12 -mt-1 ${isLight ? 'text-[#5C3A18]/75' : 'text-[#D4AF37]/70'
                                  }`}
                              />
                            </div>

                            {/* Historical Milestones in Copperplate Quill Script */}
                            <div className="space-y-2">
                              <span
                                className={`font-quill text-xl sm:text-2xl block ${isLight ? '!text-[#7A2018]' : '!text-[#D4AF37]'
                                  }`}
                              >
                                Chronicle Notes
                              </span>
                              <ul className="space-y-1.5 font-copperplate text-[11.5px] sm:text-[12.5px] leading-relaxed border-l border-dashed border-[#6E441E]/55 pl-3">
                                {currentChapter.highlights.map((h, i) => (
                                  <li
                                    key={i}
                                    className={`flex items-start gap-2 ${isLight ? '!text-[#29160A]' : '!text-[#EDE3D2]'
                                      }`}
                                  >
                                    <span className="font-bold text-[#7A2018] mt-0.5">✦</span>
                                    <span>{h}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Dotted Nautical Map Trail + Tall Ship Etching + Author Signature */}
                            <div className="pt-0.5 flex flex-col items-center text-center space-y-1">
                              <div
                                className={`flex items-center gap-1.5 font-manuscript text-[10px] tracking-[0.22em] opacity-65 ${isLight ? '!text-[#5C3A18]' : '!text-[#C9A050]'
                                  }`}
                              >
                                <span>- - -</span>
                                <span className="font-bold">✕</span>
                                <span>- - -</span>
                              </div>
                              <VintageTallShipEtching
                                className={`w-28 sm:w-32 h-auto ${isLight ? 'text-[#4A321F]/85' : 'text-[#D4AF37]/75'
                                  }`}
                              />
                              <p
                                className={`font-quill text-xl sm:text-2xl leading-none ${isLight ? '!text-[#4A2511]' : '!text-[#F3E2A3]'
                                  }`}
                              >
                                {currentChapter.author}
                              </p>
                            </div>
                          </div>

                          <div
                            className={`relative z-10 pt-3 flex items-center justify-between font-manuscript text-[10px] uppercase tracking-[0.18em] ${isLight ? '!text-[#6E4D1F]/80' : '!text-[#A8A29E]/80'
                              }`}
                          >
                            <span>Mula River Archives</span>
                            <span>Folio {String(currentChapterIdx * 2 + 2).padStart(2, '0')}</span>
                          </div>
                        </div>
                      </motion.div>
                    </AnimatePresence>

                    {/* Antique Book Ribbon Footer Navigation */}
                    <div
                      className={`relative z-30 flex items-center justify-between border-t px-5 sm:px-10 py-3.5 ${isLight
                          ? 'border-[#7B5A2E]/30 bg-[#E6D2AA]/80'
                          : 'border-[#C9A050]/20 bg-[#140F0A]/90'
                        }`}
                    >
                      <button
                        onClick={handlePrev}
                        disabled={currentChapterIdx === 0}
                        className={`inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider transition-opacity disabled:opacity-35 ${isLight ? '!text-[#3A1C0D] hover:!text-[#8B2630]' : '!text-[#F3E2A3] hover:!text-white'
                          }`}
                      >
                        <ChevronLeft size={16} />
                        <span className="hidden xs:inline">Earlier (1928)</span>
                        <span className="xs:hidden">Prev</span>
                      </button>

                      <span
                        className={`font-mono text-[10px] sm:text-xs uppercase tracking-widest ${isLight ? '!text-[#5C4630]' : '!text-[#C9A050]'
                          }`}
                      >
                        Year {currentChapter.year} • {currentChapterIdx + 1} / {CHRONOLOGICAL_CHAPTERS.length}
                      </span>

                      <button
                        onClick={handleNext}
                        disabled={currentChapterIdx === CHRONOLOGICAL_CHAPTERS.length - 1}
                        className={`inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider transition-opacity disabled:opacity-35 ${isLight ? '!text-[#8B2630] hover:!text-[#3A1C0D]' : '!text-[#D4AF37] hover:!text-white'
                          }`}
                      >
                        <span className="hidden xs:inline">Next Era (2027)</span>
                        <span className="xs:hidden">Next</span>
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Limca Record Verification Badge */}
        <div className="mt-12 rounded-2xl border border-molten-gold/25 bg-river-abyss p-8 flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-molten-gold/20 text-molten-gold border border-molten-gold/40">
            <Award size={32} />
          </div>
          <div>
            <h4 className="font-cinzel text-lg font-bold text-champagne">
              Limca Book of Records Certification
            </h4>
            <p className="mt-1 text-xs text-steel leading-relaxed">
              Officially recognized as the longest consecutively running college festival in the Republic of India. Celebrated uninterruptedly on the Mula riverbanks through 99 editions.
            </p>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}

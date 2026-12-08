import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Anchor, Award, BookOpen, ChevronLeft, ChevronRight, Compass, History, RotateCcw } from 'lucide-react';
import PageWrapper from '@/components/ui/PageWrapper';
import SectionHeader from '@/components/ui/SectionHeader';
import Button from '@/components/ui/Button';
import { LOGBOOK_CHAPTERS } from '@/data/regattaData';
import { useTheme } from '@/context/ThemeContext';

type BookState = 'closed' | 'opening' | 'open';

// Ornate Baroque / Nautical Corner Filigree SVG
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
        strokeWidth="1.6"
        strokeOpacity="0.65"
      />
      <path
        d="M11 46V16C11 13.2 13.2 11 16 11H46"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.45"
      />
      <path
        d="M14 22C14 16 18 14 24 14C19 19 19 24 26 24C21 28 15 26 14 22Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.6"
      />
      <circle cx="8" cy="8" r="2" fill="currentColor" fillOpacity="0.7" />
    </svg>
  );
}

// Hand-crafted Nautical Pop-Up Illustration that rises when the logbook opens
function NauticalPopUpCrest({ isLight }: { isLight: boolean }) {
  return (
    <svg
      viewBox="0 0 320 170"
      fill="none"
      className="w-64 sm:w-80 h-auto drop-shadow-[0_14px_24px_rgba(0,0,0,0.35)]"
      aria-hidden="true"
    >
      {/* Rising Sun & Compass Rays */}
      <circle
        cx="160"
        cy="95"
        r="46"
        stroke={isLight ? '#9A6E1C' : '#D4AF37'}
        strokeWidth="1.5"
        strokeDasharray="4 4"
        opacity="0.7"
      />
      <path
        d="M160 22V40M115 42L126 56M205 42L194 56M86 82L104 86M234 82L216 86"
        stroke={isLight ? '#9A6E1C' : '#D4AF37'}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Stylized Racing Shell / Schooner Silhouette */}
      <path
        d="M65 118C95 130 225 130 258 112L236 128C195 140 120 140 82 128L65 118Z"
        fill={isLight ? '#4A2511' : '#C9A050'}
        stroke={isLight ? '#2A1409' : '#FAF6EE'}
        strokeWidth="1.5"
      />
      {/* Masts & Sails */}
      <path
        d="M160 116V44M160 48L204 108H160M156 58L118 110H156"
        stroke={isLight ? '#2A1409' : '#FAF6EE'}
        strokeWidth="1.8"
        fill={isLight ? '#F6ECD7' : '#1E293B'}
        fillOpacity="0.9"
      />
      {/* Mashaal Pennant */}
      <path d="M160 44L182 50L160 56Z" fill="#8B2630" />
      {/* Rolling River Waves */}
      <path
        d="M20 136C48 124 72 146 102 136C132 126 156 146 186 136C216 126 242 146 272 136C286 131 296 133 304 136"
        stroke={isLight ? '#244752' : '#94A3B8'}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M36 148C64 138 90 156 120 148C150 140 176 156 206 148C236 140 260 154 286 148"
        stroke={isLight ? '#3F7078' : '#64748B'}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function LegacyPage() {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [bookState, setBookState] = useState<BookState>('closed');
  const [currentChapterIdx, setCurrentChapterIdx] = useState(0);
  const [flipDirection, setFlipDirection] = useState<1 | -1>(1);

  const currentChapter = LOGBOOK_CHAPTERS[currentChapterIdx] || LOGBOOK_CHAPTERS[0];
  const dropCap = currentChapter.text.charAt(0).toUpperCase();
  const bodyRemainder = currentChapter.text.slice(1);

  const handleOpenBook = () => {
    if (bookState !== 'closed') return;
    setBookState('opening');
    setTimeout(() => {
      setBookState('open');
    }, 820);
  };

  const handleSelectChapter = (idx: number) => {
    setFlipDirection(idx >= currentChapterIdx ? 1 : -1);
    setCurrentChapterIdx(idx);
    if (bookState === 'closed') {
      handleOpenBook();
    }
  };

  const handleNext = () => {
    if (currentChapterIdx < LOGBOOK_CHAPTERS.length - 1) {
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
    <PageWrapper className="min-h-screen bg-obsidian px-4 sm:px-6 pt-28 sm:pt-32 pb-24 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          kicker="Established 1928 - Captain's Archive"
          title="The Logbook of Legends"
          subtitle="Untie the leather-bound chronicle of India's oldest college festival. Verified entries across 99 editions on the Mula River."
        />

        {/* Chapter Sequence Bar (Always accessible once opened, or click to jump straight in) */}
        <div className="mb-8 flex flex-wrap items-center justify-center gap-2">
          {LOGBOOK_CHAPTERS.map((ch, idx) => {
            const isActive = bookState === 'open' && currentChapterIdx === idx;
            return (
              <button
                key={ch.id}
                onClick={() => handleSelectChapter(idx)}
                className={`rounded-lg px-3.5 py-2 text-[11px] sm:text-xs font-mono font-semibold uppercase tracking-wider transition-all ${
                  isActive
                    ? 'btn-heritage-primary shadow-sm'
                    : 'border border-river-mist text-steel hover:border-molten-gold hover:text-steel-light bg-river-surface/60'
                }`}
              >
                <span className={isActive ? 'opacity-85 font-bold' : 'text-molten-gold font-bold'}>
                  {ch.year}
                </span>
                <span className="mx-1.5 opacity-40">-</span>
                <span>{getShortTitle(ch.year)}</span>
              </button>
            );
          })}
          {bookState === 'open' && (
            <button
              onClick={() => setBookState('closed')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-river-mist bg-river-surface/60 px-3 py-2 text-[11px] font-mono uppercase tracking-wider text-steel hover:border-mashaal-ember hover:text-mashaal-ember transition-colors"
              title="Tie & close the logbook"
            >
              <RotateCcw size={12} />
              <span>Close Book</span>
            </button>
          )}
        </div>

        {/* ============================================================
            STAGE 1 & 2: CLOSED PIRATE/CAPTAIN'S BOOK -> OPENING POP-UP
            ============================================================ */}
        <AnimatePresence mode="wait">
          {bookState !== 'open' ? (
            <motion.div
              key="closed-book-stage"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center justify-center py-6 sm:py-10"
              style={{ perspective: 1800 }}
            >
              {/* Interactive 3D Leather-Bound Captain's Logbook */}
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
                whileTap={bookState === 'closed' ? { scale: 0.99 } : undefined}
                className="relative w-full max-w-[340px] sm:max-w-[410px] aspect-[3/4] cursor-pointer select-none"
                style={{ transformStyle: 'preserve-3d' }}
                aria-label="Open the 99th Regatta Captain's Logbook"
              >
                {/* Thick Deckled Page Stack (Visible behind Front Cover) */}
                <div
                  className="absolute inset-y-2 left-3 right-0 rounded-r-2xl bg-gradient-to-r from-[#DFD0B2] via-[#F2E5C9] to-[#D7C39D] border-2 border-[#5D331B] shadow-[0_28px_60px_-14px_rgba(0,0,0,0.55)]"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(to bottom, rgba(90,52,24,0.08) 0px, rgba(90,52,24,0.08) 1px, transparent 1px, transparent 5px)',
                  }}
                >
                  {/* Pop-up Nautical Illustration emerging as Cover Swings Open */}
                  <AnimatePresence>
                    {bookState === 'opening' && (
                      <motion.div
                        initial={{ opacity: 0, y: 40, scale: 0.65, rotateX: 35 }}
                        animate={{ opacity: 1, y: -24, scale: 1, rotateX: 0 }}
                        exit={{ opacity: 0, y: -40 }}
                        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center"
                      >
                        <NauticalPopUpCrest isLight={isLight} />
                        <span className="mt-3 font-cinzel text-sm font-bold tracking-[0.25em] uppercase !text-[#4A2511]">
                          Unsealing 1928 - 2027
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Front Leather Cover (Swings open in 3D from left spine) */}
                <motion.div
                  animate={
                    bookState === 'opening'
                      ? { rotateY: -155, opacity: 0.15 }
                      : { rotateY: 0, opacity: 1 }
                  }
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    transformOrigin: 'left center',
                    transformStyle: 'preserve-3d',
                    backfaceVisibility: 'hidden',
                  }}
                  className="relative h-full w-full rounded-r-2xl rounded-l-md bg-gradient-to-br from-[#5A2D16] via-[#431F0E] to-[#2B1206] border-2 border-[#784323] shadow-[inset_0_0_40px_rgba(0,0,0,0.55),0_20px_50px_rgba(0,0,0,0.45)] p-6 sm:p-8 flex flex-col justify-between overflow-hidden"
                >
                  {/* Stitched Leather Spine & Raised Ribs */}
                  <div className="absolute inset-y-0 left-0 w-9 sm:w-11 bg-gradient-to-r from-[#230E05] via-[#3A190A] to-[#4F2512] border-r border-black/40 flex flex-col justify-evenly py-8 px-1.5">
                    {[0, 1, 2, 3].map((rib) => (
                      <div key={rib} className="space-y-1">
                        <div className="h-1.5 rounded-full bg-[#6E391B]/70 shadow-sm" />
                        <div className="text-center font-mono text-[8px] text-[#D4AF37]/50">✕</div>
                      </div>
                    ))}
                  </div>

                  {/* Brass Corner Guards */}
                  <div className="absolute top-0 right-0 h-10 w-10 border-t-4 border-r-4 border-[#C9A050] rounded-tr-xl" />
                  <div className="absolute bottom-0 right-0 h-10 w-10 border-b-4 border-r-4 border-[#C9A050] rounded-br-xl" />

                  {/* Woven Hemp Rope Tie wrapped around the Logbook */}
                  <motion.div
                    animate={
                      bookState === 'opening'
                        ? { scaleX: 1.3, opacity: 0 }
                        : { scaleX: 1, opacity: 1 }
                    }
                    transition={{ duration: 0.35 }}
                    className="pointer-events-none absolute inset-x-0 top-[56%] -translate-y-1/2 z-20 flex items-center"
                  >
                    <div className="w-full h-2.5 bg-gradient-to-r from-[#8B683B] via-[#C8A165] to-[#7A5930] shadow-[0_3px_6px_rgba(0,0,0,0.55)] border-y border-[#4F3518]" />
                    <div className="absolute left-[46%] -translate-x-1/2 flex items-center justify-center">
                      <div className="h-6 w-6 rounded-full bg-[#B68D52] border-2 border-[#593B1A] shadow-md" />
                    </div>
                  </motion.div>

                  {/* Gold-Foil Cover Typography & Official COEP Boat Club Crest */}
                  <div className="relative z-10 pl-8 sm:pl-10 flex flex-col items-center text-center pt-3">
                    <div className="flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-full border-2 border-[#D4AF37] bg-[#F5EBD6] p-3 overflow-hidden shadow-[0_0_28px_rgba(212,175,55,0.35)]">
                      <img
                        src="/coep-boat-club-logo.png"
                        alt="COEP Tech Boat Club - Row to Win"
                        className="h-full w-full object-contain mix-blend-multiply scale-110"
                      />
                    </div>
                    <span className="mt-4 font-mono text-[9px] sm:text-[10px] tracking-[0.3em] uppercase !text-[#D4AF37]">
                      COEP Boat Club • Est. 1928
                    </span>
                    <h2 className="mt-2 font-cinzel text-2xl sm:text-3xl font-bold tracking-wide !text-[#FAF6EE] drop-shadow">
                      Logbook of Legends
                    </h2>
                    <div className="mt-2 h-[1px] w-20 bg-[#D4AF37]/50" />
                  </div>

                  {/* Bottom Interactive Cue */}
                  <div className="relative z-10 pl-8 sm:pl-10 flex flex-col items-center pb-2">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-[#1F0D05]/85 px-4 py-2 font-mono text-[10px] sm:text-xs font-semibold uppercase tracking-[0.18em] !text-[#F3E2A3] shadow-lg animate-pulse">
                      <BookOpen size={13} />
                      <span>Click to Open Logbook</span>
                    </span>
                  </div>
                </motion.div>
              </motion.div>
            </motion.div>
          ) : (
            /* ============================================================
               STAGE 3: OPEN TWO-PAGE ORNATE VINTAGE PARCHMENT SPREAD
               ============================================================ */
            <motion.div
              key="open-book-spread"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              style={{ perspective: 1800 }}
            >
              {/* Outer Mahogany Leather Cover Binding */}
              <div className="relative rounded-2xl border-2 border-[#5D331B] bg-gradient-to-b from-[#3A1C0D] via-[#2B1409] to-[#1F0D05] p-2 sm:p-4 shadow-[0_24px_65px_-14px_rgba(0,0,0,0.45)]">
                {/* Stacked Page Thickness Strips (Left & Right) */}
                <div className="relative rounded-xl border border-[#B89F74]/50 bg-[#E6D7B9] p-1 sm:p-1.5 shadow-inner">
                  {/* Open Two-Page Spread */}
                  <div
                    className={`relative rounded-lg overflow-hidden ${
                      isLight
                        ? 'bg-[#F6ECD7] text-[#2A1C12]'
                        : 'bg-[#1B1510] text-[#F5EFE6]'
                    }`}
                  >
                    {/* Central Book Spine Shadow on Desktop */}
                    <div
                      aria-hidden="true"
                      className="hidden lg:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-12 bg-gradient-to-r from-black/5 via-black/25 to-black/5 z-20"
                    />
                    <div
                      aria-hidden="true"
                      className="hidden lg:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-black/25 z-20"
                    />

                    {/* Smooth 3D Page-Turn Animation across Years */}
                    <AnimatePresence mode="wait" custom={flipDirection}>
                      <motion.div
                        key={currentChapter.id}
                        custom={flipDirection}
                        variants={{
                          enter: (dir: number) => ({
                            opacity: 0,
                            rotateY: dir > 0 ? 22 : -22,
                            x: dir > 0 ? 28 : -28,
                          }),
                          center: { opacity: 1, rotateY: 0, x: 0 },
                          exit: (dir: number) => ({
                            opacity: 0,
                            rotateY: dir > 0 ? -22 : 22,
                            x: dir > 0 ? -28 : 28,
                          }),
                        }}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        style={{
                          transformOrigin: 'center center',
                          transformStyle: 'preserve-3d',
                        }}
                        className="grid grid-cols-1 lg:grid-cols-2 min-h-[440px] sm:min-h-[470px]"
                      >
                        {/* LEFT PAGE: Chapter Header, Drop Cap & Narrative */}
                        <div className="relative p-6 sm:p-10 lg:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#8A6D3B]/25">
                          {/* 4 Ornate Corner Filigrees */}
                          <CornerFiligree className={`absolute top-2.5 left-2.5 ${isLight ? 'text-[#6E4D1F]' : 'text-[#C9A050]'}`} />
                          <CornerFiligree className={`absolute top-2.5 right-2.5 rotate-90 ${isLight ? 'text-[#6E4D1F]' : 'text-[#C9A050]'}`} />
                          <CornerFiligree className={`absolute bottom-2.5 left-2.5 -rotate-90 ${isLight ? 'text-[#6E4D1F]' : 'text-[#C9A050]'}`} />
                          <CornerFiligree className={`absolute bottom-2.5 right-2.5 rotate-180 ${isLight ? 'text-[#6E4D1F]' : 'text-[#C9A050]'}`} />

                          <div className="relative z-10 pt-2 sm:pt-3 space-y-5">
                            {/* Chapter Subheader & Year */}
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#8A6D3B]/25 pb-3">
                              <div className="flex items-center gap-2 text-[#8B2630] dark:text-[#D4AF37]">
                                <History size={14} className={isLight ? 'text-[#8B2630]' : 'text-[#D4AF37]'} />
                                <span
                                  className={`font-mono text-[10px] sm:text-xs font-bold uppercase tracking-widest ${
                                    isLight ? '!text-[#8B2630]' : '!text-[#D4AF37]'
                                  }`}
                                >
                                  {currentChapter.subtitle}
                                </span>
                              </div>
                              <span
                                className={`font-cinzel text-lg sm:text-xl font-bold tabular-nums ${
                                  isLight ? '!text-[#13293D]' : '!text-[#F3E2A3]'
                                }`}
                              >
                                Year {currentChapter.year}
                              </span>
                            </div>

                            {/* Chapter Title */}
                            <h2
                              className={`font-cinzel text-2xl sm:text-3xl font-bold leading-tight ${
                                isLight ? '!text-[#1C1917]' : '!text-[#FAF6EE]'
                              }`}
                            >
                              {currentChapter.title}
                            </h2>

                            {/* Ornate Divider */}
                            <div className="flex items-center gap-3 opacity-60">
                              <div className="h-px flex-1 bg-[#8A6D3B]/50" />
                              <Anchor size={14} className={isLight ? 'text-[#6E4D1F]' : 'text-[#C9A050]'} />
                              <div className="h-px flex-1 bg-[#8A6D3B]/50" />
                            </div>

                            {/* Illuminated Drop-Cap Paragraph (matches vintage 2-page spread) */}
                            <div
                              className={`text-sm sm:text-[15.5px] leading-[1.78] font-normal clearfix ${
                                isLight ? '!text-[#2C221B]' : '!text-[#E7E5E4]'
                              }`}
                            >
                              <span
                                className={`float-left mr-3.5 mt-1 flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center border-2 font-cinzel text-4xl sm:text-5xl font-bold shadow-inner ${
                                  isLight
                                    ? 'border-[#5D331B] bg-[#EAD9B7] !text-[#4A2511]'
                                    : 'border-[#C9A050]/70 bg-[#2A2016] !text-[#F3E2A3]'
                                }`}
                              >
                                {dropCap}
                              </span>
                              {bodyRemainder}
                            </div>
                          </div>

                          <div className="relative z-10 pt-6 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest opacity-65">
                            <span>COEP Boat Club Chronicle</span>
                            <span>Folio {String(currentChapterIdx * 2 + 1).padStart(2, '0')}</span>
                          </div>
                        </div>

                        {/* RIGHT PAGE: Seal, Historical Milestones, Compass & Author */}
                        <div className="relative p-6 sm:p-10 lg:p-12 flex flex-col justify-between">
                          {/* 4 Ornate Corner Filigrees */}
                          <CornerFiligree className={`absolute top-2.5 left-2.5 ${isLight ? 'text-[#6E4D1F]' : 'text-[#C9A050]'}`} />
                          <CornerFiligree className={`absolute top-2.5 right-2.5 rotate-90 ${isLight ? 'text-[#6E4D1F]' : 'text-[#C9A050]'}`} />
                          <CornerFiligree className={`absolute bottom-2.5 left-2.5 -rotate-90 ${isLight ? 'text-[#6E4D1F]' : 'text-[#C9A050]'}`} />
                          <CornerFiligree className={`absolute bottom-2.5 right-2.5 rotate-180 ${isLight ? 'text-[#6E4D1F]' : 'text-[#C9A050]'}`} />

                          <div className="relative z-10 pt-2 sm:pt-3 space-y-6">
                            {/* Top Seal & Edition Stamp */}
                            <div className="flex items-center justify-between border-b border-[#8A6D3B]/25 pb-3">
                              <span
                                className={`font-mono text-[10px] sm:text-xs font-bold uppercase tracking-widest ${
                                  isLight ? '!text-[#6E4D1F]' : '!text-[#C9A050]'
                                }`}
                              >
                                Log Entry #{currentChapterIdx + 1} of {LOGBOOK_CHAPTERS.length}
                              </span>
                              <div
                                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${
                                  isLight
                                    ? 'border-[#8B2630]/35 bg-[#8B2630]/10 !text-[#8B2630]'
                                    : 'border-[#C9A050]/40 bg-[#C9A050]/10 !text-[#F3E2A3]'
                                }`}
                              >
                                <Award size={12} />
                                <span>COEP 1928 - Pune</span>
                              </div>
                            </div>

                            {/* Verified Historical Milestones Box */}
                            <div
                              className={`rounded-xl border p-4 sm:p-6 space-y-3 ${
                                isLight
                                  ? 'border-[#B89F74]/60 bg-[#EBDCBE]/70'
                                  : 'border-[#C9A050]/25 bg-[#120D09]'
                              }`}
                            >
                              <span
                                className={`text-[10px] font-mono font-bold uppercase tracking-[0.22em] block ${
                                  isLight ? '!text-[#8B2630]' : '!text-[#D4AF37]'
                                }`}
                              >
                                Verified Historical Milestones
                              </span>
                              <ul className="space-y-2.5 text-xs sm:text-sm">
                                {currentChapter.highlights.map((h, i) => (
                                  <li
                                    key={i}
                                    className={`flex items-start gap-2.5 ${
                                      isLight ? '!text-[#2C221B]' : '!text-[#E7E5E4]'
                                    }`}
                                  >
                                    <span className="font-mono font-bold text-[#9A6E1C] mt-0.5">-</span>
                                    <span>{h}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Decorative Compass & Author Attribution */}
                            <div className="pt-2 flex flex-col items-center text-center space-y-3">
                              <Compass
                                size={26}
                                className={isLight ? 'text-[#8A6D3B]/70' : 'text-[#C9A050]/70'}
                              />
                              <p
                                className={`font-mono text-xs tracking-wider ${
                                  isLight ? '!text-[#5C4630]' : '!text-[#A8A29E]'
                                }`}
                              >
                                - {currentChapter.author}
                              </p>
                            </div>
                          </div>

                          <div className="relative z-10 pt-6 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest opacity-65">
                            <span>Mula River Archives</span>
                            <span>Folio {String(currentChapterIdx * 2 + 2).padStart(2, '0')}</span>
                          </div>
                        </div>
                      </motion.div>
                    </AnimatePresence>

                    {/* Bottom Page-Turn Navigation Controls */}
                    <div
                      className={`relative z-30 flex items-center justify-between border-t px-4 sm:px-8 py-3.5 ${
                        isLight
                          ? 'border-[#8A6D3B]/25 bg-[#EFE2C6]'
                          : 'border-[#C9A050]/20 bg-[#15100C]'
                      }`}
                    >
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={handlePrev}
                        disabled={currentChapterIdx === 0}
                        className="flex items-center gap-1.5 text-xs"
                      >
                        <ChevronLeft size={15} />
                        <span className="hidden xs:inline">Later Era (2027)</span>
                        <span className="xs:hidden">Prev</span>
                      </Button>

                      <span
                        className={`font-mono text-[10px] sm:text-xs uppercase tracking-widest ${
                          isLight ? '!text-[#5C4630]' : '!text-[#C9A050]'
                        }`}
                      >
                        Year {currentChapter.year} • {currentChapterIdx + 1} / {LOGBOOK_CHAPTERS.length}
                      </span>

                      <Button
                        variant="primary"
                        size="sm"
                        onClick={handleNext}
                        disabled={currentChapterIdx === LOGBOOK_CHAPTERS.length - 1}
                        className="flex items-center gap-1.5 text-xs"
                      >
                        <span className="hidden xs:inline">Earlier (Toward 1928)</span>
                        <span className="xs:hidden">Next</span>
                        <ChevronRight size={15} />
                      </Button>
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

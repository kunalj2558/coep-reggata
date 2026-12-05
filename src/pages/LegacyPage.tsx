import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, ChevronLeft, ChevronRight, Award, History, Sparkles, Search } from 'lucide-react';
import PageWrapper from '@/components/ui/PageWrapper';
import SectionHeader from '@/components/ui/SectionHeader';
import Button from '@/components/ui/Button';
import { LOGBOOK_CHAPTERS } from '@/data/regattaData';

export default function LegacyPage() {
  const [currentChapterIdx, setCurrentChapterIdx] = useState(0);
  const [searchYear, setSearchYear] = useState('');

  const currentChapter = LOGBOOK_CHAPTERS[currentChapterIdx] || LOGBOOK_CHAPTERS[0];

  const handleNext = () => {
    if (currentChapterIdx < LOGBOOK_CHAPTERS.length - 1) {
      setCurrentChapterIdx(currentChapterIdx + 1);
    }
  };

  const handlePrev = () => {
    if (currentChapterIdx > 0) {
      setCurrentChapterIdx(currentChapterIdx - 1);
    }
  };

  return (
    <PageWrapper className="min-h-screen bg-obsidian px-6 pt-32 pb-24 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <SectionHeader
          kicker="Established 1928"
          title="The Logbook of Legends"
          subtitle="Turn the parchment pages of India's oldest college festival. Verified records chronicling 99 editions of water sports dominance."
        />

        {/* Chapter Index Selector (Starting from 2027 and Journeying Backward) */}
        <div className="mb-10 flex flex-wrap justify-center gap-2">
          {LOGBOOK_CHAPTERS.map((ch, idx) => {
            const shortTitle =
              ch.year === '2027' ? 'Forged in Legacy' :
              ch.year === '2005' ? 'Limca Record' :
              ch.year === '1976' ? 'Golden Fleet' :
              ch.year === '1944' ? 'Mashaal Spark' :
              'Genesis';
            return (
              <button
                key={ch.id}
                onClick={() => setCurrentChapterIdx(idx)}
                className={`rounded-full px-3.5 sm:px-4 py-1.5 text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider transition-all ${
                  currentChapterIdx === idx
                    ? 'bg-molten-gold text-obsidian shadow-[0_0_15px_rgba(212,175,55,0.3)] scale-105'
                    : 'border border-molten-gold/20 text-steel hover:border-molten-gold hover:text-champagne bg-river-surface/30'
                }`}
              >
                <span className="text-molten-gold font-bold">{ch.year}</span>
                <span className="mx-1.5 text-molten-gold/40">•</span>
                <span>{shortTitle}</span>
              </button>
            );
          })}
        </div>

        {/* Realistic Skeuomorphic Antique Logbook Container */}
        <div className="relative overflow-hidden rounded-3xl border-4 border-[#3a2e1d] bg-[#120e0a] p-2 sm:p-5 shadow-[0_20px_70px_rgba(0,0,0,0.95)]">
          {/* Brass Corner Brackets */}
          <div className="absolute top-2 left-2 h-8 w-8 border-t-2 border-l-2 border-molten-gold" />
          <div className="absolute top-2 right-2 h-8 w-8 border-t-2 border-r-2 border-molten-gold" />
          <div className="absolute bottom-2 left-2 h-8 w-8 border-b-2 border-l-2 border-molten-gold" />
          <div className="absolute bottom-2 right-2 h-8 w-8 border-b-2 border-r-2 border-molten-gold" />

          {/* Parchment Inner Book Sheet */}
          <div className="relative rounded-2xl bg-[#1c1813] border border-amber-900/30 p-4 xs:p-6 sm:p-14 text-stone-200 min-h-[440px] sm:min-h-[480px] flex flex-col justify-between">
            {/* Archival Gold Foil Embossed Seal */}
            <div className="hidden sm:flex absolute top-6 right-6 h-16 w-16 rounded-full border-2 border-amber-500/30 bg-gradient-to-br from-amber-700/20 via-molten-gold/15 to-transparent items-center justify-center p-1 text-center shadow-inner pointer-events-none">
              <div className="flex flex-col items-center leading-none">
                <Award size={16} className="text-molten-gold mb-0.5" />
                <span className="font-cinzel text-[7px] font-bold text-molten-gold tracking-tight uppercase">COEP 1928</span>
                <span className="font-mono text-[6px] text-amber-300/70 tracking-widest uppercase">PUNE</span>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentChapter.id}
                style={{ perspective: 1200, transformOrigin: 'left center' }}
                initial={{ opacity: 0, rotateY: -12, x: 30 }}
                animate={{ opacity: 1, rotateY: 0, x: 0 }}
                exit={{ opacity: 0, rotateY: 12, x: -30 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-4 sm:space-y-6"
              >
                {/* Chapter Meta */}
                <div className="flex flex-wrap items-center justify-between border-b border-amber-700/30 pb-3 sm:pb-4 gap-2 pr-0 sm:pr-20">
                  <div className="flex items-center gap-2 text-molten-gold">
                    <History size={15} />
                    <span className="font-mono text-[10px] sm:text-xs uppercase tracking-widest font-bold">
                      {currentChapter.subtitle}
                    </span>
                  </div>
                  <span className="font-cinzel text-lg sm:text-2xl font-bold text-champagne tabular-nums">
                    YEAR {currentChapter.year}
                  </span>
                </div>

                {/* Chapter Heading */}
                <h2 className="font-cinzel text-2xl xs:text-3xl sm:text-4xl font-bold text-gold-foil">
                  {currentChapter.title}
                </h2>

                {/* Narrative Text */}
                <p className="font-playfair text-sm xs:text-base sm:text-lg leading-relaxed text-amber-100/90 font-light italic">
                  &ldquo;{currentChapter.text}&rdquo;
                </p>

                {/* Chapter Highlights */}
                <div className="mt-4 sm:mt-8 rounded-xl border border-amber-800/25 bg-[#14100b] p-3.5 sm:p-5 space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-molten-gold block">
                    Verified Historical Milestones
                  </span>
                  <ul className="space-y-1.5 text-xs text-amber-200/80">
                    {currentChapter.highlights.map((h, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="text-molten-gold font-mono">•</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Logbook Author Attribution */}
                <div className="pt-2 text-right">
                  <span className="text-xs font-mono text-amber-400/60 italic">
                    — {currentChapter.author}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Bottom Book Controls: Backward / Forward Through Time */}
            <div className="mt-6 sm:mt-12 flex items-center justify-between border-t border-amber-700/30 pt-4 sm:pt-6">
              <Button
                variant="secondary"
                size="sm"
                onClick={handlePrev}
                disabled={currentChapterIdx === 0}
                className="flex items-center gap-1.5 text-xs"
              >
                <ChevronLeft size={15} />
                <span className="hidden xs:inline">Toward Modern Era (2027)</span>
                <span className="xs:hidden">Later</span>
              </Button>

              <span className="font-mono text-[10px] sm:text-xs text-amber-300/60 uppercase tracking-widest">
                Milestone {currentChapterIdx + 1} of {LOGBOOK_CHAPTERS.length}
              </span>

              <Button
                variant="primary"
                size="sm"
                onClick={handleNext}
                disabled={currentChapterIdx === LOGBOOK_CHAPTERS.length - 1}
                className="flex items-center gap-1.5 text-xs"
              >
                <span className="hidden xs:inline">Earlier History (Toward 1928)</span>
                <span className="xs:hidden">Earlier</span>
                <ChevronRight size={15} />
              </Button>
            </div>
          </div>
        </div>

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

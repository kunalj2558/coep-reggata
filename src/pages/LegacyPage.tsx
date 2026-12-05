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
        <div className="mb-8 sm:mb-10 flex flex-wrap justify-center gap-2">
          {LOGBOOK_CHAPTERS.map((ch, idx) => {
            const shortTitle =
              ch.year === '2027' ? 'Forged in Legacy' :
              ch.year === '2005' ? 'Limca Record' :
              ch.year === '1976' ? 'Golden Fleet' :
              ch.year === '1944' ? 'Mashaal Spark' :
              'Genesis';
            const isActive = currentChapterIdx === idx;
            return (
              <button
                key={ch.id}
                onClick={() => setCurrentChapterIdx(idx)}
                className={`rounded-lg px-3.5 sm:px-4 py-2 text-[11px] sm:text-xs font-mono font-semibold uppercase tracking-wider transition-all ${
                  isActive
                    ? 'btn-heritage-primary shadow-sm'
                    : 'border border-river-mist text-steel hover:border-molten-gold hover:text-steel-light bg-river-surface/60'
                }`}
              >
                <span className={isActive ? 'opacity-80 font-bold' : 'text-molten-gold font-bold'}>
                  {ch.year}
                </span>
                <span className="mx-1.5 opacity-40">-</span>
                <span>{shortTitle}</span>
              </button>
            );
          })}
        </div>

        {/* Archival Logbook Container */}
        <div className="relative overflow-hidden rounded-2xl border border-river-mist bg-[#120e0a] p-2 sm:p-4 shadow-[0_18px_45px_-16px_rgba(19,41,61,0.22)]">
          {/* Subtle Brass Corner Brackets */}
          <div className="absolute top-2.5 left-2.5 h-6 w-6 border-t-2 border-l-2 border-molten-gold/60" />
          <div className="absolute top-2.5 right-2.5 h-6 w-6 border-t-2 border-r-2 border-molten-gold/60" />
          <div className="absolute bottom-2.5 left-2.5 h-6 w-6 border-b-2 border-l-2 border-molten-gold/60" />
          <div className="absolute bottom-2.5 right-2.5 h-6 w-6 border-b-2 border-r-2 border-molten-gold/60" />

          {/* Parchment Inner Book Sheet */}
          <div className="relative rounded-xl bg-[#1c1813] border border-river-mist/60 p-5 xs:p-7 sm:p-12 text-stone-200 min-h-[400px] sm:min-h-[440px] flex flex-col justify-between">
            {/* Archival Seal Stamp */}
            <div className="hidden sm:inline-flex items-center gap-2 absolute top-7 right-8 rounded-lg border border-molten-gold/30 bg-river-abyss/60 px-3 py-1.5 pointer-events-none">
              <Award size={14} className="text-molten-gold" />
              <span className="font-mono text-[10px] font-bold text-steel-light tracking-widest uppercase">
                COEP 1928 - Pune
              </span>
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
                <div className="flex flex-wrap items-center justify-between border-b border-river-mist/60 pb-3 sm:pb-4 gap-2 pr-0 sm:pr-40">
                  <div className="flex items-center gap-2 text-mashaal-ember">
                    <History size={15} />
                    <span className="font-mono text-[10px] sm:text-xs uppercase tracking-widest font-bold">
                      {currentChapter.subtitle}
                    </span>
                  </div>
                  <span className="font-cinzel text-lg sm:text-2xl font-bold text-champagne tabular-nums">
                    Year {currentChapter.year}
                  </span>
                </div>

                {/* Chapter Heading */}
                <h2 className="font-cinzel text-2xl xs:text-3xl sm:text-4xl font-semibold text-steel-light leading-tight">
                  {currentChapter.title}
                </h2>

                {/* Narrative Text (Clean readable editorial body instead of wall-of-italics) */}
                <p className="border-l-2 border-mashaal-ember/45 pl-4 sm:pl-5 text-sm xs:text-[15px] sm:text-base leading-[1.75] text-steel-light/90 font-normal">
                  {currentChapter.text}
                </p>

                {/* Chapter Highlights */}
                <div className="mt-4 sm:mt-6 rounded-xl border border-river-mist/60 bg-[#14100b] p-4 sm:p-5 space-y-2.5">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-mashaal-ember block">
                    Verified Historical Milestones
                  </span>
                  <ul className="space-y-1.5 text-xs sm:text-[13px] text-steel">
                    {currentChapter.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-molten-gold font-mono mt-0.5">-</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Logbook Author Attribution */}
                <div className="pt-1 text-right">
                  <span className="text-xs font-mono text-steel-dim">
                    - {currentChapter.author}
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

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { LOGBOOK_CHAPTERS } from '@/data/regattaData';
import { useSiteConfig } from '@/context/SiteConfigContext';

const MILESTONE_IMAGES: Record<string, string> = {
  '1928': '/gallery/6.jpg',
  '1944': '/gallery/mashaal-fire-crown.jpg',
  '1976': '/gallery/3.jpg',
  '2005': '/gallery/4.jpg',
  '2027': '/gallery/5.jpg',
};

export default function HeritageTimeline() {
  const sectionRef = useRef<HTMLElement>(null);
  const { isTabVisible } = useSiteConfig();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Subtle horizontal drift linked to vertical scroll
  const trackX = useTransform(scrollYProgress, [0, 1], ['2%', '-8%']);

  const chapters = [...LOGBOOK_CHAPTERS].sort((a, b) => Number(a.year) - Number(b.year));

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-y border-river-mist bg-river-abyss py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.35em] text-mashaal-ember">
            1928 - 2027 Archive Reel
          </span>
          <h2 className="mt-2 font-cinzel text-3xl sm:text-5xl font-semibold text-steel-light">
            Ninety-Nine Years on the Water
          </h2>
        </div>
        {isTabVisible('/legacy') && (
          <Link
            to="/legacy"
            className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-champagne hover:text-mashaal-ember transition-colors"
          >
            <span>Open Full Logbook</span>
            <ArrowRight size={14} />
          </Link>
        )}
      </div>

      {/* Horizontal Draggable & Scroll-Linked Track */}
      <motion.div
        style={{ x: trackX }}
        className="flex gap-6 px-4 sm:px-8 lg:px-16 cursor-grab active:cursor-grabbing overflow-x-auto pb-4 no-scrollbar"
      >
        {chapters.map((ch) => {
          const img = MILESTONE_IMAGES[ch.year] || '/gallery/1.jpg';
          return (
            <div
              key={ch.id}
              className="group w-[290px] sm:w-[340px] shrink-0 border-t-2 border-river-mist pt-5 transition-colors duration-300 hover:border-mashaal-ember"
            >
              <div className="flex items-baseline justify-between mb-3">
                <span className="font-cinzel text-3xl sm:text-4xl font-semibold text-steel-light">
                  {ch.year}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-steel-dim">
                  {ch.subtitle.split(':')[0]}
                </span>
              </div>

              <div className="relative h-44 w-full overflow-hidden rounded-lg bg-river-deep mb-4">
                <img
                  src={img}
                  alt={ch.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover grayscale contrast-110 transition-all duration-700 ease-out group-hover:grayscale-0 group-hover:scale-105"
                />
              </div>

              <h3 className="font-cinzel text-xl font-semibold text-steel-light group-hover:text-mashaal-ember transition-colors">
                {ch.title}
              </h3>
              <p className="mt-2 text-xs text-steel leading-relaxed line-clamp-3">
                {ch.text}
              </p>
            </div>
          );
        })}
      </motion.div>
    </section>
  );
}

import React from 'react';
import { Flame, Anchor } from 'lucide-react';

const MARQUEE_ITEMS = [
  'EST. 1928',
  '99TH COEP REGATTA',
  'FORGED IN LEGACY',
  'MULA RIVER, PUNE',
  "INDIA'S OLDEST COLLEGE FESTIVAL",
  'ROAD TO CENTENARY',
  'LIMCA BOOK OF RECORDS',
];

export default function MarqueeRibbon() {
  return (
    <div className="relative w-full overflow-hidden border-y border-molten-gold/25 bg-river-abyss/90 py-3 sm:py-3.5 backdrop-blur-md select-none">
      {/* Subtle edge fades */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 sm:w-24 bg-gradient-to-r from-river-abyss to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 sm:w-24 bg-gradient-to-l from-river-abyss to-transparent" />

      <div className="animate-marquee items-center">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center gap-6 sm:gap-10 pr-6 sm:pr-10">
            {MARQUEE_ITEMS.map((item, idx) => (
              <div key={`${dup}-${idx}`} className="flex items-center gap-6 sm:gap-10 whitespace-nowrap">
                <span className="font-cinzel text-[10px] sm:text-xs font-bold tracking-[0.3em] text-champagne">
                  {item}
                </span>
                {idx % 2 === 0 ? (
                  <Anchor size={12} className="text-water-cyan/70 shrink-0" />
                ) : (
                  <Flame size={12} className="text-molten-gold/80 shrink-0" />
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Navigation, Info, X, Shield, Eye } from 'lucide-react';
import PageWrapper from '@/components/ui/PageWrapper';
import SectionHeader from '@/components/ui/SectionHeader';
import { RIVER_LANDMARKS } from '@/data/regattaData';
import { Landmark } from '@/types';

export default function RiverCoursePage() {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedLandmark, setSelectedLandmark] = useState<Landmark | null>(RIVER_LANDMARKS[0] || null);

  const categories = ['All', 'Racing', 'Spectator', 'Facility', 'Historic'];

  const filteredLandmarks = RIVER_LANDMARKS.filter(
    (l) => activeCategory === 'All' || l.category === activeCategory
  );

  return (
    <PageWrapper className="min-h-screen bg-obsidian px-6 pt-32 pb-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          kicker="Venue Coordinates & Navigation"
          title="Mula River Course Map"
          subtitle="Explore the 500-meter sprint course, judges finish tower, historic boathouse, and spectator enclosures on the Mula River."
        />

        {/* Category Filters */}
        <div className="mb-8 flex flex-wrap justify-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all ${
                activeCategory === cat
                  ? 'bg-molten-gold text-obsidian shadow'
                  : 'border border-molten-gold/20 text-steel hover:border-molten-gold hover:text-champagne'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Interactive Nautical Map Container */}
        <div className="relative overflow-hidden rounded-3xl border-2 border-molten-gold/30 bg-[#080d16] p-4 sm:p-6 shadow-[0_0_50px_rgba(0,0,0,0.8)]">
          {/* Map Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-molten-gold/20 pb-4 mb-4">
            <div className="flex items-center gap-2">
              <Navigation size={18} className="text-molten-gold" />
              <span className="font-cinzel text-xs font-bold uppercase tracking-widest text-champagne">
                COEP Boat Club Aquatic Grid • 18°31&apos;49&quot;N 73°51&apos;42&quot;E
              </span>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono text-steel-dim">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-molten-gold" /> Racing Track
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-water-cyan" /> Spectator Stands
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-mashaal-ember" /> Fire Arena
              </span>
            </div>
          </div>

          {/* SVG Map Canvas with Interactive Pins */}
          <div className="relative w-full aspect-[16/9] min-h-[380px] rounded-2xl bg-gradient-to-b from-[#09111c] via-[#0d1624] to-[#080d16] overflow-hidden border border-river-mist/30">
            {/* River flow representation */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="riverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.15" />
                  <stop offset="50%" stopColor="#0284c7" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#0369a1" stopOpacity="0.1" />
                </linearGradient>
              </defs>
              {/* Stylized Mula River Path */}
              <path
                d="M 0,220 C 250,180 550,260 850,210 C 1100,170 1400,230 1600,200 L 1600,420 C 1350,460 1050,400 800,440 C 500,490 200,430 0,470 Z"
                fill="url(#riverGrad)"
              />
              {/* 500m Course Marker Lines */}
              <line x1="15%" y1="35%" x2="15%" y2="65%" stroke="#D4AF37" strokeWidth="2" strokeDasharray="4 4" opacity="0.6" />
              <text x="15%" y="30%" fill="#D4AF37" fontSize="11" fontFamily="monospace" textAnchor="middle">START (500M)</text>

              <line x1="68%" y1="35%" x2="68%" y2="65%" stroke="#D4AF37" strokeWidth="2" strokeDasharray="4 4" opacity="0.6" />
              <text x="68%" y="30%" fill="#D4AF37" fontSize="11" fontFamily="monospace" textAnchor="middle">FINISH TOWER</text>
            </svg>

            {/* Interactive Pins */}
            {filteredLandmarks.map((landmark) => {
              const isSelected = selectedLandmark?.id === landmark.id;
              return (
                <button
                  key={landmark.id}
                  onClick={() => setSelectedLandmark(landmark)}
                  style={{ left: `${landmark.x}%`, top: `${landmark.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group focus:outline-none z-10"
                  aria-label={landmark.name}
                >
                  <div
                    className={`relative flex items-center justify-center rounded-full p-2 transition-all ${
                      isSelected
                        ? 'bg-molten-gold text-obsidian scale-125 shadow-[0_0_20px_#D4AF37]'
                        : 'bg-river-abyss/90 border border-molten-gold text-champagne hover:scale-110'
                    }`}
                  >
                    <MapPin size={16} />
                  </div>
                  {/* Tooltip on hover */}
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block whitespace-nowrap rounded-md bg-river-abyss/95 border border-molten-gold/30 px-2 py-0.5 text-[10px] font-bold text-white shadow-lg pointer-events-none">
                    {landmark.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected Landmark Info Drawer */}
          <div className="mt-6 border-t border-molten-gold/15 pt-5">
            {selectedLandmark ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-8 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-molten-gold/20 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-champagne">
                      {selectedLandmark.category} Landmark
                    </span>
                  </div>
                  <h3 className="font-cinzel text-xl font-bold text-gradient-gold">
                    {selectedLandmark.name}
                  </h3>
                  <p className="text-xs text-steel leading-relaxed">
                    {selectedLandmark.description}
                  </p>
                  <p className="text-xs text-water-cyan font-mono pt-1">
                    Entry & Access: {selectedLandmark.accessInfo}
                  </p>
                </div>

                <div className="md:col-span-4 bg-river-surface/60 rounded-2xl border border-river-mist/30 p-4">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-steel-dim block mb-2">
                    Key Facilities
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedLandmark.amenities.map((item, idx) => (
                      <span
                        key={idx}
                        className="rounded-md bg-river-abyss border border-molten-gold/15 px-2 py-1 text-[10px] text-champagne"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-steel-dim italic text-center">
                Click any landmark pin on the Mula river chart to inspect facility details.
              </p>
            )}
          </div>
        </div>

        {/* Accessible Structured Text Alternative */}
        <div className="mt-12 rounded-2xl border border-river-mist/30 bg-river-abyss/50 p-6">
          <h4 className="font-cinzel text-sm font-bold uppercase tracking-widest text-steel-light mb-4">
            Accessible Venue Directory
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {RIVER_LANDMARKS.map((lm) => (
              <div key={lm.id} className="p-3 rounded-xl border border-river-mist/20 bg-river-surface/30">
                <p className="font-bold text-champagne">{lm.name}</p>
                <p className="text-steel-dim mt-0.5">{lm.accessInfo}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}

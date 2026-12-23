import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Navigation, Info, X, Shield, Eye, Play, RotateCcw, Award, Zap, Flag } from 'lucide-react';
import PageWrapper from '@/components/ui/PageWrapper';
import SectionHeader from '@/components/ui/SectionHeader';
import { RIVER_LANDMARKS } from '@/data/regattaData';
import { Landmark } from '@/types';

export default function RiverCoursePage() {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedLandmark, setSelectedLandmark] = useState<Landmark | null>(RIVER_LANDMARKS[0] || null);

  // Live 500m Sprint Simulator State
  const [isSimulating, setIsSimulating] = useState(false);
  const [raceProgress, setRaceProgress] = useState(0); // 0 to 100%
  const [raceWinner, setRaceWinner] = useState<string | null>(null);
  const [boat1Lead, setBoat1Lead] = useState(0);

  const categories = ['All', 'Racing', 'Spectator', 'Facility', 'Historic'];

  const filteredLandmarks = RIVER_LANDMARKS.filter(
    (l) => activeCategory === 'All' || l.category === activeCategory
  );

  // Simulation tick engine
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isSimulating && raceProgress < 100) {
      interval = setInterval(() => {
        setRaceProgress((prev) => {
          const next = prev + 1.2;
          if (next >= 100) {
            setIsSimulating(false);
            const winner = Math.random() > 0.4 ? 'COEP Varsity Stroke' : 'Alumni Rowers Guild';
            setRaceWinner(winner);
            return 100;
          }
          // Slight realistic lead variation
          setBoat1Lead(Math.sin(next * 0.15) * 12);
          return next;
        });
      }, 60);
    }
    return () => clearInterval(interval);
  }, [isSimulating, raceProgress]);

  const handleStartRace = () => {
    setRaceProgress(0);
    setRaceWinner(null);
    setIsSimulating(true);
  };

  const handleResetRace = () => {
    setIsSimulating(false);
    setRaceProgress(0);
    setRaceWinner(null);
  };

  return (
    <PageWrapper className="min-h-screen bg-obsidian px-6 pt-32 pb-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          kicker="Venue Coordinates & Live Race Telemetry"
          title="Mula River Course Map"
          subtitle="Explore the 500-meter sprint course, judges finish tower, historic boathouse, or run the live 500m Regatta Sprint Simulator."
        />

        {/* Practical Visitor Directions & Gate Access */}
        <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-river-mist bg-river-surface p-4 sm:px-6 shadow-sm">
          <div className="space-y-1">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-mashaal-ember">
              COEP Boat Club • Sangam Basin, Shivajinagar, Pune 411005
            </p>
            <p className="text-xs sm:text-sm text-steel">
              Spectator Entry via Boat Club Gate (off Wellesley Road). Two-wheeler &amp; four-wheeler parking at COEP Main Ground.
            </p>
          </div>
          <a
            href="https://maps.google.com/?q=COEP+Boat+Club+Pune"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg btn-heritage-primary px-4 py-2.5 text-xs font-semibold uppercase tracking-wider shadow-sm transition-transform hover:-translate-y-0.5"
          >
            <Navigation size={14} />
            <span>Get Directions</span>
          </a>
        </div>

        {/* Live Race Sprint Simulator Banner */}
        <div className="mb-10 rounded-2xl border border-molten-gold/40 bg-gradient-to-r from-river-abyss via-obsidian to-river-abyss p-5 sm:p-6 shadow-[0_0_40px_rgba(212,175,55,0.12)]">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-molten-gold to-amber-600 text-obsidian shadow-md">
                <Zap size={22} className="animate-pulse" />
              </div>
              <div>
                <h3 className="font-cinzel text-base sm:text-lg font-bold text-champagne">
                  500M Regatta Sprint Simulator
                </h3>
                <p className="text-xs text-steel">
                  Experience a real-time regatta sprint: Lane 1 (COEP Varsity) vs Lane 2 (Alumni Guild)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              {!isSimulating && raceProgress === 0 && (
                <button
                  onClick={handleStartRace}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-molten-gold to-amber-500 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian shadow-lg hover:scale-105 transition-all"
                >
                  <Play size={14} fill="currentColor" />
                  <span>Flag Off Race</span>
                </button>
              )}
              {isSimulating && (
                <div className="flex items-center gap-2 rounded-xl bg-amber-500/20 border border-amber-500/40 px-4 py-2 text-xs font-mono text-molten-gold animate-pulse">
                  <span className="h-2 w-2 rounded-full bg-mashaal-ember animate-ping" />
                  Racing: {(raceProgress * 5).toFixed(0)}m / 500m
                </div>
              )}
              {raceProgress > 0 && (
                <button
                  onClick={handleResetRace}
                  className="flex items-center gap-1.5 rounded-xl border border-molten-gold/30 bg-river-surface px-4 py-2 text-xs font-semibold text-champagne hover:border-molten-gold"
                >
                  <RotateCcw size={14} />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Race Progress Bar & Winner Alert */}
          {(isSimulating || raceProgress > 0) && (
            <div className="mt-5 pt-4 border-t border-molten-gold/15 space-y-3">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-molten-gold font-bold">Lane 1: COEP Varsity (Stroke 40 SPM)</span>
                <span className="text-water-cyan font-bold">Lane 2: Alumni Guild (Stroke 38 SPM)</span>
              </div>
              <div className="relative h-3 w-full overflow-hidden rounded-full bg-river-surface border border-river-mist">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-molten-gold transition-all duration-75"
                  style={{ width: `${raceProgress}%` }}
                />
              </div>
              {raceWinner && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center justify-center gap-2 rounded-xl bg-molten-gold/15 border border-molten-gold/50 p-3 text-center text-xs font-cinzel font-bold text-champagne"
                >
                  <Award size={18} className="text-molten-gold" />
                  <span>VICTORY! {raceWinner} claims the Centenary Gold Trophy!</span>
                </motion.div>
              )}
            </div>
          )}
        </div>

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
        <div className="relative overflow-hidden rounded-2xl border border-molten-gold/30 bg-[#080d16] p-4 sm:p-6 shadow-[0_12px_40px_rgba(0,0,0,0.45)]">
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
                  <stop offset="0%" stopColor="#3f7078" stopOpacity="0.22" />
                  <stop offset="50%" stopColor="#244752" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#162c36" stopOpacity="0.16" />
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

            {/* Live Racing Boats Overlay on Track */}
            {raceProgress > 0 && (
              <>
                <div
                  style={{
                    left: `${Math.min(68, 15 + (raceProgress / 100) * 53 + (boat1Lead / 500) * 53)}%`,
                    top: '46%',
                  }}
                  className="absolute -translate-y-1/2 pointer-events-none transition-all duration-75 z-20"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-14 rounded-full bg-gradient-to-r from-amber-600 via-molten-gold to-yellow-200 shadow-[0_0_14px_#D4AF37] relative flex items-center justify-end">
                      <span className="h-3.5 w-1 rounded-full bg-red-600 absolute right-0" />
                    </span>
                    <span className="font-mono text-[9px] font-bold text-champagne bg-black/85 px-1.5 py-0.5 rounded border border-molten-gold/50 whitespace-nowrap shadow-md">
                      L1 • COEP
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    left: `${Math.min(68, 15 + (raceProgress / 100) * 53 - (boat1Lead / 500) * 53)}%`,
                    top: '55%',
                  }}
                  className="absolute -translate-y-1/2 pointer-events-none transition-all duration-75 z-20"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-14 rounded-full bg-gradient-to-r from-[#162c36] via-[#3f7078] to-[#cbd5e1] shadow-[0_0_12px_rgba(63,112,120,0.65)] relative flex items-center justify-end">
                      <span className="h-3.5 w-1 rounded-full bg-amber-400 absolute right-0" />
                    </span>
                    <span className="font-mono text-[9px] font-bold text-water-cyan bg-black/85 px-1.5 py-0.5 rounded border border-water-cyan/50 whitespace-nowrap shadow-md">
                      L2 • ALUMNI
                    </span>
                  </div>
                </div>
              </>
            )}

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

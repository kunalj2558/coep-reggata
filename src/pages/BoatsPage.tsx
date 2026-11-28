import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Anchor, Gauge, Users, Award, Shield, CheckCircle2, ChevronRight } from 'lucide-react';
import PageWrapper from '@/components/ui/PageWrapper';
import SectionHeader from '@/components/ui/SectionHeader';
import { BOAT_FLEET } from '@/data/regattaData';
import { BoatModel } from '@/types';

export default function BoatsPage() {
  const [selectedBoat, setSelectedBoat] = useState<BoatModel>(BOAT_FLEET[0] || {} as BoatModel);
  const [activeComponent, setActiveComponent] = useState<number>(0);

  return (
    <PageWrapper className="min-h-screen bg-obsidian px-6 pt-32 pb-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          kicker="Naval Fleet & Inspection"
          title="Interactive Boat Garage"
          subtitle="Inspect the racing shells, traditional wooden punts, kayaks, and ceremonial Mashaal craft that power the 99th Regatta."
        />

        {/* Fleet Selector Tabs */}
        <div className="mb-10 flex flex-wrap justify-center gap-2">
          {BOAT_FLEET.map((boat) => (
            <button
              key={boat.id}
              onClick={() => {
                setSelectedBoat(boat);
                setActiveComponent(0);
              }}
              className={`rounded-full px-5 py-2 text-xs font-bold uppercase tracking-wider transition-all ${
                selectedBoat.id === boat.id
                  ? 'bg-molten-gold text-obsidian shadow-[0_0_20px_rgba(212,175,55,0.3)]'
                  : 'border border-molten-gold/20 text-steel hover:border-molten-gold hover:text-champagne'
              }`}
            >
              {boat.name}
            </button>
          ))}
        </div>

        {/* Main Inspection Bay */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* 3D / Blueprint Inspection Canvas */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="relative overflow-hidden rounded-3xl border-2 border-molten-gold/30 bg-gradient-to-b from-[#0a0f18] via-[#0f1726] to-[#080d16] p-8 shadow-2xl min-h-[460px] flex flex-col justify-between">
              {/* Header inside canvas */}
              <div className="flex items-center justify-between border-b border-molten-gold/20 pb-4">
                <div>
                  <span className="font-mono text-[9px] font-bold tracking-[0.4em] text-molten-gold uppercase block">
                    Cadence & Spec Blueprint
                  </span>
                  <h3 className="font-cinzel text-2xl font-bold text-champagne">
                    {selectedBoat.name}
                  </h3>
                </div>
                <span className="rounded-full bg-molten-gold/15 border border-molten-gold/30 px-3 py-1 text-[10px] font-mono text-champagne">
                  {selectedBoat.category}
                </span>
              </div>

              {/* Blueprint Graphic / Craft Silhouette with Interactive Component Nodes */}
              <div className="relative my-8 py-10 flex flex-col items-center justify-center">
                {/* Stylized Craft Silhouette */}
                <div className="relative w-full max-w-lg h-24 bg-gradient-to-r from-transparent via-molten-gold/25 to-transparent rounded-full flex items-center justify-center border-y border-molten-gold/30">
                  <div className="h-4 w-3/4 rounded-full bg-gradient-to-r from-amber-700 via-molten-gold to-amber-900 shadow-[0_0_25px_rgba(212,175,55,0.4)]" />
                  
                  {/* Interactive Component Hotspots */}
                  {selectedBoat.components.map((comp, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveComponent(idx)}
                      style={{ left: `${25 + idx * 26}%` }}
                      className="absolute -translate-y-8 flex flex-col items-center group"
                    >
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold transition-transform ${
                          activeComponent === idx
                            ? 'bg-molten-gold text-obsidian scale-125 shadow-[0_0_15px_#D4AF37]'
                            : 'bg-river-abyss border border-molten-gold text-champagne group-hover:scale-110'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="mt-1 font-mono text-[9px] text-steel-dim group-hover:text-champagne hidden sm:block">
                        {comp.name.split(' ')[0]}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="mt-8 font-mono text-[10px] text-steel-dim uppercase tracking-widest text-center">
                  Click highlighted component nodes above to inspect naval engineering
                </p>
              </div>

              {/* Active Component Detail Banner */}
              <div className="rounded-2xl border border-molten-gold/25 bg-river-abyss/90 p-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-molten-gold text-[10px] font-bold text-obsidian">
                    {activeComponent + 1}
                  </span>
                  <h4 className="font-cinzel text-xs font-bold uppercase tracking-wider text-champagne">
                    {selectedBoat.components[activeComponent]?.name}
                  </h4>
                </div>
                <p className="text-xs text-steel pl-7">
                  {selectedBoat.components[activeComponent]?.desc}
                </p>
              </div>
            </div>

            {/* Historical Heritage Context */}
            <div className="mt-6 rounded-2xl border border-molten-gold/15 bg-river-abyss/60 p-6">
              <h4 className="font-cinzel text-xs font-bold uppercase tracking-widest text-molten-gold mb-2">
                Heritage & Historical Context
              </h4>
              <p className="font-playfair text-xs italic text-slate-300 leading-relaxed">
                &ldquo;{selectedBoat.historicalContext}&rdquo;
              </p>
            </div>
          </div>

          {/* Technical Specifications Panel */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl border border-molten-gold/25 bg-river-abyss p-7 shadow-xl">
              <h4 className="font-cinzel text-xs font-bold uppercase tracking-[0.3em] text-champagne mb-6 flex items-center gap-2">
                <Gauge size={16} className="text-molten-gold" />
                <span>Naval Engineering Metrics</span>
              </h4>

              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-river-mist/30 pb-3">
                  <span className="text-xs text-steel font-mono">Hull Length:</span>
                  <span className="font-mono text-sm font-bold text-champagne">
                    {selectedBoat.lengthMeters} meters
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-river-mist/30 pb-3">
                  <span className="text-xs text-steel font-mono">Unladen Hull Weight:</span>
                  <span className="font-mono text-sm font-bold text-champagne">
                    {selectedBoat.weightKg} kg
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-river-mist/30 pb-3">
                  <span className="text-xs text-steel font-mono">Crew Capacity:</span>
                  <span className="font-mono text-sm font-bold text-champagne flex items-center gap-1">
                    <Users size={13} className="text-molten-gold" />
                    <span>{selectedBoat.crewCount} Rower(s)</span>
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-river-mist/30 pb-3">
                  <span className="text-xs text-steel font-mono">Peak Sprint Velocity:</span>
                  <span className="font-mono text-sm font-bold text-water-cyan">
                    ~{selectedBoat.speedKmh} km/h
                  </span>
                </div>
              </div>

              {/* Description */}
              <p className="mt-6 text-xs text-steel leading-relaxed font-light">
                {selectedBoat.description}
              </p>
            </div>

            {/* Inspection Checklist Card */}
            <div className="rounded-3xl border border-molten-gold/15 bg-river-surface/40 p-6 text-xs space-y-3">
              <h5 className="font-cinzel font-bold text-champagne flex items-center gap-2">
                <Shield size={14} className="text-molten-gold" />
                <span>Pre-Race Inspection Protocol</span>
              </h5>
              <div className="space-y-2 text-steel">
                <div className="flex items-start gap-2">
                  <CheckCircle2 size={13} className="text-emerald-400 mt-0.5" />
                  <span>Buoyancy chambers water-tight and seal inspected.</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 size={13} className="text-emerald-400 mt-0.5" />
                  <span>Oarlock height and pitch angle calibrated to 4 degrees.</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 size={13} className="text-emerald-400 mt-0.5" />
                  <span>Bow safety rubber ball secured for collision dampening.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}

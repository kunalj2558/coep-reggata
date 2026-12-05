import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, MapPin, Anchor, Flame, Shield, Award, Sparkles } from 'lucide-react';
import PageWrapper from '@/components/ui/PageWrapper';
import SectionHeader from '@/components/ui/SectionHeader';
import Button from '@/components/ui/Button';
import { SIGNATURE_EVENTS } from '@/data/regattaData';
import { RegattaEvent, EventCategory } from '@/types';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export default function EventsPage() {
  const [events, setEvents] = useState<RegattaEvent[]>(SIGNATURE_EVENTS);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedPeriod, setSelectedPeriod] = useState<'All' | 'Day' | 'Night'>('All');
  const [activeModalEvent, setActiveModalEvent] = useState<RegattaEvent | null>(null);

  useEffect(() => {
    async function loadDynamicEvents() {
      if (!isSupabaseConfigured) return;
      try {
        const { data } = await supabase
          .from('events')
          .select('*')
          .or('status.eq.published,status.is.null')
          .order('display_order', { ascending: true });

        if (data && data.length > 0) {
          const mapped: RegattaEvent[] = data.map((d: any) => ({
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
            rules: d.rules || [],
            historyNote: d.history_note || d.historyNote || 'Historic event of the COEP Boat Club Regatta since 1928.',
          }));
          setEvents(mapped);
        }
      } catch (err) {
        console.error('Failed to load dynamic events from Supabase:', err);
      }
    }
    loadDynamicEvents();
  }, []);

  const categories = ['All', 'Signature Climax', 'Artistry', 'Olympic Racing', 'Tradition', 'Competitive', 'Display'];

  const filteredEvents = events.filter((ev) => {
    const matchesCat = selectedCategory === 'All' || ev.category === selectedCategory;
    const matchesPeriod = selectedPeriod === 'All' || ev.period === selectedPeriod;
    return matchesCat && matchesPeriod;
  });

  return (
    <PageWrapper className="min-h-screen bg-obsidian px-6 pt-32 pb-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          kicker="Nautical Programme"
          title="Events & Performances"
          subtitle="Explore the 5 signature spectacles and rowing races that have defined the Mula River since 1928."
        />

        {/* Filter Controls */}
        <div className="mb-10 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-river-mist/60 pb-6">
          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 justify-center md:justify-start">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-3.5 py-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider transition-all ${
                  selectedCategory === cat
                    ? 'btn-heritage-primary shadow-sm'
                    : 'border border-river-mist text-steel hover:border-molten-gold hover:text-steel-light bg-river-surface/60'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Period Selector (Day vs Night) */}
          <div className="flex rounded-lg border border-river-mist bg-river-surface/70 p-1">
            {(['All', 'Day', 'Night'] as const).map((period) => (
              <button
                key={period}
                onClick={() => setSelectedPeriod(period)}
                className={`rounded-md px-3.5 py-1 text-[11px] font-mono font-semibold uppercase tracking-wider transition-all ${
                  selectedPeriod === period
                    ? 'btn-heritage-primary shadow-sm'
                    : 'text-steel hover:text-steel-light'
                }`}
              >
                {period === 'All' ? 'Full Day' : `${period} Regatta`}
              </button>
            ))}
          </div>
        </div>

        {/* Events Grid with 3D Tilt Card Simulation */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredEvents.map((event, idx) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              whileHover={{ y: -6, scale: 1.01 }}
              className="card-prestige group relative flex flex-col justify-between overflow-hidden rounded-2xl p-5 sm:p-6 transition-all hover:border-molten-gold/50 hover:shadow-[0_0_35px_rgba(212,175,55,0.18)]"
            >
              <div>
                {/* Event Photo Preview Showcase */}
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

                  {/* Header Badges (High-contrast over event photography in both themes) */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
                    <span className="rounded-md bg-[#0B0E14]/82 backdrop-blur-md px-2.5 py-1 text-[9px] font-mono font-bold uppercase tracking-widest !text-[#FAF6EE] border border-[#D4AF37]/45 shadow-sm">
                      {event.category}
                    </span>
                    <div className="flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-md bg-[#0B0E14]/82 backdrop-blur-md !text-[#FAF6EE] border border-white/20 shadow-sm">
                      <Clock size={11} className="text-[#D4AF37]" />
                      <span>{event.timing}</span>
                    </div>
                  </div>

                  <div className="absolute bottom-2.5 right-3 z-10">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-[#0B0E14]/82 backdrop-blur-sm !text-[#E2E8F0] border border-white/15">
                      {event.period} Programme
                    </span>
                  </div>
                </div>

                {/* Title */}
                <h3 className="font-cinzel text-2xl font-semibold text-steel-light group-hover:text-mashaal-ember transition-colors">
                  {event.title}
                </h3>

                {/* Venue tag */}
                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-steel-dim">
                  <MapPin size={12} className="text-mashaal-ember" />
                  <span>{event.venue}</span>
                </div>

                {/* Short Description */}
                <p className="mt-3 text-sm leading-[1.65] text-steel font-normal">
                  {event.shortDesc}
                </p>

                {/* Spec preview pill */}
                <div className="mt-5 rounded-xl border border-river-mist/70 bg-river-abyss/75 p-3.5 text-xs space-y-1.5">
                  <div className="flex justify-between text-steel">
                    <span className="text-steel-dim font-mono">Craft Length</span>
                    <span className="font-semibold text-steel-light">{event.specs.length}</span>
                  </div>
                  <div className="flex justify-between text-steel">
                    <span className="text-steel-dim font-mono">Crew Size</span>
                    <span className="font-semibold text-steel-light">{event.specs.crew}</span>
                  </div>
                </div>
              </div>

              {/* Action */}
              <div className="mt-6 pt-4 border-t border-river-mist/30 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-widest text-steel-dim font-mono">
                  COEP Boat Club
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setActiveModalEvent(event)}
                  className="text-[11px]"
                >
                  Technical Specs
                </Button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Modal: Technical Specs & Rules */}
        <AnimatePresence>
          {activeModalEvent && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian/85 backdrop-blur-md"
              onClick={() => setActiveModalEvent(null)}
            >
              <motion.div
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-river-mist bg-river-surface p-6 sm:p-8 shadow-[0_24px_60px_rgba(11,19,43,0.28)]"
              >
                {/* Close Button */}
                <button
                  onClick={() => setActiveModalEvent(null)}
                  className="absolute top-6 right-6 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#0B0E14]/80 backdrop-blur-md !text-[#FAF6EE] hover:text-white border border-white/20"
                >
                  <X size={18} />
                </button>

                {/* Event Hero Showcase Image in Modal */}
                <div className="relative h-56 sm:h-64 w-full overflow-hidden rounded-2xl mb-6 border border-molten-gold/30 bg-river-abyss shadow-md">
                  <img
                    src={activeModalEvent.image}
                    alt={activeModalEvent.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-river-abyss via-transparent to-black/25 pointer-events-none" />
                </div>

                {/* Modal Header */}
                <div className="flex items-center gap-2 mb-2">
                  <span className="rounded-full bg-molten-gold/15 px-3 py-1 text-[9px] font-bold uppercase tracking-widest text-champagne border border-molten-gold/30">
                    {activeModalEvent.category}
                  </span>
                  <span className="text-xs font-mono text-steel-dim">{activeModalEvent.period} Regatta</span>
                </div>
                <h2 className="font-cinzel text-3xl font-bold text-gradient-gold">
                  {activeModalEvent.title}
                </h2>
                <p className="mt-3 text-sm text-steel leading-relaxed">
                  {activeModalEvent.fullDesc}
                </p>

                {/* Technical Specifications Grid */}
                <div className="mt-8">
                  <h4 className="font-cinzel text-xs font-bold uppercase tracking-[0.3em] text-champagne mb-4 flex items-center gap-2">
                    <Anchor size={14} className="text-molten-gold" />
                    <span>Nautical & Boat Specifications</span>
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    <div className="rounded-xl border border-river-mist/30 bg-river-surface/50 p-3.5">
                      <span className="text-[10px] font-mono uppercase text-steel-dim block">Craft Length</span>
                      <span className="font-semibold text-sm text-champagne">{activeModalEvent.specs.length}</span>
                    </div>
                    <div className="rounded-xl border border-river-mist/30 bg-river-surface/50 p-3.5">
                      <span className="text-[10px] font-mono uppercase text-steel-dim block">Hull Weight</span>
                      <span className="font-semibold text-sm text-champagne">{activeModalEvent.specs.weight}</span>
                    </div>
                    <div className="rounded-xl border border-river-mist/30 bg-river-surface/50 p-3.5">
                      <span className="text-[10px] font-mono uppercase text-steel-dim block">Crew Capacity</span>
                      <span className="font-semibold text-sm text-champagne">{activeModalEvent.specs.crew}</span>
                    </div>
                    <div className="rounded-xl border border-river-mist/30 bg-river-surface/50 p-3.5">
                      <span className="text-[10px] font-mono uppercase text-steel-dim block">Material Construction</span>
                      <span className="font-semibold text-sm text-champagne">{activeModalEvent.specs.material}</span>
                    </div>
                    <div className="rounded-xl border border-river-mist/30 bg-river-surface/50 p-3.5">
                      <span className="text-[10px] font-mono uppercase text-steel-dim block">Stroke / Cadence</span>
                      <span className="font-semibold text-sm text-champagne">{activeModalEvent.specs.strokeRate}</span>
                    </div>
                    {activeModalEvent.specs.oarLength && (
                      <div className="rounded-xl border border-river-mist/30 bg-river-surface/50 p-3.5">
                        <span className="text-[10px] font-mono uppercase text-steel-dim block">Oar / Paddle Specs</span>
                        <span className="font-semibold text-sm text-champagne">{activeModalEvent.specs.oarLength}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Safety & Performance Protocols */}
                {activeModalEvent.rules && activeModalEvent.rules.length > 0 && (
                  <div className="mt-8 border-t border-river-mist/30 pt-6">
                    <h4 className="font-cinzel text-xs font-bold uppercase tracking-[0.3em] text-champagne mb-3 flex items-center gap-2">
                      <Shield size={14} className="text-water-cyan" />
                      <span>Safety & Performance Regulations</span>
                    </h4>
                    <ul className="space-y-2 text-xs text-steel">
                      {activeModalEvent.rules.map((rule, rIdx) => (
                        <li key={rIdx} className="flex items-start gap-2">
                          <span className="text-molten-gold mt-0.5">•</span>
                          <span>{rule}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Historical Note */}
                <div className="mt-8 rounded-2xl border border-molten-gold/20 bg-river-surface/40 p-5">
                  <p className="font-cinzel text-[10px] font-bold uppercase tracking-widest text-molten-gold">Historical Origin</p>
                  <p className="mt-1 font-playfair text-xs italic text-slate-300 leading-relaxed">
                    &ldquo;{activeModalEvent.historyNote}&rdquo;
                  </p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageWrapper>
  );
}

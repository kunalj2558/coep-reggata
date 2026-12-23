import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, MapPin, Search, Sun, Moon, CheckCircle2, AlertCircle } from 'lucide-react';
import PageWrapper from '@/components/ui/PageWrapper';
import SectionHeader from '@/components/ui/SectionHeader';
import { SCHEDULE_DATA, REGATTA_METADATA } from '@/data/regattaData';
import { ScheduleItem } from '@/types';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { getScheduleItemStatus } from '@/utils/regattaTime';

export default function SchedulePage() {
  const [activePeriod, setActivePeriod] = useState<'All' | 'Day' | 'Night'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [scheduleItems, setScheduleItems] = useState<ScheduleItem[]>(SCHEDULE_DATA);

  useEffect(() => {
    async function loadDynamicSchedule() {
      if (!isSupabaseConfigured) return;
      try {
        const { data } = await supabase
          .from('schedule')
          .select('*')
          .eq('publication_status', 'published')
          .order('display_order', { ascending: true });

        if (data && data.length > 0) {
          const mapped: ScheduleItem[] = data.map((d: any) => ({
            id: d.id,
            time: d.time,
            endTime: d.end_time,
            title: d.title,
            category: d.category,
            venue: d.venue,
            period: d.period as 'Day' | 'Night',
            status: d.status as any,
            description: d.description || '',
          }));
          setScheduleItems(mapped);
        }
      } catch (err) {
        console.error('Failed to load dynamic schedule:', err);
      }
    }
    loadDynamicSchedule();
  }, []);

  const filteredItems = scheduleItems.filter((item) => {
    const matchesPeriod = activePeriod === 'All' || item.period === activePeriod;
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.venue.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesPeriod && matchesSearch;
  });

  return (
    <PageWrapper className="min-h-screen bg-obsidian px-6 pt-32 pb-24 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          kicker="Asia/Kolkata (IST)"
          title="Official Schedule"
          subtitle="Full day & night programme for the 99th Regatta on the Mula River. Times are subject to water flow and official referee whistles."
        />

        {/* Controls: Day vs Night Toggle & Search */}
        <div className="mb-8 sm:mb-12 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 rounded-2xl border border-molten-gold/20 bg-river-abyss p-3 sm:p-4">
          {/* Day / Night Switcher */}
          <div className="flex gap-1.5 sm:gap-2 w-full sm:w-auto">
            <button
              onClick={() => setActivePeriod('All')}
              className={`flex-1 sm:flex-initial rounded-xl px-3 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all text-center ${
                activePeriod === 'All'
                  ? 'bg-molten-gold text-obsidian shadow'
                  : 'text-steel hover:text-champagne hover:bg-river-surface'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setActivePeriod('Day')}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 rounded-xl px-3 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all ${
                activePeriod === 'Day'
                  ? 'bg-amber-500 text-obsidian shadow'
                  : 'text-steel hover:text-champagne hover:bg-river-surface'
              }`}
            >
              <Sun size={13} />
              <span className="hidden sm:inline">Day Races (09:00 - 17:00)</span>
              <span className="sm:hidden">Day</span>
            </button>
            <button
              onClick={() => setActivePeriod('Night')}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 rounded-xl px-3 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all ${
                activePeriod === 'Night'
                  ? 'bg-mashaal-ember text-white shadow'
                  : 'text-steel hover:text-champagne hover:bg-river-surface'
              }`}
            >
              <Moon size={13} />
              <span className="hidden sm:inline">Night Shows (18:30 - 22:00)</span>
              <span className="sm:hidden">Night</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-steel-dim" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search races or venues..."
              className="w-full rounded-xl border border-molten-gold/20 bg-river-surface pl-9 pr-4 py-2 text-xs text-steel-light placeholder-steel-dim focus:border-molten-gold focus:outline-none"
            />
          </div>
        </div>

        {/* Timeline List */}
        <div className="space-y-4">
          {filteredItems.map((item, i) => {
            const liveStatus = getScheduleItemStatus(
              REGATTA_METADATA.eventDateISO,
              item.time,
              item.endTime
            );
            return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, delay: i * 0.04 }}
              className={`relative overflow-hidden rounded-2xl border p-6 transition-all ${
                liveStatus === 'live'
                  ? 'border-mashaal-ember bg-gradient-to-r from-river-abyss via-red-950/20 to-river-abyss shadow-[0_0_30px_rgba(255,69,0,0.15)]'
                  : 'border-molten-gold/15 bg-river-abyss hover:border-molten-gold/30 hover:bg-river-surface/40'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                {/* Time & Badges */}
                <div className="flex items-center gap-4 min-w-[200px]">
                  <div className="flex flex-col">
                    <span className="font-mono text-xl sm:text-2xl font-bold text-champagne tabular-nums">
                      {item.time}
                    </span>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-steel-dim">
                      {item.period} Regatta
                    </span>
                  </div>
                  {liveStatus === 'live' ? (
                    <span className="flex items-center gap-1 rounded-full bg-mashaal-ember/20 border border-mashaal-ember px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-mashaal-ember animate-pulse">
                      <AlertCircle size={10} />
                      <span>Happening Now</span>
                    </span>
                  ) : liveStatus === 'completed' ? (
                    <span className="flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-400">
                      <CheckCircle2 size={10} />
                      <span>Completed</span>
                    </span>
                  ) : (
                    <span className="rounded-full bg-river-mist px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-steel">
                      Upcoming
                    </span>
                  )}
                </div>

                {/* Event Details */}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-molten-gold">
                      {item.category}
                    </span>
                    <span className="text-steel-dim">•</span>
                    <div className="flex items-center gap-1 text-xs text-steel-dim">
                      <MapPin size={11} className="text-water-cyan" />
                      <span>{item.venue}</span>
                    </div>
                  </div>
                  <h3 className="font-cinzel text-lg sm:text-xl font-bold text-steel-light mt-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-steel mt-1 font-light leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            </motion.div>
            );
          })}

          {filteredItems.length === 0 && (
            <div className="rounded-2xl border border-molten-gold/15 bg-river-abyss p-12 text-center">
              <p className="font-playfair text-base italic text-steel">
                No events found matching your search.
              </p>
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}

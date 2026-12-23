import { useState, useEffect } from 'react';
import { MapPin, Search } from 'lucide-react';
import { SCHEDULE_DATA, REGATTA_METADATA } from '@/data/regattaData';
import { ScheduleItem } from '@/types';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { getScheduleItemStatus } from '@/utils/regattaTime';

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.trim().split(':').map(Number);
  return (Number.isNaN(h) ? 0 : h) * 60 + (Number.isNaN(m) ? 0 : m);
}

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
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.venue.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchesPeriod && matchesSearch;
  });

  // Split into Day (before 18:30) and Night (18:30 onwards) so background darkens at 6:30 PM
  const dayItems = filteredItems.filter((it) => parseMinutes(it.time) < 18 * 60 + 30);
  const nightItems = filteredItems.filter((it) => parseMinutes(it.time) >= 18 * 60 + 30);

  const renderTimelineList = (items: ScheduleItem[], isNightBlock: boolean) => (
    <div className="divide-y divide-[#1E3843]">
      {items.map((item) => {
        const liveStatus = getScheduleItemStatus(
          REGATTA_METADATA.eventDateISO,
          item.time,
          item.endTime
        );
        return (
          <div
            key={item.id}
            className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
          >
            {/* Time & Dynamic Status */}
            <div className="md:col-span-3 flex items-center md:flex-col md:items-start gap-3 md:gap-1.5">
              <span className="font-mono text-2xl font-bold tabular-nums text-[#F2EBDD]">
                {item.time}
                {item.endTime ? ` – ${item.endTime}` : ''}
              </span>
              <span
                className={`inline-block rounded px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${
                  liveStatus === 'live'
                    ? 'bg-[#A8261F] text-[#F2EBDD]'
                    : liveStatus === 'completed'
                    ? 'bg-[#1E3843] text-[#C9C3B8]'
                    : isNightBlock
                    ? 'border border-[#FF8A2A]/50 text-[#FF8A2A]'
                    : 'border border-[#1E3843] bg-[#07090F]/40 text-[#F2EBDD]'
                }`}
              >
                {liveStatus === 'live'
                  ? 'Live Now'
                  : liveStatus === 'completed'
                  ? 'Completed'
                  : 'Upcoming'}
              </span>
            </div>

            {/* Event Info */}
            <div className="md:col-span-9 space-y-1.5">
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-wider">
                <span className="text-[#FF8A2A]">{item.category}</span>
                <span aria-hidden="true" className="text-[#9CA3AF]">&bull;</span>
                <span className="inline-flex items-center gap-1 text-[#C9C3B8]">
                  <MapPin size={12} className="text-[#FF8A2A]" />
                  {item.venue}
                </span>
              </div>
              <h3 className="font-cinzel text-xl sm:text-2xl font-semibold text-[#F2EBDD]">
                {item.title}
              </h3>
              <p className="text-sm text-[#C9C3B8] leading-relaxed">
                {item.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#07090F] text-[#F2EBDD] pt-28">
      {/* Header & Controls */}
      <div className="mx-auto max-w-6xl px-6 pb-10 lg:px-8">
        <header className="max-w-3xl pb-8 border-b border-[#1E3843]">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#FF8A2A]">
            {REGATTA_METADATA.eventDateLabel} &bull; Asia/Kolkata (IST)
          </p>
          <h1 className="mt-3 font-cinzel text-4xl sm:text-6xl font-semibold text-[#F2EBDD]">
            Day-to-Night Schedule
          </h1>
          <p className="mt-3 text-base text-[#C9C3B8] leading-relaxed">
            Daytime races along the 500m straight, transitioning into the 6:30 PM illuminated night programme on the Mula River.
          </p>
        </header>

        <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {(['All', 'Day', 'Night'] as const).map((period) => (
              <button
                key={period}
                type="button"
                onClick={() => setActivePeriod(period)}
                className={`rounded px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A2A] ${
                  activePeriod === period
                    ? 'bg-[#A8261F] text-[#F2EBDD]'
                    : 'border border-[#1E3843] bg-[#10252D]/60 text-[#C9C3B8] hover:text-[#F2EBDD]'
                }`}
              >
                {period === 'All'
                  ? 'Full Programme'
                  : period === 'Day'
                  ? 'Day Races'
                  : '6:30 PM Night Show'}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by event or venue..."
              aria-label="Filter schedule"
              className="w-full rounded border border-[#1E3843] bg-[#10252D]/50 pl-9 pr-4 py-2 text-sm text-[#F2EBDD] placeholder-[#9CA3AF] focus:border-[#FF8A2A] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Day Programme (River Twilight Band #10252D) */}
      {dayItems.length > 0 && (
        <section className="border-t border-[#1E3843] bg-[#10252D] py-12 sm:py-16">
          <div className="mx-auto max-w-6xl px-6 lg:px-8">
            <div className="pb-4 border-b border-[#1E3843] flex items-baseline justify-between">
              <h2 className="font-cinzel text-2xl sm:text-3xl font-semibold text-[#F2EBDD]">
                Day Programme
              </h2>
              <span className="font-mono text-xs uppercase tracking-wider text-[#C9C3B8]">
                09:00 – 18:15 IST
              </span>
            </div>
            {renderTimelineList(dayItems, false)}
          </div>
        </section>
      )}

      {/* Night Programme (Darkens to #07090F at 6:30 PM) */}
      {nightItems.length > 0 && (
        <section className="border-t border-[#FF8A2A]/40 bg-[#07090F] py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-6 lg:px-8">
            <div className="pb-4 border-b border-[#1E3843] flex items-baseline justify-between">
              <h2 className="font-cinzel text-2xl sm:text-3xl font-semibold text-[#F2EBDD]">
                Night Programme — Fire on Water
              </h2>
              <span className="font-mono text-xs uppercase tracking-wider text-[#FF8A2A]">
                From 18:30 IST
              </span>
            </div>
            {renderTimelineList(nightItems, true)}
          </div>
        </section>
      )}

      {filteredItems.length === 0 && (
        <div className="mx-auto max-w-6xl px-6 py-16 text-center text-sm text-[#C9C3B8]">
          No schedule entries match your filter.
        </div>
      )}
    </div>
  );
}

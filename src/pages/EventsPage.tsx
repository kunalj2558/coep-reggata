import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { SIGNATURE_EVENTS, REGATTA_METADATA } from '@/data/regattaData';
import ResponsiveImage from '@/components/ui/ResponsiveImage';
import { RegattaEvent, EventCategory } from '@/types';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export default function EventsPage() {
  const [events, setEvents] = useState<RegattaEvent[]>(SIGNATURE_EVENTS);

  useEffect(() => {
    async function loadDynamicEvents() {
      if (!isSupabaseConfigured) return;
      try {
        const { data } = await supabase.from('events').select('*');
        if (data && data.length > 0) {
          const mapped: RegattaEvent[] = data.map((d: any) => ({
            id: d.id,
            title: d.title,
            category: (d.category as EventCategory) || 'Olympic Racing',
            shortDesc: d.short_desc || d.shortDesc,
            fullDesc: d.full_desc || d.fullDesc || '',
            timing: d.timing,
            period: (d.period as 'Day' | 'Night') || 'Day',
            venue: d.venue || 'COEP Boat Club, Mula River',
            specs: d.specs || {
              length: '7.5 m',
              weight: '25 kg',
              crew: '4 Rowers',
              material: 'Carbon Composite / Teak',
              strokeRate: '28-32 spm',
            },
            image: d.title?.toLowerCase().includes('shell')
              ? '/gallery/6.jpg'
              : d.image || '/gallery/1.jpg',
            rules: d.rules || [],
            historyNote: d.history_note || d.historyNote || '',
          }));
          setEvents(mapped);
        }
      } catch (err) {
        console.error('Failed to load dynamic events from Supabase:', err);
      }
    }
    loadDynamicEvents();
  }, []);

  return (
    <div className="min-h-screen bg-[#07090F] text-[#F2EBDD] pt-28 pb-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Plain Editorial Header */}
        <header className="max-w-3xl pb-12 border-b border-[#1E3843]">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#FF8A2A]">
            {REGATTA_METADATA.eventDateLabel} &bull; {REGATTA_METADATA.venueShort}
          </p>
          <h1 className="mt-3 font-cinzel text-4xl sm:text-6xl font-semibold text-[#F2EBDD]">
            Events &amp; Craft
          </h1>
          <p className="mt-4 text-base text-[#C9C3B8] leading-relaxed">
            Six signature water events on the Mula River, paired with the racing shells, wooden punts, kayaks, and torch vessels built for each discipline.
          </p>
        </header>

        {/* One Large Section Per Event */}
        <div className="divide-y divide-[#1E3843]">
          {events.map((event, idx) => {
            const isReversed = idx % 2 === 1;
            return (
              <section
                key={event.id}
                id={event.id}
                className="py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start"
              >
                {/* Large Event Photograph */}
                <div
                  className={`lg:col-span-7 ${
                    isReversed ? 'lg:order-2' : ''
                  }`}
                >
                  <div className="aspect-[16/10] w-full overflow-hidden border border-[#1E3843] bg-[#10252D]">
                    <ResponsiveImage
                      src={event.image || '/gallery/1.jpg'}
                      alt={event.title}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      width={1200}
                      height={750}
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>

                {/* Editorial Info + Useful Boat Details */}
                <div
                  className={`lg:col-span-5 space-y-6 ${
                    isReversed ? 'lg:order-1' : ''
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.18em] text-[#FF8A2A]">
                      <span>0{idx + 1}</span>
                      <span aria-hidden="true">/</span>
                      <span>{event.category}</span>
                      <span aria-hidden="true">&bull;</span>
                      <span className="text-[#C9C3B8]">{event.period}</span>
                    </div>
                    <h2 className="mt-3 font-cinzel text-3xl sm:text-4xl font-semibold text-[#F2EBDD]">
                      {event.title}
                    </h2>
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-mono text-[#C9C3B8]">
                      <MapPin size={13} className="text-[#FF8A2A]" />
                      <span>{event.venue}</span>
                    </p>
                  </div>

                  <p className="text-sm sm:text-base text-[#C9C3B8] leading-relaxed">
                    {event.fullDesc || event.shortDesc}
                  </p>

                  {/* Useful Boat Details */}
                  <div className="border-t border-[#1E3843] pt-5">
                    <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#FF8A2A]">
                      Boat Specifications
                    </h3>
                    <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                      <div>
                        <dt className="text-xs text-[#9CA3AF]">Length</dt>
                        <dd className="font-mono text-[#F2EBDD]">{event.specs.length}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#9CA3AF]">Weight</dt>
                        <dd className="font-mono text-[#F2EBDD]">{event.specs.weight}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#9CA3AF]">Crew</dt>
                        <dd className="font-mono text-[#F2EBDD]">{event.specs.crew}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#9CA3AF]">Material</dt>
                        <dd className="font-mono text-[#F2EBDD]">{event.specs.material}</dd>
                      </div>
                      {event.specs.strokeRate && (
                        <div>
                          <dt className="text-xs text-[#9CA3AF]">Cadence</dt>
                          <dd className="font-mono text-[#F2EBDD]">{event.specs.strokeRate}</dd>
                        </div>
                      )}
                      {event.specs.oarLength && (
                        <div>
                          <dt className="text-xs text-[#9CA3AF]">Oars / Paddles</dt>
                          <dd className="font-mono text-[#F2EBDD]">{event.specs.oarLength}</dd>
                        </div>
                      )}
                    </dl>
                  </div>

                  {event.historyNote && (
                    <p className="border-l-2 border-[#FF8A2A] pl-4 text-xs sm:text-sm italic text-[#C9C3B8] leading-relaxed">
                      {event.historyNote}
                    </p>
                  )}

                  <div className="pt-2">
                    <Link
                      to="/schedule"
                      className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#FF8A2A] hover:underline underline-offset-4"
                    >
                      <span>See timing in schedule</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

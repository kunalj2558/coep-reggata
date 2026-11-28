import React, { useState } from 'react';
import { Plus, Trash2, Edit3, CheckCircle2, Clock } from 'lucide-react';
import Button from '@/components/ui/Button';
import { SIGNATURE_EVENTS } from '@/data/regattaData';
import { RegattaEvent } from '@/types';

export default function AdminEvents() {
  const [events, setEvents] = useState<RegattaEvent[]>(SIGNATURE_EVENTS);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  return (
    <div className="space-y-8 max-w-6xl">
      <div className="flex items-center justify-between border-b border-molten-gold/15 pb-6">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-molten-gold">
            Events Manager
          </span>
          <h1 className="font-cinzel text-3xl font-bold text-champagne">
            Regatta Programme Entries
          </h1>
        </div>
        <Button variant="primary" size="sm" className="flex items-center gap-1.5">
          <Plus size={14} />
          <span>Add New Event</span>
        </Button>
      </div>

      {/* Events Table / List */}
      <div className="space-y-4">
        {events.map((ev) => (
          <div
            key={ev.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border border-molten-gold/15 bg-river-abyss"
          >
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="rounded-full bg-molten-gold/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-champagne">
                  {ev.category}
                </span>
                <span className="text-xs font-mono text-steel-dim">{ev.timing} • {ev.period}</span>
              </div>
              <h3 className="font-cinzel text-lg font-bold text-white">{ev.title}</h3>
              <p className="text-xs text-steel line-clamp-1">{ev.shortDesc}</p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => alert(`Editing event: ${ev.title}`)}
                className="text-xs"
              >
                Edit
              </Button>
              <button
                onClick={() => handleDelete(ev.id)}
                className="p-2 rounded-lg bg-red-950/40 border border-red-500/30 text-red-400 hover:bg-red-900/60 transition-colors"
                title="Delete event"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

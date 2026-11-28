import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit3, CheckCircle2, Clock, X, Image as ImageIcon, Save, AlertCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { SIGNATURE_EVENTS } from '@/data/regattaData';
import { RegattaEvent, EventCategory, BoatSpec } from '@/types';

interface EventFormState {
  id: string;
  title: string;
  category: EventCategory;
  shortDesc: string;
  fullDesc: string;
  timing: string;
  period: 'Day' | 'Night';
  venue: string;
  image: string;
}

const DEFAULT_SPEC: BoatSpec = {
  length: '7.5 m',
  weight: '30 kg',
  crew: '4 Rowers',
  material: 'Teak & Carbon Hybrid',
  strokeRate: '28 - 32 strokes/min',
};

const EMPTY_FORM: EventFormState = {
  id: '',
  title: '',
  category: 'Olympic Racing',
  shortDesc: '',
  fullDesc: '',
  timing: '10:00 - 11:00',
  period: 'Day',
  venue: 'Mula River Course',
  image: '/gallery/1.jpg',
};

export default function AdminEvents() {
  const [events, setEvents] = useState<RegattaEvent[]>(SIGNATURE_EVENTS);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<EventFormState>(EMPTY_FORM);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function loadEvents() {
    setLoading(true);
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase.from('events').select('*').order('timing');
        if (data && data.length > 0) {
          // Map snake_case DB columns to RegattaEvent camelCase
          const mapped: RegattaEvent[] = data.map((d: any) => ({
            id: d.id,
            title: d.title,
            category: (d.category as EventCategory) || 'Olympic Racing',
            shortDesc: d.short_desc || d.shortDesc,
            fullDesc: d.full_desc || d.fullDesc || '',
            timing: d.timing,
            period: (d.period as 'Day' | 'Night') || 'Day',
            venue: d.venue || 'Mula River Arena',
            specs: d.specs || DEFAULT_SPEC,
            image: d.image || '/gallery/1.jpg',
            historyNote: d.history_note || d.historyNote || 'Historic event of the COEP Boat Club Regatta since 1928.',
          }));
          setEvents(mapped);
        }
      }
    } catch (err) {
      console.error('Failed to load events:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  const openCreateModal = () => {
    setFormData({
      ...EMPTY_FORM,
      id: `event-${Date.now()}`,
    });
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const openEditModal = (ev: RegattaEvent) => {
    setFormData({
      id: ev.id,
      title: ev.title,
      category: ev.category,
      shortDesc: ev.shortDesc,
      fullDesc: ev.fullDesc,
      timing: ev.timing,
      period: ev.period as 'Day' | 'Night',
      venue: ev.venue,
      image: ev.image,
    });
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.id) return;

    try {
      if (isSupabaseConfigured) {
        const payload = {
          id: formData.id,
          title: formData.title,
          category: formData.category,
          short_desc: formData.shortDesc,
          full_desc: formData.fullDesc,
          timing: formData.timing,
          period: formData.period,
          venue: formData.venue,
          image: formData.image,
        };

        if (isEditing) {
          await supabase.from('events').update(payload).eq('id', formData.id);
        } else {
          await supabase.from('events').insert([payload]);
        }
      }

      // Optimistic update local state
      setEvents((prev) => {
        const updatedItem: RegattaEvent = {
          id: formData.id,
          title: formData.title,
          category: formData.category,
          shortDesc: formData.shortDesc,
          fullDesc: formData.fullDesc,
          timing: formData.timing,
          period: formData.period,
          venue: formData.venue,
          specs: DEFAULT_SPEC,
          image: formData.image,
          historyNote: 'Historic event of the COEP Boat Club Regatta since 1928.',
        };

        if (isEditing) {
          return prev.map((e) => (e.id === formData.id ? updatedItem : e));
        } else {
          return [...prev, updatedItem];
        }
      });

      setFeedback(isEditing ? 'Event updated successfully in Supabase!' : 'New event published to Supabase!');
      setTimeout(() => setFeedback(null), 3000);
      setIsModalOpen(false);
    } catch (err) {
      console.error('Error saving event:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this regatta event from the live schedule?')) return;

    try {
      if (isSupabaseConfigured) {
        await supabase.from('events').delete().eq('id', id);
      }
      setEvents((prev) => prev.filter((e) => e.id !== id));
      setFeedback('Event removed from Supabase.');
      setTimeout(() => setFeedback(null), 3000);
    } catch (err) {
      console.error('Error deleting event:', err);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-molten-gold/15 pb-6">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-molten-gold">
            Events Manager
          </span>
          <h1 className="font-cinzel text-3xl font-bold text-champagne">
            Regatta Programme Entries
          </h1>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={openCreateModal}
          className="flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus size={14} />
          <span>Add New Event</span>
        </Button>
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Events Table / List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {events.map((ev) => (
          <div
            key={ev.id}
            className="flex flex-col justify-between p-5 rounded-2xl border border-molten-gold/15 bg-river-abyss hover:border-molten-gold/40 transition-all shadow-md group"
          >
            <div>
              <div className="flex items-center gap-3 mb-3">
                <img
                  src={ev.image}
                  alt={ev.title}
                  className="w-14 h-14 rounded-xl object-cover border border-molten-gold/20 shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="rounded-full bg-molten-gold/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-champagne border border-molten-gold/30">
                      {ev.category}
                    </span>
                    <span className="text-[11px] font-mono text-steel-dim">{ev.timing}</span>
                  </div>
                  <h3 className="font-cinzel text-base font-bold text-white truncate">{ev.title}</h3>
                </div>
              </div>
              <p className="text-xs text-steel line-clamp-2 leading-relaxed">{ev.shortDesc}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-river-mist/30 flex items-center justify-between">
              <span className="text-[10px] font-mono text-steel-dim uppercase">{ev.period} Regatta • {ev.venue}</span>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => openEditModal(ev)}
                  className="text-[11px] px-3 py-1"
                >
                  Edit
                </Button>
                <button
                  onClick={() => handleDelete(ev.id)}
                  className="p-1.5 rounded-lg bg-red-950/40 border border-red-500/30 text-red-400 hover:bg-red-900/60 transition-colors"
                  title="Delete event"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian/85 backdrop-blur-md">
          <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-molten-gold/40 bg-river-abyss p-7 shadow-2xl">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 flex h-8 w-8 items-center justify-center rounded-full bg-river-surface text-steel hover:text-white"
            >
              <X size={16} />
            </button>

            <h2 className="font-cinzel text-2xl font-bold text-champagne mb-5">
              {isEditing ? 'Edit Regatta Event' : 'Add New Event Entry'}
            </h2>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Event Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Quadruple Sculls Trophy"
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-white focus:border-molten-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as EventCategory })}
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-white focus:border-molten-gold focus:outline-none"
                  >
                    <option value="Signature Climax">Signature Climax</option>
                    <option value="Artistry">Artistry</option>
                    <option value="Olympic Racing">Olympic Racing</option>
                    <option value="Tradition">Tradition</option>
                    <option value="Competitive">Competitive</option>
                    <option value="Display">Display</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Timing Window
                  </label>
                  <input
                    type="text"
                    value={formData.timing}
                    onChange={(e) => setFormData({ ...formData, timing: e.target.value })}
                    placeholder="e.g. 16:00 - 17:30"
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-white focus:border-molten-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Period
                  </label>
                  <select
                    value={formData.period}
                    onChange={(e) => setFormData({ ...formData, period: e.target.value as 'Day' | 'Night' })}
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-white focus:border-molten-gold focus:outline-none"
                  >
                    <option value="Day">Day Programme</option>
                    <option value="Night">Night Climax</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Venue Location
                  </label>
                  <input
                    type="text"
                    value={formData.venue}
                    onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                    placeholder="e.g. 500m Sprint Course"
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-white focus:border-molten-gold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Photo Path / Gallery Image
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    placeholder="/gallery/1.jpg"
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-white font-mono focus:border-molten-gold focus:outline-none"
                  />
                  <select
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className="rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-white text-[11px]"
                  >
                    <option value="">Quick Pick</option>
                    <option value="/gallery/1.jpg">1. Mashaal</option>
                    <option value="/gallery/2.jpg">2. Kayak</option>
                    <option value="/gallery/3.jpg">3. Sculls</option>
                    <option value="/gallery/4.jpg">4. Punts</option>
                    <option value="/gallery/5.jpg">5. Arrow</option>
                    <option value="/gallery/6.jpg">6. Telematches</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Short Summary *
                </label>
                <textarea
                  required
                  rows={2}
                  value={formData.shortDesc}
                  onChange={(e) => setFormData({ ...formData, shortDesc: e.target.value })}
                  placeholder="Concise 1-2 sentence description..."
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2 text-white focus:border-molten-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Full Detailed Overview
                </label>
                <textarea
                  rows={3}
                  value={formData.fullDesc}
                  onChange={(e) => setFormData({ ...formData, fullDesc: e.target.value })}
                  placeholder="Full background, lore, and performance details..."
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2 text-white focus:border-molten-gold focus:outline-none"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-river-mist/30">
                <Button
                  variant="secondary"
                  size="sm"
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  className="flex items-center gap-1.5"
                >
                  <Save size={13} />
                  <span>{isEditing ? 'Save Changes' : 'Create Event'}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
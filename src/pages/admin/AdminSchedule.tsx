import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit3, Copy, CheckCircle2, Clock, Calendar as CalendarIcon, MapPin, Eye, EyeOff, Save, X, ArrowUpDown } from 'lucide-react';
import Button from '@/components/ui/Button';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { SCHEDULE_DATA } from '@/data/regattaData';
import { ScheduleItem } from '@/types';
import { useAdminAuth } from '@/context/AdminAuthContext';

interface ScheduleEntryForm {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  startTime: string;
  endTime: string;
  venue: string;
  locationDetails: string;
  category: string;
  period: 'Day' | 'Night';
  status: 'upcoming' | 'live' | 'completed';
  publicationStatus: 'published' | 'draft';
  incharge: string;
  notes: string;
  displayOrder: number;
}

const EMPTY_SCHEDULE: ScheduleEntryForm = {
  id: '',
  title: '',
  description: '',
  date: '2027-02-15',
  time: '10:00 AM',
  startTime: '10:00 AM',
  endTime: '11:00 AM',
  venue: '500m Regatta Course',
  locationDetails: 'Main Water Grid, Mula Basin',
  category: 'Olympic Racing',
  period: 'Day',
  status: 'upcoming',
  publicationStatus: 'published',
  incharge: 'Shrawan Kolekar (Events Head)',
  notes: '',
  displayOrder: 1,
};

export default function AdminSchedule() {
  const [entries, setEntries] = useState<ScheduleEntryForm[]>(() =>
    SCHEDULE_DATA.map((s, idx) => ({
      id: s.id,
      title: s.title,
      description: s.description,
      date: '2027-02-15',
      time: s.time,
      startTime: s.time,
      endTime: s.endTime || '',
      venue: s.venue,
      locationDetails: 'COEP Boat Club Waters',
      category: s.category,
      period: s.period,
      status: s.status,
      publicationStatus: 'published',
      incharge: 'Events Secretarial Squad',
      notes: '',
      displayOrder: idx + 1,
    }))
  );

  const [loading, setLoading] = useState(true);
  const [filterPeriod, setFilterPeriod] = useState<'ALL' | 'Day' | 'Night'>('ALL');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'published' | 'draft'>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<ScheduleEntryForm>(EMPTY_SCHEDULE);
  const [feedback, setFeedback] = useState<string | null>(null);

  const { logAuditAction } = useAdminAuth();

  async function loadSchedule() {
    setLoading(true);
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('schedule')
          .select('*')
          .order('display_order', { ascending: true });

        if (data && data.length > 0) {
          const mapped: ScheduleEntryForm[] = data.map((d: any) => ({
            id: d.id,
            title: d.title,
            description: d.description || '',
            date: d.date || '2027-02-15',
            time: d.time,
            startTime: d.start_time || d.time,
            endTime: d.end_time || '',
            venue: d.venue,
            locationDetails: d.location_details || '',
            category: d.category,
            period: d.period as 'Day' | 'Night',
            status: d.status as any,
            publicationStatus: d.publication_status as any,
            incharge: d.incharge || '',
            notes: d.notes || '',
            displayOrder: d.display_order ?? 0,
          }));
          setEntries(mapped);
        }
      }
    } catch (err) {
      console.error('Failed to load schedule from Supabase:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSchedule();
  }, []);

  const openCreateModal = () => {
    setFormData({
      ...EMPTY_SCHEDULE,
      id: `sch-${Date.now()}`,
      displayOrder: entries.length + 1,
    });
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const openEditModal = (item: ScheduleEntryForm) => {
    setFormData({ ...item });
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDuplicate = async (item: ScheduleEntryForm) => {
    const duplicated: ScheduleEntryForm = {
      ...item,
      id: `sch-${Date.now()}`,
      title: `${item.title} (Copy)`,
      displayOrder: entries.length + 1,
    };

    setEntries((prev) => [...prev, duplicated]);

    if (isSupabaseConfigured) {
      await supabase.from('schedule').insert([{
        id: duplicated.id,
        title: duplicated.title,
        description: duplicated.description,
        date: duplicated.date,
        time: duplicated.time,
        start_time: duplicated.startTime,
        end_time: duplicated.endTime,
        venue: duplicated.venue,
        location_details: duplicated.locationDetails,
        category: duplicated.category,
        period: duplicated.period,
        status: duplicated.status,
        publication_status: duplicated.publicationStatus,
        incharge: duplicated.incharge,
        notes: duplicated.notes,
        display_order: duplicated.displayOrder,
      }]);
      await logAuditAction('DUPLICATE', 'SCHEDULE', duplicated.id, { original: item.id });
    }

    setFeedback(`Duplicated entry "${item.title}"`);
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleTogglePublish = async (item: ScheduleEntryForm) => {
    const newStatus = item.publicationStatus === 'published' ? 'draft' : 'published';
    setEntries((prev) =>
      prev.map((e) => (e.id === item.id ? { ...e, publicationStatus: newStatus } : e))
    );

    if (isSupabaseConfigured) {
      await supabase.from('schedule').update({ publication_status: newStatus }).eq('id', item.id);
      await logAuditAction('TOGGLE_PUBLISH', 'SCHEDULE', item.id, { status: newStatus });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.time) return;

    if (isSupabaseConfigured) {
      const payload = {
        id: formData.id,
        title: formData.title,
        description: formData.description,
        date: formData.date,
        time: formData.time,
        start_time: formData.startTime,
        end_time: formData.endTime,
        venue: formData.venue,
        location_details: formData.locationDetails,
        category: formData.category,
        period: formData.period,
        status: formData.status,
        publication_status: formData.publicationStatus,
        incharge: formData.incharge,
        notes: formData.notes,
        display_order: formData.displayOrder,
        updated_at: new Date().toISOString(),
      };

      if (isEditing) {
        await supabase.from('schedule').update(payload).eq('id', formData.id);
        await logAuditAction('UPDATE', 'SCHEDULE', formData.id, { title: formData.title });
      } else {
        await supabase.from('schedule').insert([payload]);
        await logAuditAction('CREATE', 'SCHEDULE', formData.id, { title: formData.title });
      }
    }

    setEntries((prev) => {
      if (isEditing) {
        return prev.map((e) => (e.id === formData.id ? { ...formData } : e));
      } else {
        return [...prev, { ...formData }];
      }
    });

    setFeedback(isEditing ? 'Schedule entry updated.' : 'New schedule entry added.');
    setTimeout(() => setFeedback(null), 3000);
    setIsModalOpen(false);
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to permanently remove "${title}" from the regatta schedule?`)) return;

    setEntries((prev) => prev.filter((e) => e.id !== id));

    if (isSupabaseConfigured) {
      await supabase.from('schedule').delete().eq('id', id);
      await logAuditAction('DELETE', 'SCHEDULE', id, { title });
    }

    setFeedback(`Removed "${title}".`);
    setTimeout(() => setFeedback(null), 3000);
  };

  const filtered = entries.filter((e) => {
    const periodMatch = filterPeriod === 'ALL' || e.period === filterPeriod;
    const statusMatch = filterStatus === 'ALL' || e.publicationStatus === filterStatus;
    return periodMatch && statusMatch;
  });

  return (
    <div className="space-y-8 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-molten-gold/15 pb-6">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-molten-gold">
            Timeline CMS
          </span>
          <h1 className="font-cinzel text-3xl font-bold text-champagne">
            Schedule Management
          </h1>
        </div>
        <Button variant="primary" size="sm" onClick={openCreateModal} className="flex items-center gap-1.5 self-start sm:self-auto">
          <Plus size={14} />
          <span>Add Schedule Entry</span>
        </Button>
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-steel-dim font-mono text-[11px] uppercase">Period:</span>
          {(['ALL', 'Day', 'Night'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setFilterPeriod(p)}
              className={`px-3 py-1.5 rounded-lg font-mono text-[11px] transition-colors ${
                filterPeriod === p ? 'bg-molten-gold text-obsidian font-bold' : 'bg-river-surface/60 text-steel hover:text-white'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-steel-dim font-mono text-[11px] uppercase">Visibility:</span>
          {(['ALL', 'published', 'draft'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg font-mono text-[11px] uppercase transition-colors ${
                filterStatus === s ? 'bg-molten-gold text-obsidian font-bold' : 'bg-river-surface/60 text-steel hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Schedule Table */}
      <div className="rounded-2xl border border-molten-gold/15 bg-river-abyss overflow-hidden shadow-xl">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-molten-gold/20 bg-river-surface/60 font-mono text-[10px] uppercase text-steel-dim">
            <tr>
              <th className="p-4 w-12 text-center">#</th>
              <th className="p-4">Time & Date</th>
              <th className="p-4">Event Activity</th>
              <th className="p-4">Venue & Enclosure</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-river-mist/30 text-steel">
            {filtered.map((item) => (
              <tr key={item.id} className="hover:bg-river-surface/30 transition-colors">
                <td className="p-4 font-mono text-center text-steel-dim">{item.displayOrder}</td>
                <td className="p-4 font-mono whitespace-nowrap">
                  <p className="font-bold text-champagne">{item.time}</p>
                  <p className="text-[10px] text-steel-dim">{item.date} &bull; {item.period}</p>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="rounded-full bg-molten-gold/15 px-2 py-0.5 text-[9px] font-mono text-champagne border border-molten-gold/30">
                      {item.category}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase ${
                      item.status === 'completed' ? 'text-steel-dim' : item.status === 'live' ? 'text-amber-300 font-bold' : 'text-emerald-400'
                    }`}>
                      ● {item.status}
                    </span>
                  </div>
                  <h4 className="font-cinzel text-sm font-bold text-white">{item.title}</h4>
                  <p className="text-[11px] text-steel line-clamp-1">{item.description}</p>
                </td>
                <td className="p-4">
                  <p className="font-medium text-slate-200">{item.venue}</p>
                  <p className="text-[10px] text-steel-dim">{item.incharge}</p>
                </td>
                <td className="p-4">
                  <button
                    onClick={() => handleTogglePublish(item)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono uppercase font-bold transition-colors ${
                      item.publicationStatus === 'published'
                        ? 'bg-emerald-950/50 text-emerald-300 border border-emerald-500/30'
                        : 'bg-amber-950/50 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    {item.publicationStatus === 'published' ? <Eye size={12} /> : <EyeOff size={12} />}
                    <span>{item.publicationStatus}</span>
                  </button>
                </td>
                <td className="p-4 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <Button variant="secondary" size="sm" onClick={() => openEditModal(item)} className="text-[10px] px-2.5 py-1">
                      Edit
                    </Button>
                    <button
                      onClick={() => handleDuplicate(item)}
                      title="Duplicate entry"
                      className="p-1.5 rounded-lg bg-river-surface text-steel hover:text-champagne transition-colors"
                    >
                      <Copy size={13} />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id, item.title)}
                      title="Delete entry"
                      className="p-1.5 rounded-lg bg-red-950/40 border border-red-500/30 text-red-400 hover:bg-red-900/60 transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit / Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian/85 backdrop-blur-md">
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-molten-gold/40 bg-river-abyss p-7 shadow-2xl">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 flex h-8 w-8 items-center justify-center rounded-full bg-river-surface text-steel hover:text-white"
            >
              <X size={16} />
            </button>

            <h2 className="font-cinzel text-2xl font-bold text-champagne mb-5">
              {isEditing ? 'Edit Schedule Activity' : 'Add New Schedule Entry'}
            </h2>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Activity Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Coxed Fours Championship Sprint Final"
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-white focus:border-molten-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Event Date
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-white focus:border-molten-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Display Time *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    placeholder="10:00 AM"
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-white focus:border-molten-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Programme Period
                  </label>
                  <select
                    value={formData.period}
                    onChange={(e) => setFormData({ ...formData, period: e.target.value as 'Day' | 'Night' })}
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-white focus:border-molten-gold focus:outline-none"
                  >
                    <option value="Day">Day Programme</option>
                    <option value="Night">Night Climax</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Venue / River Location
                  </label>
                  <input
                    type="text"
                    value={formData.venue}
                    onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                    placeholder="e.g. 500m Sprint Course"
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2 text-white focus:border-molten-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Category Tag
                  </label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="e.g. Olympic Racing"
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2 text-white focus:border-molten-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Execution Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-white focus:border-molten-gold focus:outline-none"
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="live">Live in Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Publication Status
                  </label>
                  <select
                    value={formData.publicationStatus}
                    onChange={(e) => setFormData({ ...formData, publicationStatus: e.target.value as any })}
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-white focus:border-molten-gold focus:outline-none"
                  >
                    <option value="published">Published (Public)</option>
                    <option value="draft">Draft (Hidden)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Display Order (#)
                  </label>
                  <input
                    type="number"
                    value={formData.displayOrder}
                    onChange={(e) => setFormData({ ...formData, displayOrder: Number(e.target.value) })}
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-white focus:border-molten-gold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Responsible Incharge / Official
                </label>
                <input
                  type="text"
                  value={formData.incharge}
                  onChange={(e) => setFormData({ ...formData, incharge: e.target.value })}
                  placeholder="e.g. Chief Referee & Marshaling Team"
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2 text-white focus:border-molten-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detailed schedule notes for spectators and participants..."
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2 text-white focus:border-molten-gold focus:outline-none"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-river-mist/30">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" className="flex items-center gap-1.5">
                  <Save size={13} />
                  <span>{isEditing ? 'Save Changes' : 'Publish Entry'}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

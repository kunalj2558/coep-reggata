import React, { useState, useEffect } from 'react';
import { Save, CheckCircle2, RefreshCw, Sliders, Calendar, Flag, Users } from 'lucide-react';
import Button from '@/components/ui/Button';
import { REGATTA_METADATA } from '@/data/regattaData';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export default function AdminSettings() {
  const [targetDate, setTargetDate] = useState(REGATTA_METADATA.targetDate);
  const [themeText, setThemeText] = useState(REGATTA_METADATA.theme);
  const [tagline, setTagline] = useState(REGATTA_METADATA.tagline);
  const [attendance, setAttendance] = useState(REGATTA_METADATA.attendance);
  const [motto, setMotto] = useState(REGATTA_METADATA.motto);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadSettings() {
      if (!isSupabaseConfigured) return;
      try {
        const { data } = await supabase.from('settings').select('*').eq('key', 'general_metadata').single();
        if (data && data.value) {
          const val = data.value;
          if (val.targetDate) setTargetDate(val.targetDate);
          if (val.theme) setThemeText(val.theme);
          if (val.tagline) setTagline(val.tagline);
          if (val.attendance) setAttendance(val.attendance);
          if (val.motto) setMotto(val.motto);
        }
      } catch (err) {
        console.error('Failed to load settings:', err);
      }
    }
    loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const newMetadata = {
      targetDate,
      theme: themeText,
      tagline,
      attendance,
      motto,
    };

    try {
      if (isSupabaseConfigured) {
        await supabase.from('settings').upsert({
          key: 'general_metadata',
          value: newMetadata,
          updated_at: new Date().toISOString(),
        });
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error('Error saving settings to Supabase:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div className="border-b border-molten-gold/15 pb-6">
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-molten-gold">
          Festival Configuration
        </span>
        <h1 className="font-cinzel text-3xl font-bold text-champagne">
          Global Settings
        </h1>
      </div>

      {saved && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>Configuration saved to Supabase successfully.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6 rounded-3xl border border-molten-gold/20 bg-river-abyss p-8 shadow-xl text-xs">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-steel-dim mb-1 flex items-center gap-1.5">
            <Calendar size={13} className="text-molten-gold" />
            <span>Target Regatta Date & Time (Asia/Kolkata ISO)</span>
          </label>
          <input
            type="text"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-4 py-2.5 text-xs text-white font-mono focus:border-molten-gold focus:outline-none"
          />
          <p className="text-[10px] text-steel-dim mt-1">Controls the countdown clock on the hero banner.</p>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-steel-dim mb-1 flex items-center gap-1.5">
            <Flag size={13} className="text-molten-gold" />
            <span>Official Edition Theme</span>
          </label>
          <input
            type="text"
            value={themeText}
            onChange={(e) => setThemeText(e.target.value)}
            className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-4 py-2.5 text-xs text-white font-cinzel text-base focus:border-molten-gold focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-steel-dim mb-1">
            Official Tagline
          </label>
          <input
            type="text"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-4 py-2.5 text-xs text-white focus:border-molten-gold focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-steel-dim mb-1 flex items-center gap-1.5">
            <Users size={13} className="text-water-cyan" />
            <span>Expected Attendance Capacity</span>
          </label>
          <input
            type="text"
            value={attendance}
            onChange={(e) => setAttendance(e.target.value)}
            className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-4 py-2.5 text-xs text-white focus:border-molten-gold focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-steel-dim mb-1">
            Regatta Motto
          </label>
          <textarea
            rows={2}
            value={motto}
            onChange={(e) => setMotto(e.target.value)}
            className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-4 py-2.5 text-xs text-white focus:border-molten-gold focus:outline-none"
          />
        </div>

        <div className="pt-4 border-t border-river-mist/30 flex justify-end">
          <Button
            variant="primary"
            size="md"
            type="submit"
            disabled={loading}
            className="flex items-center gap-2"
          >
            <Save size={14} />
            <span>{loading ? 'Saving...' : 'Save Configuration'}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
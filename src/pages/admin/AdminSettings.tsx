import React, { useState, useEffect } from 'react';
import { Save, CheckCircle2, RefreshCw, Sliders, Calendar, Flag, Users, Eye, EyeOff, LayoutGrid } from 'lucide-react';
import Button from '@/components/ui/Button';
import { REGATTA_METADATA } from '@/data/regattaData';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { PUBLIC_TABS, TabVisibilityMap, useSiteConfig } from '@/context/SiteConfigContext';

export default function AdminSettings() {
  const [targetDate, setTargetDate] = useState(REGATTA_METADATA.targetDate);
  const [themeText, setThemeText] = useState(REGATTA_METADATA.theme);
  const [tagline, setTagline] = useState(REGATTA_METADATA.tagline);
  const [attendance, setAttendance] = useState((REGATTA_METADATA as { attendance?: string }).attendance ?? '');
  const [motto, setMotto] = useState(REGATTA_METADATA.motto);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  // Navigation Tab Visibility State
  const { visibleTabs, saveTabVisibility } = useSiteConfig();
  const [tabDraft, setTabDraft] = useState<TabVisibilityMap>(visibleTabs);
  const [savingTabs, setSavingTabs] = useState(false);
  const [tabsSaved, setTabsSaved] = useState(false);

  useEffect(() => {
    setTabDraft(visibleTabs);
  }, [visibleTabs]);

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

  const handleToggleTab = (path: string) => {
    setTabDraft((prev) => ({
      ...prev,
      [path]: prev[path] === false ? true : false,
    }));
  };

  const handleSetAllTabs = (active: boolean) => {
    const next: TabVisibilityMap = {};
    PUBLIC_TABS.forEach((t) => {
      next[t.path] = active;
    });
    setTabDraft(next);
  };

  const handleSaveTabVisibility = async () => {
    setSavingTabs(true);
    try {
      await saveTabVisibility(tabDraft);
      setTabsSaved(true);
      setTimeout(() => setTabsSaved(false), 3000);
    } catch (err) {
      console.error('Error saving tab visibility:', err);
    } finally {
      setSavingTabs(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="border-b border-molten-gold/15 pb-6">
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-molten-gold">
          Festival Configuration
        </span>
        <h1 className="font-cinzel text-3xl font-bold text-champagne">
          Global Settings &amp; Public Tab Control
        </h1>
      </div>

      {/* PUBLIC NAVIGATION TAB VISIBILITY CONTROL */}
      <div className="space-y-5 rounded-3xl border border-molten-gold/30 bg-river-abyss p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-river-mist/30 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <LayoutGrid size={16} className="text-molten-gold" />
              <h2 className="font-cinzel text-xl font-bold text-champagne">
                Public Navigation Tabs Visibility
              </h2>
            </div>
            <p className="text-xs text-steel mt-1">
              Control which pages and navbar tabs are visible to the public. The main Home dashboard (<span className="font-mono text-molten-gold">/</span>) always stays active.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleSetAllTabs(false)}
              className="rounded-xl border border-amber-500/40 bg-amber-950/30 px-3 py-1.5 text-[11px] font-semibold text-amber-200 hover:bg-amber-900/40 transition-colors"
            >
              Main Home Only (Hide All)
            </button>
            <button
              type="button"
              onClick={() => handleSetAllTabs(true)}
              className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 px-3 py-1.5 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-900/40 transition-colors"
            >
              Activate All Tabs
            </button>
          </div>
        </div>

        {tabsSaved && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 text-xs text-emerald-300 flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-400" />
            <span>Public navigation tab visibility updated &amp; synced live!</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* Always-on Main Home card */}
          <div className="flex items-center justify-between rounded-2xl border border-emerald-500/30 bg-emerald-950/15 p-3.5">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-champagne">Main Home</span>
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-mono text-emerald-300 uppercase">Always On</span>
              </div>
              <p className="text-[10px] text-steel-dim mt-0.5">Landing dashboard (/)</p>
            </div>
            <Eye size={15} className="text-emerald-400 shrink-0" />
          </div>

          {PUBLIC_TABS.map((tab) => {
            const isActive = tabDraft[tab.path] !== false;
            return (
              <button
                key={tab.path}
                type="button"
                onClick={() => handleToggleTab(tab.path)}
                className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition-all ${
                  isActive
                    ? 'border-molten-gold/40 bg-river-surface/60 hover:border-molten-gold'
                    : 'border-white/10 bg-obsidian/60 opacity-65 hover:opacity-90'
                }`}
              >
                <div className="pr-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-champagne">{tab.label}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[9px] font-mono uppercase ${
                        isActive
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-red-500/20 text-red-300'
                      }`}
                    >
                      {isActive ? 'Active' : 'Hidden'}
                    </span>
                  </div>
                  <p className="text-[10px] text-steel-dim mt-0.5 line-clamp-1">{tab.description}</p>
                </div>
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                    isActive
                      ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-400'
                      : 'border-red-500/30 bg-red-950/30 text-red-400'
                  }`}
                >
                  {isActive ? <Eye size={14} /> : <EyeOff size={14} />}
                </div>
              </button>
            );
          })}
        </div>

        <div className="pt-3 border-t border-river-mist/30 flex items-center justify-between">
          <span className="text-[11px] font-mono text-steel-dim">
            Active Tabs: {PUBLIC_TABS.filter((t) => tabDraft[t.path] !== false).length} / {PUBLIC_TABS.length}
          </span>
          <Button
            variant="primary"
            size="sm"
            type="button"
            disabled={savingTabs}
            onClick={handleSaveTabVisibility}
            className="flex items-center gap-2"
          >
            {savingTabs ? <RefreshCw size={13} className="animate-spin" /> : <Save size={13} />}
            <span>{savingTabs ? 'Updating...' : 'Save Tab Visibility'}</span>
          </Button>
        </div>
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
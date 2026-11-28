import React, { useState } from 'react';
import { Save, CheckCircle2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import { REGATTA_METADATA } from '@/data/regattaData';

export default function AdminSettings() {
  const [targetDate, setTargetDate] = useState(REGATTA_METADATA.targetDate);
  const [themeText, setThemeText] = useState(REGATTA_METADATA.theme);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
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
          <span>Configuration saved successfully.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6 rounded-3xl border border-molten-gold/20 bg-river-abyss p-8 shadow-xl">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-steel-dim mb-1">
            Target Regatta Date & Time (Asia/Kolkata)
          </label>
          <input
            type="text"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-4 py-2.5 text-xs text-white font-mono focus:border-molten-gold focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-steel-dim mb-1">
            Official Theme
          </label>
          <input
            type="text"
            value={themeText}
            onChange={(e) => setThemeText(e.target.value)}
            className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-4 py-2.5 text-xs text-white focus:border-molten-gold focus:outline-none"
          />
        </div>

        <Button variant="primary" size="md" type="submit" className="flex items-center gap-2">
          <Save size={15} />
          <span>Save Configuration</span>
        </Button>
      </form>
    </div>
  );
}

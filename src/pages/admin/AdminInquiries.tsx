import React, { useState, useEffect } from 'react';
import { Mail, CheckCircle2, Clock, Trash2, Check, RefreshCw, AlertCircle, Building2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

interface InquiryItem {
  id: number;
  name: string;
  company: string;
  email: string;
  phone?: string;
  tier: string;
  message: string;
  status: 'pending' | 'reviewed' | 'resolved';
  created_at: string;
}

const SEED_INQUIRIES: InquiryItem[] = [
  { id: 1, name: 'Vikramaditya Shinde', company: 'Tata Motors Corp.', email: 'v.patil@tatamotors.com', tier: 'Chief Partner', message: 'Interested in primary grandstand branding and crew support kit.', status: 'pending', created_at: new Date().toISOString() },
  { id: 2, name: 'Pooja Agarwal', company: 'Bajaj Finserv Ltd.', email: 'sponsorship@bajaj.com', tier: 'Associate Partner', message: 'Requesting partnership deck details and digital social media reach statistics.', status: 'reviewed', created_at: new Date().toISOString() },
];

export default function AdminInquiries() {
  const [inquiries, setInquiries] = useState<InquiryItem[]>(SEED_INQUIRIES);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'reviewed' | 'resolved'>('all');

  async function loadInquiries() {
    setLoading(true);
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('inquiries')
          .select('*')
          .order('created_at', { ascending: false });

        if (data && data.length > 0) {
          setInquiries(data as InquiryItem[]);
        }
      }
    } catch (err) {
      console.error('Failed to load inquiries:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInquiries();
  }, []);

  const handleUpdateStatus = async (id: number, status: 'pending' | 'reviewed' | 'resolved') => {
    setInquiries((prev) =>
      prev.map((inq) => (inq.id === id ? { ...inq, status } : inq))
    );

    try {
      if (isSupabaseConfigured) {
        await supabase.from('inquiries').update({ status }).eq('id', id);
      }
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this inquiry record?')) return;

    setInquiries((prev) => prev.filter((inq) => inq.id !== id));

    try {
      if (isSupabaseConfigured) {
        await supabase.from('inquiries').delete().eq('id', id);
      }
    } catch (err) {
      console.error('Error deleting inquiry:', err);
    }
  };

  const filtered = inquiries.filter((inq) => {
    if (filter === 'all') return true;
    return inq.status === filter;
  });

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-molten-gold/15 pb-6">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-molten-gold">
            Sponsorship & Dispatches
          </span>
          <h1 className="font-cinzel text-3xl font-bold text-champagne">
            Inquiries Console
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {['all', 'pending', 'reviewed', 'resolved'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-colors ${
                filter === f
                  ? 'bg-molten-gold text-obsidian font-bold'
                  : 'bg-river-surface/60 text-steel hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
          <button
            onClick={loadInquiries}
            className="p-2 rounded-lg bg-river-surface text-steel hover:text-champagne ml-1"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {filtered.length > 0 ? (
          filtered.map((inq) => (
            <div
              key={inq.id}
              className={`rounded-2xl border p-6 space-y-3 transition-all ${
                inq.status === 'pending'
                  ? 'border-molten-gold/30 bg-river-abyss shadow-md'
                  : 'border-river-mist/30 bg-river-abyss/60 opacity-90'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-river-mist/30 pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-molten-gold/15 text-molten-gold shrink-0">
                    <Building2 size={16} />
                  </div>
                  <div>
                    <h3 className="font-cinzel text-base font-bold text-white">
                      {inq.company || inq.name}
                    </h3>
                    <p className="text-xs text-steel-dim font-mono">
                      {inq.name} • {inq.email} {inq.phone && `• ${inq.phone}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-molten-gold/15 px-3 py-1 text-[10px] font-mono text-champagne border border-molten-gold/30">
                    {inq.tier}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[9px] font-mono uppercase font-bold ${
                      inq.status === 'pending'
                        ? 'bg-amber-950/60 text-amber-300 border border-amber-500/30'
                        : inq.status === 'reviewed'
                        ? 'bg-blue-950/60 text-blue-300 border border-blue-500/30'
                        : 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30'
                    }`}
                  >
                    {inq.status}
                  </span>
                </div>
              </div>

              <p className="text-xs text-steel leading-relaxed bg-river-surface/30 p-3.5 rounded-xl border border-river-mist/20">
                &ldquo;{inq.message}&rdquo;
              </p>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <span className="text-[10px] font-mono text-steel-dim">
                  Received: {inq.created_at ? new Date(inq.created_at).toLocaleString() : 'Recent'}
                </span>

                <div className="flex items-center gap-2">
                  {inq.status !== 'resolved' && (
                    <button
                      onClick={() => handleUpdateStatus(inq.id, 'resolved')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-900/60 transition-colors flex items-center gap-1 text-[11px]"
                    >
                      <Check size={12} />
                      <span>Mark Resolved</span>
                    </button>
                  )}
                  {inq.status === 'pending' && (
                    <button
                      onClick={() => handleUpdateStatus(inq.id, 'reviewed')}
                      className="px-3 py-1.5 rounded-lg bg-blue-950/40 border border-blue-500/30 text-blue-300 hover:bg-blue-900/60 transition-colors text-[11px]"
                    >
                      Mark Reviewed
                    </button>
                  )}
                  <a
                    href={`mailto:${inq.email}?subject=COEP 99th Regatta Partnership Response`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-molten-gold px-3.5 py-1.5 text-xs font-bold text-obsidian uppercase tracking-wider hover:bg-champagne transition-colors"
                  >
                    <Mail size={12} />
                    <span>Reply by Email</span>
                  </a>
                  <button
                    onClick={() => handleDelete(inq.id)}
                    className="p-1.5 rounded-lg bg-red-950/30 border border-red-500/20 text-red-400 hover:bg-red-900/50 transition-colors"
                    title="Delete inquiry"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-molten-gold/20 bg-river-abyss p-12 text-center text-steel-dim font-mono text-xs">
            No inquiries under &ldquo;{filter}&rdquo; status.
          </div>
        )}
      </div>
    </div>
  );
}
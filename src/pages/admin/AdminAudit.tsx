import React, { useState, useEffect } from 'react';
import { Shield, Clock, Search, RefreshCw, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

interface AuditLogRecord {
  id: number;
  admin_email: string;
  action: string;
  entity: string;
  entity_id?: string;
  details?: any;
  created_at: string;
}

const SEED_LOGS: AuditLogRecord[] = [
  { id: 1, admin_email: 'admin@coepregatta.com', action: 'LOGIN', entity: 'AUTH', created_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(), details: { browser: 'Chrome Desktop', status: 'Success' } },
  { id: 2, admin_email: 'admin@coepregatta.com', action: 'UPDATE', entity: 'SCHEDULE', entity_id: 'sch-10', created_at: new Date(Date.now() - 1000 * 60 * 45).toISOString(), details: { event: 'Mashaal Dance' } },
  { id: 3, admin_email: 'admin@coepregatta.com', action: 'REORDER', entity: 'DEPARTMENTS', created_at: new Date(Date.now() - 1000 * 60 * 120).toISOString(), details: { position: 'Web & Tech after Secretariat' } },
];

export default function AdminAudit() {
  const [logs, setLogs] = useState<AuditLogRecord[]>(SEED_LOGS);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  async function loadLogs() {
    setLoading(true);
    try {
      if (isSupabaseConfigured) {
        const { data } = await supabase
          .from('audit_logs')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50);

        if (data && data.length > 0) {
          setLogs(data as AuditLogRecord[]);
        }
      }
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLogs();
  }, []);

  const filtered = logs.filter((l) =>
    l.action.toLowerCase().includes(search.toLowerCase()) ||
    l.entity.toLowerCase().includes(search.toLowerCase()) ||
    l.admin_email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-molten-gold/15 pb-6">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-molten-gold">
            Security & Governance
          </span>
          <h1 className="font-cinzel text-3xl font-bold text-champagne">
            Audit Trails & Activity Logs
          </h1>
        </div>
        <button
          onClick={loadLogs}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-molten-gold/30 bg-river-surface/60 text-xs text-champagne hover:bg-river-surface transition-colors self-start sm:self-auto"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          <span>Refresh Logs</span>
        </button>
      </div>

      <div className="relative w-full max-w-md">
        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-steel-dim" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by action, entity, or administrator..."
          className="w-full rounded-xl border border-molten-gold/20 bg-river-surface pl-9 pr-4 py-2.5 text-xs text-white focus:border-molten-gold focus:outline-none"
        />
      </div>

      <div className="rounded-2xl border border-molten-gold/15 bg-river-abyss overflow-hidden shadow-xl">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-molten-gold/20 bg-river-surface/60 font-mono text-[10px] uppercase text-steel-dim">
            <tr>
              <th className="p-4">Timestamp</th>
              <th className="p-4">Operator</th>
              <th className="p-4">Action</th>
              <th className="p-4">Target Entity</th>
              <th className="p-4">Payload Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-river-mist/30 text-steel">
            {filtered.map((log) => (
              <tr key={log.id} className="hover:bg-river-surface/30 transition-colors">
                <td className="p-4 font-mono text-steel-dim whitespace-nowrap text-[11px]">
                  {new Date(log.created_at).toLocaleString()}
                </td>
                <td className="p-4 font-mono text-white text-xs">{log.admin_email}</td>
                <td className="p-4">
                  <span className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] uppercase font-bold ${
                    log.action.includes('DELETE')
                      ? 'bg-red-950/60 text-red-300 border border-red-500/30'
                      : log.action.includes('LOGIN')
                      ? 'bg-blue-950/60 text-blue-300 border border-blue-500/30'
                      : 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30'
                  }`}>
                    {log.action}
                  </span>
                </td>
                <td className="p-4 font-cinzel font-bold text-champagne">{log.entity}</td>
                <td className="p-4 font-mono text-[10px] text-steel-dim max-w-xs truncate">
                  {JSON.stringify(log.details || {})}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

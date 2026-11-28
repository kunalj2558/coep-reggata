import React, { useState, useEffect } from 'react';
import { Shield, CheckCircle2, XCircle, Search, Plus, Download, RefreshCw, X, UserPlus } from 'lucide-react';
import Button from '@/components/ui/Button';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

interface AdminPassRecord {
  passId: string;
  name: string;
  email: string;
  phone?: string;
  category: string;
  enclosure: string;
  status: 'valid' | 'revoked';
  created_at?: string;
}

const SEED_PASSES: AdminPassRecord[] = [
  { passId: 'REG99-ML-1042', name: 'Tanmayee Joshi', email: 'tanmayee@coeptech.ac.in', category: 'Student', enclosure: 'Enclosure A', status: 'valid' },
  { passId: 'REG99-ML-1928', name: 'Alumni Rowers Squad', email: 'alumni@coeptech.ac.in', category: 'Alumni', enclosure: 'VIP Pavilion', status: 'valid' },
  { passId: 'REG99-ML-4412', name: 'Aniket Deshmukh', email: 'aniket@gmail.com', category: 'Guest', enclosure: 'Enclosure B', status: 'valid' },
];

export default function AdminPasses() {
  const [passes, setPasses] = useState<AdminPassRecord[]>(SEED_PASSES);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newPass, setNewPass] = useState({
    name: '',
    email: '',
    phone: '',
    category: 'VIP',
    enclosure: 'VIP Enclosure (Gate 1)',
  });

  async function loadPasses() {
    setLoading(true);
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('passes')
          .select('*')
          .order('created_at', { ascending: false });

        if (data && data.length > 0) {
          const mapped: AdminPassRecord[] = data.map((d: any) => ({
            passId: d.pass_id,
            name: d.name,
            email: d.email,
            phone: d.phone,
            category: d.category,
            enclosure: d.enclosure,
            status: d.status as 'valid' | 'revoked',
            created_at: d.created_at,
          }));
          setPasses(mapped);
        }
      }
    } catch (err) {
      console.error('Error loading passes:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPasses();
  }, []);

  const toggleStatus = async (passId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'valid' ? 'revoked' : 'valid';

    // Optimistic update
    setPasses((prev) =>
      prev.map((p) =>
        p.passId === passId ? { ...p, status: nextStatus as 'valid' | 'revoked' } : p
      )
    );

    try {
      if (isSupabaseConfigured) {
        await supabase
          .from('passes')
          .update({ status: nextStatus })
          .eq('pass_id', passId);
      }
    } catch (err) {
      console.error('Error updating pass status:', err);
    }
  };

  const handleIssuePass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPass.name || !newPass.email) return;

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const passId = `REG99-ML-${randomSuffix}`;

    const record: AdminPassRecord = {
      passId,
      name: newPass.name,
      email: newPass.email,
      phone: newPass.phone || '+91 98000 00000',
      category: newPass.category,
      enclosure: newPass.enclosure,
      status: 'valid',
      created_at: new Date().toISOString(),
    };

    try {
      if (isSupabaseConfigured) {
        await supabase.from('passes').insert([{
          pass_id: record.passId,
          name: record.name,
          email: record.email,
          phone: record.phone,
          category: record.category,
          enclosure: record.enclosure,
          status: 'valid',
        }]);
      }
      setPasses((prev) => [record, ...prev]);
      setIsModalOpen(false);
      setNewPass({
        name: '',
        email: '',
        phone: '',
        category: 'VIP',
        enclosure: 'VIP Enclosure (Gate 1)',
      });
    } catch (err) {
      console.error('Error creating manual pass:', err);
    }
  };

  const handleExportCSV = () => {
    const headers = ['Pass ID', 'Name', 'Email', 'Phone', 'Category', 'Enclosure', 'Status', 'Date'];
    const rows = passes.map((p) => [
      p.passId,
      `"${p.name}"`,
      p.email,
      p.phone || '',
      p.category,
      `"${p.enclosure}"`,
      p.status,
      p.created_at ? new Date(p.created_at).toLocaleString() : 'N/A',
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Regatta99_Spectator_Passes_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filtered = passes.filter((p) => {
    const matchesSearch =
      p.passId.toLowerCase().includes(search.toLowerCase()) ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.email.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'ALL' || p.category.toUpperCase() === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-molten-gold/15 pb-6">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-molten-gold">
            Gate Control & Ticketing
          </span>
          <h1 className="font-cinzel text-3xl font-bold text-champagne">
            Spectator Passes Database
          </h1>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 text-xs"
          >
            <Download size={13} />
            <span>Export CSV</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 text-xs"
          >
            <UserPlus size={13} />
            <span>Issue Manual Pass</span>
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full max-w-md">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-steel-dim" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Pass ID, Name, or Email..."
            className="w-full rounded-xl border border-molten-gold/20 bg-river-surface pl-9 pr-4 py-2.5 text-xs text-white focus:border-molten-gold focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto text-xs">
          <span className="text-steel-dim font-mono text-[10px] uppercase">Category:</span>
          {['ALL', 'STUDENT', 'ALUMNI', 'VIP', 'GUEST'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg font-mono text-[10px] transition-colors ${
                categoryFilter === cat
                  ? 'bg-molten-gold text-obsidian font-bold'
                  : 'bg-river-surface/60 text-steel hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
          <button
            onClick={loadPasses}
            title="Reload live database"
            className="p-2 rounded-lg bg-river-surface text-steel hover:text-champagne ml-2"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Database Table */}
      <div className="rounded-2xl border border-molten-gold/15 bg-river-abyss overflow-hidden shadow-xl">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-molten-gold/20 bg-river-surface/60 font-mono text-[10px] uppercase text-steel-dim">
            <tr>
              <th className="p-4">Pass ID</th>
              <th className="p-4">Name & Contact</th>
              <th className="p-4">Category</th>
              <th className="p-4">Enclosure</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-river-mist/30 text-steel">
            {filtered.length > 0 ? (
              filtered.map((pass) => (
                <tr key={pass.passId} className="hover:bg-river-surface/30 transition-colors">
                  <td className="p-4 font-mono font-bold text-champagne whitespace-nowrap">
                    {pass.passId}
                  </td>
                  <td className="p-4">
                    <p className="font-bold text-white">{pass.name}</p>
                    <p className="text-[11px] text-steel-dim font-mono">{pass.email}</p>
                  </td>
                  <td className="p-4">
                    <span className="rounded-full bg-molten-gold/15 px-2.5 py-0.5 text-[10px] font-mono text-champagne border border-molten-gold/30">
                      {pass.category}
                    </span>
                  </td>
                  <td className="p-4 text-xs text-slate-300">{pass.enclosure}</td>
                  <td className="p-4">
                    {pass.status === 'valid' ? (
                      <span className="inline-flex items-center gap-1.5 text-emerald-400 font-bold text-[11px]">
                        <CheckCircle2 size={13} /> Valid
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-red-400 font-bold text-[11px]">
                        <XCircle size={13} /> Revoked
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    <Button
                      variant={pass.status === 'valid' ? 'secondary' : 'primary'}
                      size="sm"
                      onClick={() => toggleStatus(pass.passId, pass.status)}
                      className="text-[10px] px-3 py-1"
                    >
                      {pass.status === 'valid' ? 'Revoke' : 'Re-verify'}
                    </Button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="p-8 text-center text-steel-dim font-mono text-xs">
                  No matching pass records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Manual Issue Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian/85 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl border border-molten-gold/40 bg-river-abyss p-7 shadow-2xl">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 flex h-8 w-8 items-center justify-center rounded-full bg-river-surface text-steel hover:text-white"
            >
              <X size={16} />
            </button>

            <h2 className="font-cinzel text-xl font-bold text-champagne mb-5">
              Issue Spot Spectator Pass
            </h2>

            <form onSubmit={handleIssuePass} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Attendee Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={newPass.name}
                  onChange={(e) => setNewPass({ ...newPass, name: e.target.value })}
                  placeholder="e.g. Adv. Rajesh Sharma"
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-white focus:border-molten-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={newPass.email}
                  onChange={(e) => setNewPass({ ...newPass, email: e.target.value })}
                  placeholder="rajesh@domain.com"
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-white focus:border-molten-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Pass Category
                  </label>
                  <select
                    value={newPass.category}
                    onChange={(e) => setNewPass({ ...newPass, category: e.target.value })}
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-white focus:border-molten-gold focus:outline-none"
                  >
                    <option value="VIP">VIP Dignitary</option>
                    <option value="Alumni">COEP Alumni</option>
                    <option value="Student">Student Rower</option>
                    <option value="Guest">General Guest</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Enclosure
                  </label>
                  <select
                    value={newPass.enclosure}
                    onChange={(e) => setNewPass({ ...newPass, enclosure: e.target.value })}
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-white focus:border-molten-gold focus:outline-none"
                  >
                    <option value="VIP Enclosure (Gate 1)">VIP Stand (Gate 1)</option>
                    <option value="Alumni Pavilion">Alumni Pavilion</option>
                    <option value="Enclosure A (Sangam)">Enclosure A (Sangam)</option>
                    <option value="Enclosure B (Finish)">Enclosure B (Finish)</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-river-mist/30">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit">
                  Generate & Save to Supabase
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
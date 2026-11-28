import React, { useState } from 'react';
import { Shield, CheckCircle2, XCircle, Search } from 'lucide-react';
import Button from '@/components/ui/Button';

interface AdminPassRecord {
  passId: string;
  name: string;
  email: string;
  category: string;
  enclosure: string;
  status: 'valid' | 'revoked';
}

const INITIAL_PASSES: AdminPassRecord[] = [
  { passId: 'REG99-ML-1042', name: 'Tanmayee Joshi', email: 'tanmayee@coeptech.ac.in', category: 'Student', enclosure: 'Enclosure A', status: 'valid' },
  { passId: 'REG99-ML-1928', name: 'Alumni Rowers Squad', email: 'alumni@coeptech.ac.in', category: 'Alumni', enclosure: 'VIP Pavilion', status: 'valid' },
  { passId: 'REG99-ML-4412', name: 'Aniket Deshmukh', email: 'aniket@gmail.com', category: 'Guest', enclosure: 'Enclosure B', status: 'valid' },
  { passId: 'REG99-ML-8819', name: 'Duplicate Entry Test', email: 'test@invalid.com', category: 'Guest', enclosure: 'Enclosure A', status: 'revoked' },
];

export default function AdminPasses() {
  const [passes, setPasses] = useState<AdminPassRecord[]>(INITIAL_PASSES);
  const [search, setSearch] = useState('');

  const toggleStatus = (passId: string) => {
    setPasses((prev) =>
      prev.map((p) =>
        p.passId === passId
          ? { ...p, status: p.status === 'valid' ? 'revoked' : 'valid' }
          : p
      )
    );
  };

  const filtered = passes.filter(
    (p) =>
      p.passId.toLowerCase().includes(search.toLowerCase()) ||
      p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-6xl">
      <div className="flex items-center justify-between border-b border-molten-gold/15 pb-6">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-molten-gold">
            Gate Control & Ticketing
          </span>
          <h1 className="font-cinzel text-3xl font-bold text-champagne">
            Spectator Passes Database
          </h1>
        </div>
      </div>

      <div className="flex gap-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by Pass ID or Name..."
          className="w-full max-w-md rounded-xl border border-molten-gold/20 bg-river-surface px-4 py-2 text-xs text-white focus:border-molten-gold focus:outline-none"
        />
      </div>

      <div className="rounded-2xl border border-molten-gold/15 bg-river-abyss overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-molten-gold/20 bg-river-surface/60 font-mono text-[10px] uppercase text-steel-dim">
            <tr>
              <th className="p-4">Pass ID</th>
              <th className="p-4">Name</th>
              <th className="p-4">Category</th>
              <th className="p-4">Enclosure</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-river-mist/30 text-steel">
            {filtered.map((pass) => (
              <tr key={pass.passId} className="hover:bg-river-surface/30">
                <td className="p-4 font-mono font-bold text-champagne">{pass.passId}</td>
                <td className="p-4 font-bold text-white">{pass.name}</td>
                <td className="p-4">{pass.category}</td>
                <td className="p-4">{pass.enclosure}</td>
                <td className="p-4">
                  {pass.status === 'valid' ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                      <CheckCircle2 size={12} /> Valid
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-red-400 font-bold">
                      <XCircle size={12} /> Revoked
                    </span>
                  )}
                </td>
                <td className="p-4 text-right">
                  <Button
                    variant={pass.status === 'valid' ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={() => toggleStatus(pass.passId)}
                    className="text-[10px]"
                  >
                    {pass.status === 'valid' ? 'Revoke Pass' : 'Reactivate'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

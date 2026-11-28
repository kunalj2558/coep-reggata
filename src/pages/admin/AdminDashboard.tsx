import React, { useState, useEffect } from 'react';
import { Calendar, Users, Shield, FileText, CheckCircle2, TrendingUp, AlertCircle, Plus, RefreshCw, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { SIGNATURE_EVENTS } from '@/data/regattaData';

interface DashboardStats {
  eventsCount: number;
  passesCount: number;
  volunteersCount: number;
  inquiriesCount: number;
}

interface RecentInquiry {
  id: number;
  name: string;
  company: string;
  email: string;
  tier: string;
  created_at: string;
}

interface RecentPass {
  pass_id: string;
  name: string;
  category: string;
  status: string;
  created_at: string;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    eventsCount: SIGNATURE_EVENTS.length,
    passesCount: 0,
    volunteersCount: 0,
    inquiriesCount: 0,
  });
  const [recentInquiries, setRecentInquiries] = useState<RecentInquiry[]>([]);
  const [recentPasses, setRecentPasses] = useState<RecentPass[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadDashboardData() {
    setLoading(true);
    try {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }

      // 1. Get counts
      const [eventsRes, passesRes, volRes, inqRes] = await Promise.all([
        supabase.from('events').select('*', { count: 'exact', head: true }),
        supabase.from('passes').select('*', { count: 'exact', head: true }),
        supabase.from('volunteers').select('*', { count: 'exact', head: true }),
        supabase.from('inquiries').select('*', { count: 'exact', head: true }),
      ]);

      setStats({
        eventsCount: eventsRes.count ?? SIGNATURE_EVENTS.length,
        passesCount: passesRes.count ?? 0,
        volunteersCount: volRes.count ?? 0,
        inquiriesCount: inqRes.count ?? 0,
      });

      // 2. Get latest inquiries
      const { data: inqData } = await supabase
        .from('inquiries')
        .select('id, name, company, email, tier, created_at')
        .order('created_at', { ascending: false })
        .limit(4);

      if (inqData) setRecentInquiries(inqData);

      // 3. Get latest passes
      const { data: passData } = await supabase
        .from('passes')
        .select('pass_id, name, category, status, created_at')
        .order('created_at', { ascending: false })
        .limit(4);

      if (passData) setRecentPasses(passData);
    } catch (err) {
      console.error('Error loading dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboardData();
  }, []);

  const statCards = [
    { label: 'Published Events', value: stats.eventsCount, change: 'Active in schedule', icon: <Calendar className="text-molten-gold" size={20} />, link: '/admin/events' },
    { label: 'Issued Digital Passes', value: stats.passesCount, change: 'Live registrations', icon: <Shield className="text-emerald-400" size={20} />, link: '/admin/passes' },
    { label: 'Volunteer Registrations', value: stats.volunteersCount, change: 'Project Jaldoot drive', icon: <Users className="text-water-cyan" size={20} />, link: '/jaldoot' },
    { label: 'Sponsorship Inquiries', value: stats.inquiriesCount, change: 'Inquiries recorded', icon: <FileText className="text-champagne" size={20} />, link: '/admin/inquiries' },
  ];

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-molten-gold/15 pb-6">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-molten-gold">
            Executive Overview
          </span>
          <h1 className="font-cinzel text-3xl font-bold text-champagne">
            Regatta Control Console
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadDashboardData}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-molten-gold/30 bg-river-surface/60 text-xs text-champagne hover:bg-river-surface transition-colors"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>Sync</span>
          </button>
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 px-3 py-1.5 rounded-full">
            <span>● Supabase Connected</span>
          </div>
        </div>
      </div>

      {/* Key Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <Link
            key={i}
            to={stat.link}
            className="group rounded-2xl border border-molten-gold/15 bg-river-abyss p-6 shadow-md hover:border-molten-gold/50 transition-all"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-steel-dim">
                {stat.label}
              </span>
              {stat.icon}
            </div>
            <p className="font-cinzel text-3xl font-bold text-white tabular-nums group-hover:text-molten-gold transition-colors">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-molten-gold/70 flex items-center justify-between">
              <span>{stat.change}</span>
              <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
            </p>
          </Link>
        ))}
      </div>

      {/* Operational Task Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Inquiries List */}
        <div className="rounded-3xl border border-molten-gold/20 bg-river-abyss p-7">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-cinzel text-base font-bold text-champagne">
              Recent Inquiries & Dispatches
            </h3>
            <Link to="/admin/inquiries" className="text-xs font-mono text-molten-gold hover:underline">
              View All
            </Link>
          </div>

          <div className="space-y-3 text-xs">
            {recentInquiries.length > 0 ? (
              recentInquiries.map((inq) => (
                <div key={inq.id} className="flex items-center justify-between p-3.5 rounded-xl border border-river-mist/30 bg-river-surface/40">
                  <div>
                    <p className="font-bold text-white">{inq.company || inq.name}</p>
                    <p className="text-[11px] text-steel-dim">{inq.tier} • {inq.email}</p>
                  </div>
                  <span className="text-[10px] font-mono text-steel-dim">
                    {inq.created_at ? new Date(inq.created_at).toLocaleDateString() : 'Recent'}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-steel-dim text-xs border border-dashed border-river-mist/30 rounded-xl">
                No inquiries recorded yet. Form submissions via the Contact page will sync here.
              </div>
            )}
          </div>
        </div>

        {/* Recent Registered Passes */}
        <div className="rounded-3xl border border-molten-gold/20 bg-river-abyss p-7">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-cinzel text-base font-bold text-champagne">
              Live Digital Passes
            </h3>
            <Link to="/admin/passes" className="text-xs font-mono text-molten-gold hover:underline">
              Manage Passes
            </Link>
          </div>

          <div className="space-y-3 text-xs">
            {recentPasses.length > 0 ? (
              recentPasses.map((pass) => (
                <div key={pass.pass_id} className="flex items-center justify-between p-3.5 rounded-xl border border-river-mist/30 bg-river-surface/40">
                  <div>
                    <span className="font-mono font-bold text-champagne">{pass.pass_id}</span>
                    <p className="font-semibold text-white">{pass.name} ({pass.category})</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    pass.status === 'valid' ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30' : 'bg-red-950/60 text-red-400 border border-red-500/30'
                  }`}>
                    {pass.status}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-steel-dim text-xs border border-dashed border-river-mist/30 rounded-xl">
                No spectator passes generated yet. Public passes claimed on /passes will stream in real-time.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
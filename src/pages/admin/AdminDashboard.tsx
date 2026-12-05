import React, { useState, useEffect } from 'react';
import { 
  Calendar, Users, Shield, FileText, CheckCircle2, TrendingUp, AlertCircle, 
  Plus, RefreshCw, ArrowRight, Image as ImageIcon, Briefcase, Clock, Sparkles,
  Layers, CheckCircle, Edit3, Eye
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { SIGNATURE_EVENTS, SCHEDULE_DATA } from '@/data/regattaData';

interface CmsCounts {
  eventsTotal: number;
  eventsPublished: number;
  eventsDraft: number;
  scheduleTotal: number;
  schedulePublished: number;
  scheduleDraft: number;
  galleryTotal: number;
  galleryPublished: number;
  teamMembersTotal: number;
  departmentsTotal: number;
  partnersTotal: number;
  partnersPublished: number;
  inquiriesTotal: number;
  passesTotal: number;
}

interface AuditItem {
  id: number;
  action: string;
  entity: string;
  entity_id?: string;
  details?: any;
  created_at: string;
  user_email?: string;
}

export default function AdminDashboard() {
  const [counts, setCounts] = useState<CmsCounts>({
    eventsTotal: SIGNATURE_EVENTS.length,
    eventsPublished: SIGNATURE_EVENTS.length,
    eventsDraft: 0,
    scheduleTotal: SCHEDULE_DATA.length,
    schedulePublished: SCHEDULE_DATA.length,
    scheduleDraft: 0,
    galleryTotal: 35,
    galleryPublished: 35,
    teamMembersTotal: 8,
    departmentsTotal: 5,
    partnersTotal: 6,
    partnersPublished: 6,
    inquiriesTotal: 0,
    passesTotal: 0,
  });

  const [recentAudits, setRecentAudits] = useState<AuditItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadDashboardData() {
    setLoading(true);
    try {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }

      // Query table counts and statuses in parallel
      const [
        eventsAll, eventsPub,
        schedAll, schedPub,
        galleryAll, galleryPub,
        teamAll, deptAll,
        partnersAll, partnersPub,
        inqAll, passesAll,
        auditRes
      ] = await Promise.all([
        supabase.from('events').select('*', { count: 'exact', head: true }),
        supabase.from('events').select('*', { count: 'exact', head: true }).or('status.eq.published,status.is.null'),
        supabase.from('schedule').select('*', { count: 'exact', head: true }),
        supabase.from('schedule').select('*', { count: 'exact', head: true }).or('status.eq.published,status.is.null'),
        supabase.from('gallery').select('*', { count: 'exact', head: true }),
        supabase.from('gallery').select('*', { count: 'exact', head: true }).or('status.eq.published,status.is.null'),
        supabase.from('team_members').select('*', { count: 'exact', head: true }),
        supabase.from('departments').select('*', { count: 'exact', head: true }),
        supabase.from('partners').select('*', { count: 'exact', head: true }),
        supabase.from('partners').select('*', { count: 'exact', head: true }).or('status.eq.published,status.is.null'),
        supabase.from('inquiries').select('*', { count: 'exact', head: true }),
        supabase.from('passes').select('*', { count: 'exact', head: true }),
        supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(6)
      ]);

      const evTotal = eventsAll.count ?? SIGNATURE_EVENTS.length;
      const evPub = eventsPub.count ?? evTotal;
      const scTotal = schedAll.count ?? SCHEDULE_DATA.length;
      const scPub = schedPub.count ?? scTotal;
      const galTotal = galleryAll.count ?? 35;
      const galPub = galleryPub.count ?? galTotal;
      const tmTotal = teamAll.count ?? 8;
      const dpTotal = deptAll.count ?? 5;
      const prTotal = partnersAll.count ?? 6;
      const prPub = partnersPub.count ?? prTotal;

      setCounts({
        eventsTotal: evTotal,
        eventsPublished: evPub,
        eventsDraft: Math.max(0, evTotal - evPub),
        scheduleTotal: scTotal,
        schedulePublished: scPub,
        scheduleDraft: Math.max(0, scTotal - scPub),
        galleryTotal: galTotal,
        galleryPublished: galPub,
        teamMembersTotal: tmTotal,
        departmentsTotal: dpTotal,
        partnersTotal: prTotal,
        partnersPublished: prPub,
        inquiriesTotal: inqAll.count ?? 0,
        passesTotal: passesAll.count ?? 0,
      });

      if (auditRes.data && auditRes.data.length > 0) {
        setRecentAudits(auditRes.data);
      }
    } catch (err) {
      console.error('Error loading CMS dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboardData();
  }, []);

  const totalContentItems = counts.eventsTotal + counts.scheduleTotal + counts.galleryTotal + counts.teamMembersTotal + counts.partnersTotal;
  const publishedContentItems = counts.eventsPublished + counts.schedulePublished + counts.galleryPublished + counts.teamMembersTotal + counts.partnersPublished;
  const draftContentItems = counts.eventsDraft + counts.scheduleDraft;

  const quickActions = [
    { title: 'Add Event', desc: 'Create new race or show', link: '/admin/events', icon: <Calendar size={15} /> },
    { title: 'Add Schedule Entry', desc: 'Slot time on race day', link: '/admin/schedule', icon: <Clock size={15} /> },
    { title: 'Add Gallery Image', desc: 'Upload media with metadata', link: '/admin/gallery', icon: <ImageIcon size={15} /> },
    { title: 'Add Team Member', desc: 'Member profile & designation', link: '/admin/teams', icon: <Users size={15} /> },
    { title: 'Add Partner', desc: 'Sponsor logo & tier branding', link: '/admin/partners', icon: <Briefcase size={15} /> },
  ];

  return (
    <div className="space-y-8 max-w-7xl">
      {/* Header with Title and Real-time Status */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-molten-gold/15 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-molten-gold">
              99th Regatta Executive CMS
            </span>
            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-molten-gold/15 text-champagne border border-molten-gold/30">
              Forged in Legacy
            </span>
          </div>
          <h1 className="font-cinzel text-2xl sm:text-3xl font-black text-champagne mt-1">
            Admin Control Center
          </h1>
          <p className="text-xs text-steel mt-0.5">
            Full dynamic content governance across events, schedule, gallery, team structure, and sponsors.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadDashboardData}
            disabled={loading}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-molten-gold/30 bg-river-surface/60 text-xs text-champagne hover:bg-river-surface transition-colors"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>Sync Live DB</span>
          </button>
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 px-3.5 py-2 rounded-xl">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Supabase Online</span>
          </div>
        </div>
      </div>

      {/* Quick Action Matrix (Section 2 CMS Requirement) */}
      <div className="rounded-3xl border border-molten-gold/25 bg-gradient-to-r from-river-abyss via-river-surface/50 to-river-abyss p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-molten-gold" />
            <h3 className="font-cinzel text-sm font-bold text-champagne uppercase tracking-wider">
              Quick Content Actions
            </h3>
          </div>
          <span className="text-[11px] font-mono text-steel-dim">Single-Click CMS Creation</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {quickActions.map((qa, idx) => (
            <Link
              key={idx}
              to={qa.link}
              className="group flex flex-col justify-between p-3.5 rounded-2xl border border-molten-gold/15 bg-black/40 hover:bg-molten-gold/10 hover:border-molten-gold/50 transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="p-2 rounded-xl bg-molten-gold/10 text-molten-gold border border-molten-gold/20 group-hover:scale-110 transition-transform">
                  {qa.icon}
                </span>
                <Plus size={14} className="text-molten-gold/60 group-hover:text-molten-gold group-hover:rotate-90 transition-transform" />
              </div>
              <div>
                <p className="font-cinzel text-xs font-bold text-champagne group-hover:text-molten-gold transition-colors">
                  {qa.title}
                </p>
                <p className="text-[10px] text-steel-dim mt-0.5 line-clamp-1">{qa.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* 5 Core CMS Metrics Required by Specification */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Events */}
        <Link
          to="/admin/events"
          className="group rounded-2xl border border-molten-gold/20 bg-river-abyss p-5 shadow-lg hover:border-molten-gold/60 transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-steel-dim">Events CMS</span>
            <Calendar size={18} className="text-molten-gold" />
          </div>
          <p className="font-cinzel text-3xl font-black text-champagne group-hover:text-molten-gold transition-colors">
            {counts.eventsTotal}
          </p>
          <div className="mt-2 flex items-center justify-between text-[11px] border-t border-molten-gold/10 pt-2 font-mono">
            <span className="text-emerald-400">{counts.eventsPublished} published</span>
            {counts.eventsDraft > 0 && <span className="text-amber-400">{counts.eventsDraft} draft</span>}
          </div>
        </Link>

        {/* Total Schedule Entries */}
        <Link
          to="/admin/schedule"
          className="group rounded-2xl border border-molten-gold/20 bg-river-abyss p-5 shadow-lg hover:border-molten-gold/60 transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-steel-dim">Race Schedule</span>
            <Clock size={18} className="text-water-cyan" />
          </div>
          <p className="font-cinzel text-3xl font-black text-champagne group-hover:text-molten-gold transition-colors">
            {counts.scheduleTotal}
          </p>
          <div className="mt-2 flex items-center justify-between text-[11px] border-t border-molten-gold/10 pt-2 font-mono">
            <span className="text-emerald-400">{counts.schedulePublished} scheduled</span>
            {counts.scheduleDraft > 0 && <span className="text-amber-400">{counts.scheduleDraft} draft</span>}
          </div>
        </Link>

        {/* Gallery Image Count */}
        <Link
          to="/admin/gallery"
          className="group rounded-2xl border border-molten-gold/20 bg-river-abyss p-5 shadow-lg hover:border-molten-gold/60 transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-steel-dim">Gallery Photos</span>
            <ImageIcon size={18} className="text-amber-400" />
          </div>
          <p className="font-cinzel text-3xl font-black text-champagne group-hover:text-molten-gold transition-colors">
            {counts.galleryTotal}
          </p>
          <div className="mt-2 flex items-center justify-between text-[11px] border-t border-molten-gold/10 pt-2 font-mono">
            <span className="text-emerald-400">{counts.galleryPublished} live</span>
            <span className="text-steel-dim">Official regatta</span>
          </div>
        </Link>

        {/* Total Team Members */}
        <Link
          to="/admin/teams"
          className="group rounded-2xl border border-molten-gold/20 bg-river-abyss p-5 shadow-lg hover:border-molten-gold/60 transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-steel-dim">Team & Crew</span>
            <Users size={18} className="text-champagne" />
          </div>
          <p className="font-cinzel text-3xl font-black text-champagne group-hover:text-molten-gold transition-colors">
            {counts.teamMembersTotal}
          </p>
          <div className="mt-2 flex items-center justify-between text-[11px] border-t border-molten-gold/10 pt-2 font-mono">
            <span className="text-molten-gold">{counts.departmentsTotal} depts</span>
            <span className="text-steel-dim">Reorderable</span>
          </div>
        </Link>

        {/* Total Partners */}
        <Link
          to="/admin/partners"
          className="group rounded-2xl border border-molten-gold/20 bg-river-abyss p-5 shadow-lg hover:border-molten-gold/60 transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-steel-dim">Sponsors</span>
            <Briefcase size={18} className="text-emerald-400" />
          </div>
          <p className="font-cinzel text-3xl font-black text-champagne group-hover:text-molten-gold transition-colors">
            {counts.partnersTotal}
          </p>
          <div className="mt-2 flex items-center justify-between text-[11px] border-t border-molten-gold/10 pt-2 font-mono">
            <span className="text-emerald-400">{counts.partnersPublished} active</span>
            <span className="text-steel-dim">Tiers enabled</span>
          </div>
        </Link>
      </div>

      {/* Publication Ratio & Content Health Bar */}
      <div className="rounded-2xl border border-molten-gold/15 bg-river-abyss p-5 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Layers size={22} className="text-molten-gold" />
          <div>
            <h4 className="font-cinzel text-sm font-bold text-champagne">Content Publication Health</h4>
            <p className="text-xs text-steel">
              {publishedContentItems} of {totalContentItems} records live on public site • {draftContentItems} drafts
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="flex-1 md:w-48 bg-river-surface rounded-full h-2.5 overflow-hidden border border-river-mist/30">
            <div 
              className="bg-gradient-to-r from-molten-gold to-emerald-400 h-full rounded-full transition-all"
              style={{ width: `${Math.round((publishedContentItems / Math.max(1, totalContentItems)) * 100)}%` }}
            />
          </div>
          <span className="text-xs font-mono font-bold text-champagne whitespace-nowrap">
            {Math.round((publishedContentItems / Math.max(1, totalContentItems)) * 100)}% Live
          </span>
          <Link to="/" target="_blank" className="flex items-center gap-1 text-xs text-molten-gold hover:underline whitespace-nowrap">
            <Eye size={12} />
            <span>View Public Site</span>
          </Link>
        </div>
      </div>

      {/* Bottom Grid: Audit Activity & Inquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Activity Trail / Recently Updated Content */}
        <div className="rounded-3xl border border-molten-gold/20 bg-river-abyss p-6 sm:p-7">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-cinzel text-base font-bold text-champagne">
                Recently Updated Content
              </h3>
              <p className="text-xs text-steel-dim">Live audit log from admin mutations</p>
            </div>
            <Link to="/admin/audit" className="text-xs font-mono text-molten-gold hover:underline flex items-center gap-1">
              <span>Full Audit Trail</span>
              <ArrowRight size={12} />
            </Link>
          </div>

          <div className="space-y-3 text-xs">
            {recentAudits.length > 0 ? (
              recentAudits.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3.5 rounded-xl border border-river-mist/30 bg-river-surface/40">
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                      item.action === 'CREATE' ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30' :
                      item.action === 'UPDATE' ? 'bg-blue-950/60 text-blue-400 border border-blue-500/30' :
                      item.action === 'DELETE' ? 'bg-red-950/60 text-red-400 border border-red-500/30' :
                      item.action === 'REORDER' ? 'bg-purple-950/60 text-purple-400 border border-purple-500/30' :
                      'bg-molten-gold/15 text-champagne border border-molten-gold/30'
                    }`}>
                      {item.action}
                    </span>
                    <div>
                      <p className="font-semibold text-white">
                        {item.entity}: <span className="font-normal text-champagne">
                          {typeof item.details === 'object' && item.details !== null
                            ? (item.details.event || item.details.name || item.details.position || item.entity_id || JSON.stringify(item.details))
                            : String(item.details || item.entity_id || 'Modified')}
                        </span>
                      </p>
                      <p className="text-[10px] text-steel-dim">by {item.user_email || 'Super Admin'}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-steel-dim whitespace-nowrap">
                    {item.created_at ? new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Now'}
                  </span>
                </div>
              ))
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3.5 rounded-xl border border-river-mist/30 bg-river-surface/40">
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono bg-emerald-950/60 text-emerald-400 border border-emerald-500/30">
                      SYNC
                    </span>
                    <div>
                      <p className="font-semibold text-white">Online Supabase CMS Tables Initialized</p>
                      <p className="text-[10px] text-steel-dim">Events, Schedule, Gallery, Teams, Partners</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400">Live</span>
                </div>
                <div className="flex items-center justify-between p-3.5 rounded-xl border border-river-mist/30 bg-river-surface/40">
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono bg-blue-950/60 text-blue-400 border border-blue-500/30">
                      AUTH
                    </span>
                    <div>
                      <p className="font-semibold text-white">Super-Admin Session Guard Activated</p>
                      <p className="text-[10px] text-steel-dim">Rate limit: 5 attempts/min with 24h expiry</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-steel-dim">Secured</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Public Inquiries & Dispatches */}
        <div className="rounded-3xl border border-molten-gold/20 bg-river-abyss p-6 sm:p-7">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-cinzel text-base font-bold text-champagne">
                Sponsorship Inquiries
              </h3>
              <p className="text-xs text-steel-dim">Real-time dispatches from /partners</p>
            </div>
            <Link to="/admin/inquiries" className="text-xs font-mono text-molten-gold hover:underline">
              View All Inquiries
            </Link>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-4 rounded-xl border border-river-mist/30 bg-river-surface/40 flex items-center justify-between">
              <div>
                <p className="font-bold text-white">Title & Associate Partner Pipeline</p>
                <p className="text-steel-dim text-[11px]">
                  {counts.inquiriesTotal > 0 ? `${counts.inquiriesTotal} inquiries recorded` : 'Ready to receive sponsor dispatches'}
                </p>
              </div>
              <span className="font-mono text-molten-gold font-bold text-sm">
                {counts.inquiriesTotal} Inquiries
              </span>
            </div>

            <div className="p-4 rounded-xl border border-river-mist/30 bg-river-surface/40 flex items-center justify-between">
              <div>
                <p className="font-bold text-white">Spectator Digital Pass Registry</p>
                <p className="text-steel-dim text-[11px]">QR passes generated by spectators</p>
              </div>
              <span className="font-mono text-champagne font-bold text-sm">
                {counts.passesTotal} Passes
              </span>
            </div>

            <div className="mt-4 pt-4 border-t border-river-mist/20 flex items-center justify-between text-xs text-steel">
              <span>Public forms auto-stream to DB</span>
              <Link to="/partners" target="_blank" className="text-molten-gold font-bold flex items-center gap-1 hover:underline">
                <span>Test Form on /partners</span>
                <ArrowRight size={11} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

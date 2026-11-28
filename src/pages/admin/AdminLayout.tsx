import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Calendar, Users, Award, Shield, FileText, Settings, LogOut, ArrowLeft, Menu, X, Database } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [inquiryCount, setInquiryCount] = useState<number | null>(null);

  useEffect(() => {
    async function fetchBadgeCounts() {
      if (!isSupabaseConfigured) return;
      try {
        const { count } = await supabase
          .from('inquiries')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'pending');
        if (count !== null) setInquiryCount(count);
      } catch (err) {
        console.error('Badge count error:', err);
      }
    }
    fetchBadgeCounts();
  }, [location.pathname]);

  const navItems = [
    { label: 'Overview', path: '/admin', icon: <LayoutDashboard size={16} /> },
    { label: 'Events Manager', path: '/admin/events', icon: <Calendar size={16} /> },
    { label: 'Pass Manager', path: '/admin/passes', icon: <Shield size={16} /> },
    { 
      label: 'Inquiries', 
      path: '/admin/inquiries', 
      icon: <FileText size={16} />,
      badge: inquiryCount && inquiryCount > 0 ? `${inquiryCount} new` : undefined
    },
    { label: 'Settings', path: '/admin/settings', icon: <Settings size={16} /> },
  ];

  return (
    <div className="flex min-h-screen bg-[#07090e] text-slate-100">
      {/* Mobile Top Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between border-b border-molten-gold/20 bg-river-abyss px-5 py-4">
        <div>
          <span className="font-mono text-[9px] font-bold tracking-[0.3em] text-molten-gold uppercase">Control Centre</span>
          <h2 className="font-cinzel text-base font-bold text-champagne">99TH REGATTA ADMIN</h2>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg bg-river-surface text-champagne"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Admin Sidebar */}
      <aside className={`fixed md:sticky top-0 left-0 z-40 h-screen w-64 shrink-0 border-r border-molten-gold/20 bg-river-abyss flex flex-col justify-between p-6 transition-transform duration-300 ${
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}>
        <div>
          {/* Admin Header */}
          <div className="border-b border-molten-gold/15 pb-5 mb-6">
            <span className="font-mono text-[9px] font-bold tracking-[0.4em] text-molten-gold uppercase block">
              Control Centre
            </span>
            <h2 className="font-cinzel text-lg font-bold text-champagne">
              99TH REGATTA ADMIN
            </h2>
            <div className="mt-2 flex items-center gap-1.5 text-[10px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 px-2.5 py-1 rounded-full w-fit">
              <Database size={11} />
              <span>Live Supabase DB</span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-molten-gold text-obsidian shadow-md font-bold'
                      : 'text-steel hover:bg-river-surface hover:text-champagne'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {item.icon}
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="rounded-full bg-mashaal-ember/30 border border-mashaal-ember/50 px-2 py-0.5 text-[9px] font-mono text-amber-200">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer info & Return to Site */}
        <div className="border-t border-river-mist/30 pt-4 space-y-3">
          <div className="text-[10px] text-steel-dim font-mono">
            <span>Operator: Regatta Secretariat</span>
            <span className="block text-emerald-400 font-semibold">● Session Authenticated</span>
          </div>
          <div className="flex items-center justify-between pt-1">
            <Link
              to="/"
              className="text-xs text-steel hover:text-champagne flex items-center gap-1.5 font-medium transition-colors"
            >
              <ArrowLeft size={13} />
              <span>Public Website</span>
            </Link>
            <Link
              to="/passes"
              className="text-[11px] font-mono text-molten-gold hover:underline"
            >
              Pass Gate
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-6 sm:p-10 pt-20 md:pt-10">
        <Outlet />
      </main>
    </div>
  );
}

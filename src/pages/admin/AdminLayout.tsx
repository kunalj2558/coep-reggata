import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Calendar, 
  Clock, 
  Image as ImageIcon, 
  Users, 
  Building2, 
  FolderArchive, 
  Shield, 
  FileText, 
  Settings, 
  History, 
  LogOut, 
  ArrowLeft, 
  Menu, 
  X, 
  Database 
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { useAdminAuth } from '@/context/AdminAuthContext';

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAdminAuth();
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
        // ignore
      }
    }
    fetchBadgeCounts();
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const navItems = [
    { label: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={15} /> },
    { label: 'Events Management', path: '/admin/events', icon: <Calendar size={15} /> },
    { label: 'Schedule Management', path: '/admin/schedule', icon: <Clock size={15} /> },
    { label: 'Gallery Management', path: '/admin/gallery', icon: <ImageIcon size={15} /> },
    { label: 'Teams Management', path: '/admin/teams', icon: <Users size={15} /> },
    { label: 'Partners & Sponsors', path: '/admin/partners', icon: <Building2 size={15} /> },
    { label: 'Media / Assets', path: '/admin/media', icon: <FolderArchive size={15} /> },
    { label: 'Pass Manager', path: '/admin/passes', icon: <Shield size={15} /> },
    { 
      label: 'Inquiries', 
      path: '/admin/inquiries', 
      icon: <FileText size={15} />,
      badge: inquiryCount && inquiryCount > 0 ? `${inquiryCount}` : undefined
    },
    { label: 'Website Settings', path: '/admin/settings', icon: <Settings size={15} /> },
    { label: 'Security & Audit', path: '/admin/audit', icon: <History size={15} /> },
  ];

  return (
    <div className="flex min-h-screen bg-[#07090e] text-slate-100">
      {/* Mobile Top Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between border-b border-molten-gold/20 bg-river-abyss px-5 py-4">
        <div>
          <span className="font-mono text-[9px] font-bold tracking-[0.3em] text-molten-gold uppercase">Control Centre</span>
          <h2 className="font-cinzel text-base font-bold text-champagne">99TH REGATTA CMS</h2>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg bg-river-surface text-champagne"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Admin Sidebar */}
      <aside className={`fixed md:sticky top-0 left-0 z-40 h-screen w-64 shrink-0 border-r border-molten-gold/20 bg-river-abyss flex flex-col justify-between p-5 transition-transform duration-300 ${
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}>
        <div className="overflow-y-auto pr-1">
          {/* Admin Header */}
          <div className="border-b border-molten-gold/15 pb-4 mb-4">
            <span className="font-mono text-[9px] font-bold tracking-[0.4em] text-molten-gold uppercase block">
              Content Management
            </span>
            <h2 className="font-cinzel text-base font-bold text-champagne">
              99TH REGATTA CMS
            </h2>
            <div className="mt-2 flex items-center gap-1.5 text-[9px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 px-2 py-0.5 rounded-full w-fit">
              <Database size={10} />
              <span>Supabase Connected</span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-molten-gold text-obsidian shadow-md font-bold'
                      : 'text-steel hover:bg-river-surface hover:text-champagne'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="rounded-full bg-mashaal-ember/30 border border-mashaal-ember/50 px-1.5 py-0.2 text-[9px] font-mono text-amber-200">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Info & Actions */}
        <div className="border-t border-river-mist/30 pt-3 space-y-2.5 shrink-0">
          <div className="text-[10px] text-steel-dim font-mono leading-tight">
            <span className="text-white block font-semibold truncate">{user?.name || 'Administrator'}</span>
            <span className="text-emerald-400">● {user?.role || 'Super Admin'}</span>
          </div>

          <div className="flex items-center justify-between pt-1">
            <Link
              to="/"
              className="text-[11px] text-steel hover:text-champagne flex items-center gap-1 transition-colors"
            >
              <ArrowLeft size={12} />
              <span>Public Site</span>
            </Link>

            <button
              onClick={handleLogout}
              className="text-[11px] text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors font-mono"
            >
              <LogOut size={12} />
              <span>Sign Out</span>
            </button>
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

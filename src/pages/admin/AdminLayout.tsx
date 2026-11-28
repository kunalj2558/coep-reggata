import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Calendar, Users, Award, Shield, FileText, Settings, LogOut, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('regatta_admin_auth') === 'true';
  });

  const handleLogout = () => {
    localStorage.removeItem('regatta_admin_auth');
    setIsAuthenticated(false);
    navigate('/');
  };

  const navItems = [
    { label: 'Overview', path: '/admin', icon: <LayoutDashboard size={16} /> },
    { label: 'Events Manager', path: '/admin/events', icon: <Calendar size={16} /> },
    { label: 'Pass Manager', path: '/admin/passes', icon: <Shield size={16} /> },
    { label: 'Inquiries', path: '/admin/inquiries', icon: <FileText size={16} /> },
    { label: 'Settings', path: '/admin/settings', icon: <Settings size={16} /> },
  ];

  return (
    <div className="flex min-h-screen bg-[#07090e] text-slate-100">
      {/* Admin Sidebar */}
      <aside className="w-64 border-r border-molten-gold/20 bg-river-abyss flex flex-col justify-between p-6">
        <div>
          {/* Admin Header */}
          <div className="border-b border-molten-gold/15 pb-5 mb-6">
            <span className="font-mono text-[9px] font-bold tracking-[0.4em] text-molten-gold uppercase block">
              Control Centre
            </span>
            <h2 className="font-cinzel text-lg font-bold text-champagne">
              99TH REGATTA ADMIN
            </h2>
          </div>

          {/* Navigation */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-molten-gold text-obsidian shadow'
                      : 'text-steel hover:bg-river-surface hover:text-champagne'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer info & Logout */}
        <div className="border-t border-river-mist/30 pt-4 space-y-3">
          <div className="text-[10px] text-steel-dim font-mono">
            <span>Operator: Lead Coordinator</span>
            <span className="block text-emerald-400">● Session Secure</span>
          </div>
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="text-xs text-steel hover:text-champagne flex items-center gap-1"
            >
              <ArrowLeft size={13} />
              <span>Public Site</span>
            </Link>
            <button
              onClick={handleLogout}
              className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1"
            >
              <LogOut size={13} />
              <span>Exit</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-8 sm:p-12">
        <Outlet />
      </main>
    </div>
  );
}

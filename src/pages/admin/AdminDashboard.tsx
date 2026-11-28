import React, { useState } from 'react';
import { Calendar, Users, Shield, FileText, CheckCircle2, TrendingUp, AlertCircle, Plus } from 'lucide-react';
import Button from '@/components/ui/Button';

export default function AdminDashboard() {
  const stats = [
    { label: 'Published Events', value: '6', change: '+2 this week', icon: <Calendar className="text-molten-gold" size={20} /> },
    { label: 'Issued Digital Passes', value: '418', change: 'Live registrations', icon: <Shield className="text-emerald-400" size={20} /> },
    { label: 'Volunteer Registrations', value: '54', change: 'Project Jaldoot', icon: <Users className="text-water-cyan" size={20} /> },
    { label: 'Sponsorship Inquiries', value: '12', change: '3 Pending Review', icon: <FileText className="text-champagne" size={20} /> },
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
        <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-950/30 border border-emerald-500/30 px-3 py-1.5 rounded-full">
          <span>● System Status: Fully Operational</span>
        </div>
      </div>

      {/* Key Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div
            key={i}
            className="rounded-2xl border border-molten-gold/15 bg-river-abyss p-6 shadow-md"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-steel-dim">
                {stat.label}
              </span>
              {stat.icon}
            </div>
            <p className="font-cinzel text-3xl font-bold text-white tabular-nums">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-molten-gold/70">{stat.change}</p>
          </div>
        ))}
      </div>

      {/* Operational Task Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Inquiries List */}
        <div className="rounded-3xl border border-molten-gold/20 bg-river-abyss p-7">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-cinzel text-base font-bold text-champagne">
              Pending Corporate Inquiries
            </h3>
            <span className="rounded-full bg-molten-gold/15 px-2.5 py-0.5 text-[10px] font-mono text-champagne">
              Requires Action
            </span>
          </div>

          <div className="space-y-3 text-xs">
            {[
              { company: 'Tata Motors Corp.', tier: 'Chief Partner', email: 'v.patil@tatamotors.com', time: '1 hr ago' },
              { company: 'Bajaj Finserv Ltd.', tier: 'Associate Partner', email: 'sponsorship@bajaj.com', time: '3 hrs ago' },
              { company: 'Persistent Systems', tier: 'Excellence Partner', email: 'csr@persistent.com', time: 'Yesterday' },
            ].map((inq, idx) => (
              <div key={idx} className="flex items-center justify-between p-3.5 rounded-xl border border-river-mist/30 bg-river-surface/40">
                <div>
                  <p className="font-bold text-white">{inq.company}</p>
                  <p className="text-[11px] text-steel-dim">{inq.tier} • {inq.email}</p>
                </div>
                <span className="text-[10px] font-mono text-steel-dim">{inq.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* River Course Safety & Status */}
        <div className="rounded-3xl border border-molten-gold/20 bg-river-abyss p-7">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-cinzel text-base font-bold text-champagne">
              River Venue Readiness
            </h3>
            <span className="text-[10px] font-mono text-emerald-400">92% Ready</span>
          </div>

          <div className="space-y-4 text-xs text-steel">
            <div className="space-y-1">
              <div className="flex justify-between font-bold text-white">
                <span>500m Course Marker Buoys</span>
                <span className="text-emerald-400">Installed</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-river-surface overflow-hidden">
                <div className="h-full bg-emerald-500 w-full" />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-bold text-white">
                <span>Mashaal Fire Safety Patrol Boats</span>
                <span className="text-emerald-400">4 of 4 Ready</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-river-surface overflow-hidden">
                <div className="h-full bg-emerald-500 w-full" />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-bold text-white">
                <span>Spectator Stand A & B Bleachers</span>
                <span className="text-amber-400">Inspection In Progress</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-river-surface overflow-hidden">
                <div className="h-full bg-amber-500 w-4/5" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

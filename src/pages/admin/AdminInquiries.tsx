import React, { useState } from 'react';
import { Mail, CheckCircle2, Clock } from 'lucide-react';
import Button from '@/components/ui/Button';

export default function AdminInquiries() {
  const [inquiries] = useState([
    { id: 1, name: 'Vikramaditya Shinde', company: 'Tata Motors Corp.', email: 'v.patil@tatamotors.com', tier: 'Chief Partner', message: 'Interested in primary grandstand branding and crew support kit.' },
    { id: 2, name: 'Pooja Agarwal', company: 'Bajaj Finserv Ltd.', email: 'sponsorship@bajaj.com', tier: 'Associate Partner', message: 'Requesting partnership deck details and digital social media reach statistics.' },
    { id: 3, name: 'Dr. Suresh Ranade', company: 'Alumni Association (1988)', email: 'suresh@ranade.org', tier: 'Alumni Stand', message: 'Requesting 35 passes for veteran rowers reunion.' },
  ]);

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="border-b border-molten-gold/15 pb-6">
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-molten-gold">
          Sponsorship & Dispatches
        </span>
        <h1 className="font-cinzel text-3xl font-bold text-champagne">
          Inquiries Console
        </h1>
      </div>

      <div className="space-y-4">
        {inquiries.map((inq) => (
          <div key={inq.id} className="rounded-2xl border border-molten-gold/15 bg-river-abyss p-6 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-river-mist/30 pb-3">
              <div>
                <h3 className="font-cinzel text-base font-bold text-white">{inq.company}</h3>
                <p className="text-xs text-steel-dim">{inq.name} • {inq.email}</p>
              </div>
              <span className="rounded-full bg-molten-gold/15 px-3 py-1 text-[10px] font-mono text-champagne">
                {inq.tier}
              </span>
            </div>
            <p className="text-xs text-steel leading-relaxed">{inq.message}</p>
            <div className="pt-2 flex justify-end">
              <a
                href={`mailto:${inq.email}?subject=COEP 99th Regatta Partnership Response`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-molten-gold px-4 py-1.5 text-xs font-bold text-obsidian uppercase tracking-wider hover:bg-champagne transition-colors"
              >
                <Mail size={13} />
                <span>Reply by Email</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

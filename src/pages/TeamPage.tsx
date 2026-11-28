import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, Mail, Instagram, Linkedin, Search, Users, ExternalLink, Code2 } from 'lucide-react';
import PageWrapper from '@/components/ui/PageWrapper';
import SectionHeader from '@/components/ui/SectionHeader';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { COMMITTEE_MEMBERS } from '@/data/regattaData';

interface Department {
  id: string;
  name: string;
  display_order: number;
}

interface TeamMemberItem {
  id: string;
  name: string;
  role: string;
  departmentId: string;
  department: string;
  email?: string;
  instagram?: string;
  linkedin?: string;
  image?: string;
  display_order: number;
}

// Convert Google Drive view links to direct embeddable URLs
export function formatPhotoUrl(url?: string): string | undefined {
  if (!url) return undefined;
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveMatch && driveMatch[1]) {
    return `https://lh3.googleusercontent.com/d/${driveMatch[1]}`;
  }
  return url;
}

const DEFAULT_DEPARTMENTS: Department[] = [
  { id: 'All', name: 'All Departments', display_order: 0 },
  { id: 'leadership', name: 'Executive Leadership', display_order: 1 },
  { id: 'web-tech', name: 'Web & Tech', display_order: 2 },
  { id: 'events', name: 'Events & Races', display_order: 3 },
  { id: 'sponsorship', name: 'Sponsorship', display_order: 4 },
  { id: 'accounts', name: 'Accounts & Docs', display_order: 5 },
  { id: 'infra', name: 'Infrastructure', display_order: 6 },
  { id: 'esm', name: 'ESM & Safety', display_order: 7 },
  { id: 'design-vfx', name: 'Design & VFX', display_order: 8 },
  { id: 'media', name: 'Media & PR', display_order: 9 },
  { id: 'refreshment', name: 'Refreshment', display_order: 10 },
  { id: 'purchase', name: 'Purchase', display_order: 11 },
  { id: 'aog', name: 'AOG Outreach', display_order: 12 },
];

export default function TeamPage() {
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [departments, setDepartments] = useState<Department[]>(DEFAULT_DEPARTMENTS);
  const [members, setMembers] = useState<TeamMemberItem[]>(
    COMMITTEE_MEMBERS.map((m, idx) => ({
      id: m.id,
      name: m.name,
      role: m.role,
      departmentId: m.departmentId,
      department: m.department,
      email: m.email,
      instagram: m.instagram,
      linkedin: m.linkedin,
      image: (m as any).image,
      display_order: idx + 1,
    }))
  );

  useEffect(() => {
    async function loadDynamicTeam() {
      if (!isSupabaseConfigured) return;
      try {
        // 1. Fetch departments ordered by admin display_order
        const { data: deptData } = await supabase
          .from('departments')
          .select('id, name, display_order')
          .order('display_order', { ascending: true });

        if (deptData && deptData.length > 0) {
          setDepartments([
            { id: 'All', name: 'All Departments', display_order: 0 },
            ...deptData,
          ]);
        }

        // 2. Fetch published members ordered by display_order
        const { data: memberData } = await supabase
          .from('team_members')
          .select('*')
          .eq('status', 'published')
          .order('display_order', { ascending: true });

        if (memberData && memberData.length > 0) {
          const mapped: TeamMemberItem[] = memberData.map((m: any) => ({
            id: m.id,
            name: m.name,
            role: m.role,
            departmentId: m.department_id || 'leadership',
            department: m.department_name || 'Committee',
            email: m.email,
            instagram: m.instagram,
            linkedin: m.linkedin,
            image: m.image,
            display_order: m.display_order,
          }));
          setMembers(mapped);
        }
      } catch (err) {
        console.error('Failed to load dynamic team:', err);
      }
    }
    loadDynamicTeam();
  }, []);

  const filteredMembers = members.filter((m) => {
    const matchesDept = selectedDept === 'All' || m.departmentId === selectedDept;
    const matchesSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.department.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDept && matchesSearch;
  });

  return (
    <PageWrapper className="min-h-screen bg-obsidian px-4 sm:px-6 pt-28 sm:pt-32 pb-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          kicker="COEP Technological University"
          title="Leadership & Core Committee"
          subtitle="Guided by esteemed university faculty and student visionaries driving 99 years of aquatic dominance and collegiate festival excellence."
        />

        {/* Executive Quad Leadership Showcase: Incharge, Secretary, Chief Coordinator, Web & Tech Head */}
        <div className="mb-16">
          <div className="flex items-center gap-2 mb-6">
            <span className="h-2 w-2 rounded-full bg-molten-gold animate-pulse" />
            <h3 className="font-cinzel text-xs font-bold uppercase tracking-[0.3em] text-molten-gold">
              Executive Core Leadership
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* 1. Regatta Incharge */}
            <div className="card-prestige group rounded-3xl p-6 relative overflow-hidden border border-molten-gold/40 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="rounded-full bg-molten-gold/20 border border-molten-gold/40 px-3 py-1 text-[9px] font-mono font-bold tracking-widest text-champagne uppercase">
                    Faculty Governance
                  </span>
                  <Shield className="text-molten-gold" size={18} />
                </div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-16 w-16 rounded-2xl border-2 border-molten-gold/40 bg-river-surface flex items-center justify-center overflow-hidden flex-shrink-0 shadow-inner">
                    <span className="font-cinzel text-lg font-black text-champagne">SN</span>
                  </div>
                  <div>
                    <h3 className="font-cinzel text-lg font-bold text-gold-foil leading-tight">
                      Dr. S.M. Navghare
                    </h3>
                    <p className="text-xs font-semibold text-molten-gold mt-0.5">
                      Regatta Incharge
                    </p>
                    <p className="text-[10px] text-steel-dim font-mono">
                      Applied Mechanics Dept.
                    </p>
                  </div>
                </div>
                <p className="text-xs text-steel leading-relaxed font-light">
                  Directing century-old collegiate boat club operations, faculty oversight, and university aquatic traditions.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-molten-gold/20">
                <a
                  href="mailto:smn.appmech@coeptech.ac.in"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-molten-gold/15 px-3 py-1.5 text-[11px] text-champagne font-mono hover:bg-molten-gold hover:text-obsidian transition-colors"
                >
                  <Mail size={12} />
                  <span>smn.appmech@coeptech.ac.in</span>
                </a>
              </div>
            </div>

            {/* 2. Regatta Secretary */}
            <div className="card-prestige group rounded-3xl p-6 relative overflow-hidden border border-molten-gold/30 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="rounded-full bg-molten-gold/15 border border-molten-gold/30 px-3 py-1 text-[9px] font-mono font-bold tracking-widest text-champagne uppercase">
                    Student Secretariat
                  </span>
                  <Users className="text-champagne" size={18} />
                </div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-16 w-16 rounded-2xl border-2 border-molten-gold/40 bg-river-surface flex items-center justify-center overflow-hidden flex-shrink-0 shadow-inner">
                    <img
                      src="https://kommodo.ai/i/tgWBibBk5GaUaOPGzz4X"
                      alt="Sanket Khedkar"
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                  <div>
                    <h3 className="font-cinzel text-lg font-bold text-champagne leading-tight">
                      Sanket Khedkar
                    </h3>
                    <p className="text-xs font-semibold text-molten-gold mt-0.5">
                      Regatta Secretary
                    </p>
                    <p className="text-[10px] text-steel-dim font-mono">
                      Executive Secretariat
                    </p>
                  </div>
                </div>
                <p className="text-xs text-steel leading-relaxed font-light">
                  Head of student leadership presiding over all vertical operations, race heats, and institutional safety.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-molten-gold/15 flex items-center gap-2">
                <a
                  href="mailto:sanketkhedkar9767@gmail.com"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-river-surface text-steel hover:bg-molten-gold hover:text-obsidian transition-colors"
                  title="Email Secretary"
                >
                  <Mail size={12} />
                </a>
                <span className="text-[11px] font-mono text-steel-dim truncate">
                  sanketkhedkar9767@gmail.com
                </span>
              </div>
            </div>

            {/* 3. Regatta Chief Coordinator */}
            <div className="card-prestige group rounded-3xl p-6 relative overflow-hidden border border-molten-gold/30 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="rounded-full bg-molten-gold/15 border border-molten-gold/30 px-3 py-1 text-[9px] font-mono font-bold tracking-widest text-champagne uppercase">
                    Operations Lead
                  </span>
                  <Users className="text-water-cyan" size={18} />
                </div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-16 w-16 rounded-2xl border-2 border-molten-gold/40 bg-river-surface flex items-center justify-center overflow-hidden flex-shrink-0 shadow-inner">
                    <span className="font-cinzel text-lg font-black text-champagne">UM</span>
                  </div>
                  <div>
                    <h3 className="font-cinzel text-lg font-bold text-champagne leading-tight">
                      Utkarsh More
                    </h3>
                    <p className="text-xs font-semibold text-molten-gold mt-0.5">
                      Regatta Chief Coordinator
                    </p>
                    <p className="text-[10px] text-steel-dim font-mono">
                      Venue & Synchronization
                    </p>
                  </div>
                </div>
                <p className="text-xs text-steel leading-relaxed font-light">
                  Synchronizing on-water boat fleet movements, safety escorts, pontoon staging, and festival crowd flows.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-molten-gold/15 flex items-center gap-2">
                <span className="text-[11px] font-mono text-steel-dim">
                  Chief Operations Vertical
                </span>
              </div>
            </div>

            {/* 4. Head of Web and Tech (Kunal Jadhav) */}
            <div className="card-prestige group rounded-3xl p-6 relative overflow-hidden border-2 border-molten-gold/50 bg-gradient-to-b from-river-abyss via-river-surface/40 to-river-abyss flex flex-col justify-between shadow-[0_0_30px_rgba(212,175,55,0.12)]">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="rounded-full bg-molten-gold/25 border border-molten-gold/50 px-3 py-1 text-[9px] font-mono font-bold tracking-widest text-champagne uppercase flex items-center gap-1.5">
                    <Code2 size={11} className="text-molten-gold" />
                    <span>Web & Tech Ops</span>
                  </span>
                  <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-500/30">
                    Live
                  </span>
                </div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-16 w-16 rounded-2xl border-2 border-molten-gold bg-gradient-to-br from-molten-gold/20 to-river-abyss flex items-center justify-center overflow-hidden flex-shrink-0 shadow-lg">
                    <span className="font-cinzel text-xl font-black text-champagne">KJ</span>
                  </div>
                  <div>
                    <h3 className="font-cinzel text-lg font-bold text-gold-foil leading-tight">
                      Kunal Jadhav
                    </h3>
                    <p className="text-xs font-semibold text-molten-gold mt-0.5">
                      Head of Web and Tech
                    </p>
                    <p className="text-[10px] text-steel-dim font-mono">
                      Digital Infrastructure & CMS
                    </p>
                  </div>
                </div>
                <p className="text-xs text-steel leading-relaxed font-light">
                  Architect of the 99th Regatta digital platform, live spectator pass engine, 3D naval fleet, and real-time CMS.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-molten-gold/20 flex items-center gap-2">
                <a
                  href="mailto:kunaljadhav4222@gmail.com"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-river-surface text-steel hover:bg-molten-gold hover:text-obsidian transition-colors"
                  title="Email Kunal Jadhav"
                >
                  <Mail size={12} />
                </a>
                <span className="text-[11px] font-mono text-champagne truncate">
                  kunaljadhav4222@gmail.com
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Search & Dynamic Department Filter Bar */}
        <div className="mb-10 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-molten-gold/15 pb-6">
          {/* Department Tabs */}
          <div className="flex flex-wrap gap-2 justify-center md:justify-start">
            {departments.map((dept) => (
              <button
                key={dept.id}
                onClick={() => setSelectedDept(dept.id)}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-wider transition-all ${
                  selectedDept === dept.id
                    ? 'bg-molten-gold text-obsidian shadow font-bold'
                    : 'border border-molten-gold/20 text-steel hover:border-molten-gold hover:text-champagne'
                }`}
              >
                {dept.name}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-64">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-steel-dim" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search member or head..."
              className="w-full rounded-xl border border-molten-gold/20 bg-river-surface pl-9 pr-4 py-2 text-xs text-white placeholder-steel-dim focus:border-molten-gold focus:outline-none"
            />
          </div>
        </div>

        {/* Member Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredMembers.map((member, i) => {
            const photoSrc = formatPhotoUrl(member.image);
            const initials = member.name
              .split(' ')
              .map((n) => n[0])
              .filter(Boolean)
              .slice(0, 2)
              .join('');

            return (
              <motion.div
                key={member.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: i * 0.02 }}
                whileHover={{ y: -5 }}
                className="group relative flex flex-col justify-between rounded-2xl border border-molten-gold/20 bg-gradient-to-b from-river-abyss to-river-surface/50 p-5 sm:p-6 shadow-md transition-all hover:border-molten-gold/50 hover:shadow-[0_0_25px_rgba(212,175,55,0.12)]"
              >
                <div>
                  {/* Photo / Avatar & Department */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-molten-gold line-clamp-1">
                      {member.department}
                    </span>
                    <span className="font-mono text-[9px] text-steel-dim">
                      #{member.display_order}
                    </span>
                  </div>

                  <div className="flex items-center gap-3.5 mb-3.5">
                    {photoSrc ? (
                      <div className="h-14 w-14 rounded-xl border border-molten-gold/40 bg-river-surface overflow-hidden flex-shrink-0 shadow-inner">
                        <img
                          src={photoSrc}
                          alt={member.name}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                    ) : (
                      <div className="h-14 w-14 rounded-xl border border-molten-gold/30 bg-river-surface flex items-center justify-center flex-shrink-0">
                        <span className="font-cinzel text-sm font-bold text-champagne">
                          {initials}
                        </span>
                      </div>
                    )}

                    <div className="min-w-0">
                      <h3 className="font-cinzel text-base font-bold text-champagne group-hover:text-molten-gold transition-colors truncate">
                        {member.name}
                      </h3>
                      <p className="text-xs text-steel font-light mt-0.5 line-clamp-2">
                        {member.role}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Contact Icons */}
                <div className="mt-4 pt-3.5 border-t border-river-mist/30 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    {member.email && (
                      <a
                        href={`mailto:${member.email}`}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-river-surface text-steel hover:bg-molten-gold hover:text-obsidian transition-colors"
                        title={`Email ${member.name}`}
                      >
                        <Mail size={12} />
                      </a>
                    )}
                    {member.instagram && (
                      <a
                        href={member.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-river-surface text-steel hover:bg-molten-gold hover:text-obsidian transition-colors"
                        title="Instagram"
                      >
                        <Instagram size={12} />
                      </a>
                    )}
                    {member.linkedin && (
                      <a
                        href={member.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-river-surface text-steel hover:bg-molten-gold hover:text-obsidian transition-colors"
                        title="LinkedIn"
                      >
                        <Linkedin size={12} />
                      </a>
                    )}
                  </div>
                  {member.email && (
                    <span className="text-[10px] font-mono text-steel-dim truncate max-w-[130px]">
                      {member.email.split('@')[0]}
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </PageWrapper>
  );
}

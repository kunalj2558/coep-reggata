import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, Mail, Instagram, Linkedin, Search, Users, ExternalLink, Award, Code2 } from 'lucide-react';
import PageWrapper from '@/components/ui/PageWrapper';
import SectionHeader from '@/components/ui/SectionHeader';
import TiltCard from '@/components/ui/TiltCard';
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

// Convert Google Drive view links to direct embeddable URLs and pass through data URLs
export function formatPhotoUrl(url?: string): string | undefined {
  if (!url) return undefined;
  // If base64 data URL, return directly
  if (url.startsWith('data:image/')) return url;
  
  // Convert all Google Drive view formats to direct thumbnail embeds
  const driveMatch = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([a-zA-Z0-9_-]+)/);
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

  // Dynamic Executive Core Leaders
  const incharge = members.find(
    (m) =>
      m.id === 'ri' ||
      m.role.toLowerCase().includes('incharge') ||
      m.role.toLowerCase().includes('faculty')
  ) || {
    id: 'ri',
    name: 'Dr. Satish Kumbhar',
    role: 'Regatta Incharge',
    department: 'Applied Mechanics Department • COEP Tech',
    departmentId: 'leadership',
    email: 'incharge.regatta@coeptech.ac.in',
    image: undefined,
  };

  const secretary = members.find(
    (m) =>
      m.id === 'rs' ||
      m.role.toLowerCase().includes('secretary')
  ) || {
    id: 'rs',
    name: 'Sanket Khedkar',
    role: 'Regatta Secretary',
    department: 'Executive Student Committee Lead',
    departmentId: 'leadership',
    email: 'sanketkhedkar9767@gmail.com',
    image: 'https://kommodo.ai/i/tgWBibBk5GaUaOPGzz4X',
  };

  const coordinator = members.find(
    (m) =>
      m.id === 'rcc' ||
      m.role.toLowerCase().includes('coordinator')
  ) || {
    id: 'rcc',
    name: 'Utkarsh More',
    role: 'Regatta Chief Coordinator',
    department: 'Central River Operations',
    departmentId: 'leadership',
    email: '',
    image: '/team/utkarsh-more.jpg',
  };

  const execIds = new Set([incharge.id, secretary.id, coordinator.id, 'ri', 'rs', 'rcc']);

  const filteredMembers = members
    .filter((m) => {
      // Exclude top 3 executive leaders (Incharge, Secretary, Chief Coordinator)
      if (execIds.has(m.id) || m.role.toLowerCase().includes('incharge')) {
        return false;
      }

      const matchesDept = selectedDept === 'All' || m.departmentId === selectedDept;
      const matchesSearch =
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.department.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesDept && matchesSearch;
    })
    .sort((a, b) => {
      // Kunal Jadhav (Head of Web and Tech) is in 1st order among heads
      const aIsKunal = a.id === 'wt1' || a.name.toLowerCase().includes('kunal');
      const bIsKunal = b.id === 'wt1' || b.name.toLowerCase().includes('kunal');
      if (aIsKunal && !bIsKunal) return -1;
      if (!aIsKunal && bIsKunal) return 1;
      return (a.display_order || 0) - (b.display_order || 0);
    });

  const inchargePhoto = formatPhotoUrl(incharge.image);
  const inchargeInitials = incharge.name
    .split(' ')
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('');

  const secretaryPhoto = formatPhotoUrl(secretary.image);
  const secretaryInitials = secretary.name
    .split(' ')
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('');

  const coordinatorPhoto = formatPhotoUrl(coordinator.image);
  const coordinatorInitials = coordinator.name
    .split(' ')
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('');

  return (
    <PageWrapper className="min-h-screen bg-obsidian px-4 sm:px-6 pt-28 sm:pt-32 pb-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          kicker="COEP Technological University"
          title="Leadership & Core Committee"
          subtitle="Guided by esteemed university faculty and student visionaries driving 99 years of aquatic dominance and collegiate festival excellence."
        />

        {/* Executive Leadership Showcase: Incharge, Secretary, Chief Coordinator */}
        <div className="mb-20">
          <div className="flex items-center gap-2 mb-8">
            <span className="h-2.5 w-2.5 rounded-full bg-molten-gold animate-pulse" />
            <h3 className="font-cinzel text-xs font-bold uppercase tracking-[0.35em] text-molten-gold">
              Executive Core Leadership
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* 1. Regatta Incharge (Faculty Governance) */}
            <div className="card-prestige group rounded-3xl p-6 sm:p-7 relative overflow-hidden border-2 border-molten-gold/40 flex flex-col justify-between shadow-2xl">
              <div>
                {/* Big Impressive Portrait Showcase */}
                <div className="relative h-80 sm:h-96 w-full overflow-hidden rounded-2xl mb-6 bg-gradient-to-b from-river-surface via-river-abyss to-obsidian border border-molten-gold/30 shadow-inner">
                  {/* Underneath Monogram Fallback */}
                  <div className="absolute inset-0 h-full w-full flex flex-col items-center justify-center p-6 text-center">
                    <div className="h-28 w-28 rounded-full border-2 border-molten-gold/50 bg-molten-gold/10 flex items-center justify-center mb-4 shadow-lg group-hover:scale-105 transition-transform duration-500">
                      <Shield className="text-molten-gold" size={48} />
                    </div>
                    <span className="font-cinzel text-2xl font-black text-gold-foil">
                      {incharge.name}
                    </span>
                    <span className="text-xs font-mono font-bold uppercase tracking-widest text-molten-gold mt-1">
                      {incharge.role}
                    </span>
                    <span className="text-[11px] text-steel-dim font-mono mt-1">
                      {incharge.department || 'Applied Mechanics Department, COEP Tech'}
                    </span>
                  </div>

                  {/* Photo Layer */}
                  {inchargePhoto && (
                    <img
                      src={inchargePhoto}
                      alt={incharge.name}
                      className="absolute inset-0 h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-700 z-[1]"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-black/30 pointer-events-none z-[2]" />
                  <div className="absolute top-3 left-3 z-10">
                    <span className="rounded-full bg-black/75 backdrop-blur-md border border-molten-gold/40 px-3 py-1 text-[9px] font-mono font-bold tracking-widest text-champagne uppercase shadow-sm">
                      Faculty Incharge
                    </span>
                  </div>
                  {inchargePhoto && (
                    <div className="absolute bottom-3 left-3 right-3 z-10">
                      <p className="font-cinzel text-lg font-bold text-white drop-shadow">{incharge.name}</p>
                      <p className="text-[11px] font-mono text-molten-gold">{incharge.role}</p>
                    </div>
                  )}
                </div>

                <h3 className="font-cinzel text-2xl font-bold text-gold-foil">
                  {incharge.name}
                </h3>
                <p className="text-sm font-semibold text-molten-gold mt-0.5">
                  {incharge.role}
                </p>
                <p className="text-xs text-steel-dim font-mono mt-0.5">
                  {incharge.department || 'Applied Mechanics Department • COEP Tech'}
                </p>
                <p className="mt-4 text-xs text-steel leading-relaxed font-light">
                  Directing century-old collegiate boat club operations, university faculty oversight, safety protocols, and student athletic stewardship.
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-molten-gold/20 flex items-center justify-between">
                {incharge.email ? (
                  <a
                    href={`mailto:${incharge.email}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-molten-gold/15 px-3.5 py-2 text-xs text-champagne font-mono hover:bg-molten-gold hover:text-obsidian transition-colors truncate max-w-[220px]"
                  >
                    <Mail size={13} className="shrink-0" />
                    <span className="truncate">{incharge.email}</span>
                  </a>
                ) : (
                  <span className="text-xs font-mono text-champagne">Faculty Incharge</span>
                )}
                <span className="text-[10px] font-mono text-steel-dim">COEP Tech</span>
              </div>
            </div>

            {/* 2. Regatta Secretary (Student Leadership) */}
            <div className="card-prestige group rounded-3xl p-6 sm:p-7 relative overflow-hidden border-2 border-molten-gold/40 flex flex-col justify-between shadow-2xl">
              <div>
                {/* Big Impressive Portrait Showcase */}
                <div className="relative h-80 sm:h-96 w-full overflow-hidden rounded-2xl mb-6 bg-gradient-to-b from-river-surface to-river-abyss border border-molten-gold/30 shadow-inner">
                  {/* Underneath Monogram Fallback */}
                  <div className="absolute inset-0 h-full w-full flex flex-col items-center justify-center p-6 text-center">
                    <div className="h-28 w-28 rounded-full border-2 border-molten-gold/50 bg-molten-gold/10 flex items-center justify-center mb-4 shadow-lg group-hover:scale-105 transition-transform duration-500">
                      <span className="font-cinzel text-3xl font-black text-champagne">{secretaryInitials}</span>
                    </div>
                    <span className="font-cinzel text-2xl font-black text-champagne">{secretary.name}</span>
                    <span className="text-xs font-mono font-bold uppercase tracking-widest text-molten-gold mt-1">{secretary.role}</span>
                  </div>

                  {/* Photo Layer */}
                  {secretaryPhoto && (
                    <img
                      src={secretaryPhoto}
                      alt={secretary.name}
                      className="absolute inset-0 h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-700 z-[1]"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-black/30 pointer-events-none z-[2]" />
                  <div className="absolute top-3 left-3 z-10">
                    <span className="rounded-full bg-black/75 backdrop-blur-md border border-molten-gold/40 px-3 py-1 text-[9px] font-mono font-bold tracking-widest text-champagne uppercase shadow-sm">
                      Secretariat Lead
                    </span>
                  </div>
                  {secretaryPhoto && (
                    <div className="absolute bottom-3 left-3 right-3 z-10">
                      <p className="font-cinzel text-lg font-bold text-white drop-shadow">{secretary.name}</p>
                      <p className="text-[11px] font-mono text-molten-gold">{secretary.role}</p>
                    </div>
                  )}
                </div>

                <h3 className="font-cinzel text-2xl font-bold text-champagne group-hover:text-molten-gold transition-colors">
                  {secretary.name}
                </h3>
                <p className="text-sm font-semibold text-molten-gold mt-0.5">
                  {secretary.role}
                </p>
                <p className="text-xs text-steel-dim font-mono mt-0.5">
                  {secretary.department || 'Executive Student Committee Lead'}
                </p>
                <p className="mt-4 text-xs text-steel leading-relaxed font-light">
                  Head of student leadership presiding over all 12 verticals, race fixtures, pontoon staging, and festival execution.
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-molten-gold/15 flex items-center justify-between">
                {secretary.email ? (
                  <a
                    href={`mailto:${secretary.email}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-river-surface px-3.5 py-2 text-xs text-champagne font-mono hover:bg-molten-gold hover:text-obsidian transition-colors truncate max-w-[220px]"
                  >
                    <Mail size={13} className="shrink-0" />
                    <span className="truncate">{secretary.email}</span>
                  </a>
                ) : (
                  <span className="text-xs font-mono text-champagne">Student Secretariat</span>
                )}
                <span className="text-[10px] font-mono text-steel-dim">Secretary</span>
              </div>
            </div>

            {/* 3. Regatta Chief Coordinator */}
            <div className="card-prestige group rounded-3xl p-6 sm:p-7 relative overflow-hidden border-2 border-molten-gold/40 flex flex-col justify-between shadow-2xl">
              <div>
                {/* Big Impressive Portrait Showcase */}
                <div className="relative h-80 sm:h-96 w-full overflow-hidden rounded-2xl mb-6 bg-gradient-to-b from-river-surface via-river-abyss to-obsidian border border-molten-gold/30 shadow-inner">
                  {/* Underneath Monogram Fallback */}
                  <div className="absolute inset-0 h-full w-full flex flex-col items-center justify-center p-6 text-center">
                    <div className="h-28 w-28 rounded-full border-2 border-molten-gold/50 bg-molten-gold/10 flex items-center justify-center mb-4 shadow-lg group-hover:scale-105 transition-transform duration-500">
                      <Users className="text-water-cyan" size={48} />
                    </div>
                    <span className="font-cinzel text-2xl font-black text-champagne">
                      {coordinator.name}
                    </span>
                    <span className="text-xs font-mono font-bold uppercase tracking-widest text-water-cyan mt-1">
                      {coordinator.role}
                    </span>
                    <span className="text-[11px] text-steel-dim font-mono mt-1">
                      {coordinator.department || 'Central River Operations'}
                    </span>
                  </div>

                  {/* Photo Layer */}
                  {coordinatorPhoto && (
                    <img
                      src={coordinatorPhoto}
                      alt={coordinator.name}
                      className="absolute inset-0 h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-700 z-[1]"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-black/30 pointer-events-none z-[2]" />
                  <div className="absolute top-3 left-3 z-10">
                    <span className="rounded-full bg-black/75 backdrop-blur-md border border-molten-gold/40 px-3 py-1 text-[9px] font-mono font-bold tracking-widest text-champagne uppercase shadow-sm">
                      Chief Coordinator
                    </span>
                  </div>
                  {coordinatorPhoto && (
                    <div className="absolute bottom-3 left-3 right-3 z-10">
                      <p className="font-cinzel text-lg font-bold text-white drop-shadow">{coordinator.name}</p>
                      <p className="text-[11px] font-mono text-molten-gold">{coordinator.role}</p>
                    </div>
                  )}
                </div>

                <h3 className="font-cinzel text-2xl font-bold text-champagne group-hover:text-molten-gold transition-colors">
                  {coordinator.name}
                </h3>
                <p className="text-sm font-semibold text-molten-gold mt-0.5">
                  {coordinator.role}
                </p>
                <p className="text-xs text-steel-dim font-mono mt-0.5">
                  {coordinator.department || 'Venue & Fleet Synchronization'}
                </p>
                <p className="mt-4 text-xs text-steel leading-relaxed font-light">
                  Synchronizing on-water boat fleet movements, safety escorts, pontoon staging, and festival crowd flows across the 500m arena.
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-molten-gold/15 flex items-center justify-between">
                {coordinator.email ? (
                  <a
                    href={`mailto:${coordinator.email}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-river-surface px-3.5 py-2 text-xs text-champagne font-mono hover:bg-molten-gold hover:text-obsidian transition-colors truncate max-w-[220px]"
                  >
                    <Mail size={13} className="shrink-0" />
                    <span className="truncate">{coordinator.email}</span>
                  </a>
                ) : (
                  <span className="text-xs font-mono text-champagne">
                    Chief Operations Vertical
                  </span>
                )}
                <span className="text-[10px] font-mono text-steel-dim">Coordinator</span>
              </div>
            </div>
          </div>
        </div>

        {/* Search & Dynamic Department Filter Bar */}
        <div className="mb-12 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-molten-gold/15 pb-6">
          {/* Department Tabs */}
          <div className="flex flex-wrap gap-2 justify-center md:justify-start">
            {departments.map((dept) => (
              <button
                key={dept.id}
                onClick={() => setSelectedDept(dept.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all ${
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

        {/* Member Cards Grid: Exactly 3 Heads Per Line with BIG Portrait Photos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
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
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: (i % 6) * 0.04 }}
              >
                <TiltCard
                  maxTilt={4.5}
                  className="card-prestige group relative flex h-full flex-col justify-between rounded-3xl border border-molten-gold/25 bg-gradient-to-b from-river-abyss via-river-surface/40 to-river-abyss p-6 shadow-xl transition-all hover:border-molten-gold/60 hover:shadow-[0_0_35px_rgba(212,175,55,0.18)]"
                >
                <div>
                  {/* Big Impressive Portrait Frame */}
                  <div className="relative h-72 sm:h-80 w-full overflow-hidden rounded-2xl mb-5 bg-gradient-to-b from-river-surface to-river-abyss border border-molten-gold/30 shadow-inner">
                    {/* Fallback Initials Monogram always present */}
                    <div className="absolute inset-0 h-full w-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-river-surface/80 to-river-abyss">
                      <div className="h-24 w-24 rounded-2xl border-2 border-molten-gold/40 bg-molten-gold/10 flex items-center justify-center mb-3 shadow-md group-hover:scale-110 transition-transform duration-500">
                        <span className="font-cinzel text-3xl font-black text-champagne">
                          {initials}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-molten-gold/80">
                        COEP Boat Club
                      </span>
                    </div>

                    {/* Live Image on top */}
                    {photoSrc && (
                      <img
                        src={photoSrc}
                        alt={member.name}
                        className="absolute inset-0 h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-700 z-[1]"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-black/25 pointer-events-none" />

                    {/* Department Tag Pill Floating on Photo */}
                    <div className="absolute top-3 left-3 z-10">
                      <span className="rounded-full bg-black/75 backdrop-blur-md border border-molten-gold/40 px-3 py-1 text-[9px] font-mono font-bold tracking-widest text-molten-gold uppercase shadow-sm">
                        {member.department}
                      </span>
                    </div>

                    {/* Display Order Badge */}
                    <div className="absolute top-3 right-3 z-10">
                      <span className="font-mono text-[10px] px-2.5 py-0.5 rounded-full bg-black/65 backdrop-blur-md text-champagne border border-white/15 shadow-sm">
                        #{member.display_order}
                      </span>
                    </div>

                    {/* Floating Name Overlay at Bottom of Photo */}
                    <div className="absolute bottom-3 left-3 right-3 z-10">
                      <h4 className="font-cinzel text-lg font-bold text-white drop-shadow-md truncate">
                        {member.name}
                      </h4>
                      <p className="text-xs font-semibold text-amber-200/90 drop-shadow line-clamp-1">
                        {member.role}
                      </p>
                    </div>
                  </div>

                  {/* Title & Designation below photo */}
                  <h3 className="font-cinzel text-xl font-bold text-champagne group-hover:text-molten-gold transition-colors truncate">
                    {member.name}
                  </h3>
                  <p className="mt-1 text-xs text-molten-gold font-medium line-clamp-1">
                    {member.role}
                  </p>
                  <p className="text-[11px] text-steel-dim font-mono mt-0.5">
                    {member.department}
                  </p>
                </div>

                {/* Contact Icons & Email */}
                <div className="mt-6 pt-4 border-t border-river-mist/30 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    {member.email && (
                      <a
                        href={`mailto:${member.email}`}
                        className="flex h-8 w-8 items-center justify-center rounded-xl bg-river-surface text-steel hover:bg-molten-gold hover:text-obsidian transition-colors shadow-sm"
                        title={`Email ${member.name}`}
                      >
                        <Mail size={14} />
                      </a>
                    )}
                    {member.instagram && (
                      <a
                        href={member.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-8 w-8 items-center justify-center rounded-xl bg-river-surface text-steel hover:bg-molten-gold hover:text-obsidian transition-colors shadow-sm"
                        title="Instagram"
                      >
                        <Instagram size={14} />
                      </a>
                    )}
                    {member.linkedin && (
                      <a
                        href={member.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-8 w-8 items-center justify-center rounded-xl bg-river-surface text-steel hover:bg-molten-gold hover:text-obsidian transition-colors shadow-sm"
                        title="LinkedIn"
                      >
                        <Linkedin size={14} />
                      </a>
                    )}
                  </div>
                  {member.email ? (
                    <span className="text-[11px] font-mono text-steel-dim truncate max-w-[150px]">
                      {member.email.split('@')[0]}
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono text-steel-dim">Committee Head</span>
                  )}
                </div>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </PageWrapper>
  );
}

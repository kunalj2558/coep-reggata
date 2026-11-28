import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Mail, Instagram, Shield, Users, Linkedin } from 'lucide-react';
import PageWrapper from '@/components/ui/PageWrapper';
import SectionHeader from '@/components/ui/SectionHeader';
import { COMMITTEE_MEMBERS } from '@/data/regattaData';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

interface DepartmentItem {
  id: string;
  name: string;
  description?: string;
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
  display_order?: number;
}

const DEFAULT_DEPARTMENTS: DepartmentItem[] = [
  { id: 'All', name: 'Full Committee', display_order: 0 },
  { id: 'leadership', name: 'Executive Leadership', display_order: 1 },
  { id: 'web-tech', name: 'Web & Technology Operations', display_order: 2 },
  { id: 'accounts', name: 'Finance & Documentation', display_order: 3 },
  { id: 'design', name: 'Creative & Visual Design', display_order: 4 },
  { id: 'esm', name: 'Equipment & Safety (ESM)', display_order: 5 },
  { id: 'infra', name: 'Infrastructure & Venue', display_order: 6 },
  { id: 'vfx', name: 'VFX & Media Arts', display_order: 7 },
  { id: 'media', name: 'Media & PR', display_order: 8 },
  { id: 'sponsorship', name: 'Sponsorship', display_order: 9 },
  { id: 'safety', name: 'Safety & Security', display_order: 10 },
];

export default function TeamPage() {
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [departments, setDepartments] = useState<DepartmentItem[]>(DEFAULT_DEPARTMENTS);
  const [members, setMembers] = useState<TeamMemberItem[]>(COMMITTEE_MEMBERS);

  useEffect(() => {
    async function loadDynamicTeam() {
      if (!isSupabaseConfigured) return;
      try {
        // 1. Fetch dynamic departments in exact order set by Admin
        const { data: deptData } = await supabase
          .from('departments')
          .select('*')
          .order('display_order', { ascending: true });

        if (deptData && deptData.length > 0) {
          setDepartments([
            { id: 'All', name: 'Full Committee', display_order: 0 },
            ...deptData,
          ]);
        }

        // 2. Fetch published members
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
            department: m.department_name,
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

        {/* Executive Faculty & Secretarial Spotlight */}
        <div className="mb-16 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {/* Dr. S.M. Navghare (Regatta Incharge) */}
          <div className="card-prestige rounded-3xl p-6 sm:p-8 md:col-span-1 relative overflow-hidden border-2 border-molten-gold/40">
            <div className="flex items-center justify-between mb-4">
              <span className="rounded-full bg-molten-gold/20 border border-molten-gold/40 px-3 py-1 text-[9px] font-mono font-bold tracking-widest text-champagne uppercase">
                Faculty Governance
              </span>
              <Shield className="text-molten-gold" size={20} />
            </div>
            <h3 className="font-cinzel text-2xl font-bold text-gold-foil">
              Dr. S.M. Navghare
            </h3>
            <p className="text-xs font-semibold text-molten-gold mt-1">
              Regatta Incharge
            </p>
            <p className="text-xs text-steel-dim font-mono mt-0.5">
              Department of Applied Mechanics, COEP Tech
            </p>
            <p className="mt-4 text-xs text-steel leading-relaxed font-light">
              &ldquo;The 99th Regatta represents the culmination of a century of student discipline, river stewardship, and unyielding collegiate spirit.&rdquo;
            </p>
            <div className="mt-6 pt-4 border-t border-molten-gold/20 flex items-center gap-2">
              <a
                href="mailto:smn.appmech@coeptech.ac.in"
                className="inline-flex items-center gap-1.5 rounded-lg bg-molten-gold/15 px-3 py-1.5 text-xs text-champagne font-mono hover:bg-molten-gold hover:text-obsidian transition-colors"
              >
                <Mail size={13} />
                <span>smn.appmech@coeptech.ac.in</span>
              </a>
            </div>
          </div>

          {/* Yuvraj Fulsoundar (Regatta Secretary) */}
          <div className="card-prestige rounded-3xl p-6 sm:p-8 relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <span className="rounded-full bg-molten-gold/15 border border-molten-gold/30 px-3 py-1 text-[9px] font-mono font-bold tracking-widest text-champagne uppercase">
                Student Secretariat
              </span>
              <Users className="text-champagne" size={20} />
            </div>
            <h3 className="font-cinzel text-xl font-bold text-champagne">
              Yuvraj Fulsoundar
            </h3>
            <p className="text-xs font-semibold text-molten-gold mt-1">
              Regatta Secretary
            </p>
            <p className="text-xs text-steel-dim font-mono mt-0.5">
              Executive Committee Lead • 99th Edition
            </p>
            <p className="mt-4 text-xs text-steel leading-relaxed font-light">
              Leading the 16 student verticals and over 350 student volunteers who power every race heat, pontoon setup, and the sacred night show.
            </p>
            <div className="mt-6 pt-4 border-t border-molten-gold/15 flex items-center gap-3">
              <a
                href="mailto:fulsoundaryp23.elec@coeptech.ac.in"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-river-surface text-steel hover:bg-molten-gold hover:text-obsidian transition-colors"
                title="Email Secretary"
              >
                <Mail size={13} />
              </a>
              <a
                href="https://instagram.com/yuvrajfulsoundar"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-river-surface text-steel hover:bg-molten-gold hover:text-obsidian transition-colors"
                title="Instagram"
              >
                <Instagram size={13} />
              </a>
            </div>
          </div>

          {/* Mangesh Patil (Chief Coordinator) */}
          <div className="card-prestige rounded-3xl p-6 sm:p-8 relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <span className="rounded-full bg-molten-gold/15 border border-molten-gold/30 px-3 py-1 text-[9px] font-mono font-bold tracking-widest text-champagne uppercase">
                Chief Operations
              </span>
              <Users className="text-champagne" size={20} />
            </div>
            <h3 className="font-cinzel text-xl font-bold text-champagne">
              Mangesh Patil
            </h3>
            <p className="text-xs font-semibold text-molten-gold mt-1">
              Regatta Chief Coordinator
            </p>
            <p className="text-xs text-steel-dim font-mono mt-0.5">
              Operational & Venue Synchronization
            </p>
            <p className="mt-4 text-xs text-steel leading-relaxed font-light">
              Orchestrating river safety protocols, emergency rescue skiffs, pontoon anchoring, and synchronization across the 500m racing arena.
            </p>
            <div className="mt-6 pt-4 border-t border-molten-gold/15 flex items-center gap-3">
              <a
                href="mailto:patilmangeshguruling03@gmail.com"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-river-surface text-steel hover:bg-molten-gold hover:text-obsidian transition-colors"
                title="Email Coordinator"
              >
                <Mail size={13} />
              </a>
              <a
                href="https://instagram.com/mangeshpatil03"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-river-surface text-steel hover:bg-molten-gold hover:text-obsidian transition-colors"
                title="Instagram"
              >
                <Instagram size={13} />
              </a>
            </div>
          </div>
        </div>

        {/* Search & Dynamic Department Tabs */}
        <div className="mb-12 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-molten-gold/15 pb-8">
          {/* Department Tabs dynamically ordered by Admin */}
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
              placeholder="Search member or role..."
              className="w-full rounded-xl border border-molten-gold/20 bg-river-surface pl-9 pr-4 py-2 text-xs text-white placeholder-steel-dim focus:border-molten-gold focus:outline-none"
            />
          </div>
        </div>

        {/* Member Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredMembers.map((member, i) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: i * 0.03 }}
              whileHover={{ y: -5 }}
              className="group relative flex flex-col justify-between rounded-2xl border border-molten-gold/20 bg-gradient-to-b from-river-abyss to-river-surface/50 p-6 shadow-md transition-all hover:border-molten-gold/50 hover:shadow-[0_0_25px_rgba(212,175,55,0.1)]"
            >
              <div>
                {/* Department Tag */}
                <span className="text-[9px] font-bold uppercase tracking-widest text-molten-gold block mb-3">
                  {member.department}
                </span>

                {/* Name */}
                <h3 className="font-cinzel text-lg font-bold text-champagne group-hover:text-molten-gold transition-colors">
                  {member.name}
                </h3>

                {/* Role */}
                <p className="mt-1 text-xs text-steel font-light">
                  {member.role}
                </p>
              </div>

              {/* Contact Icons */}
              <div className="mt-6 pt-4 border-t border-river-mist/30 flex items-center gap-3">
                {member.email && (
                  <a
                    href={`mailto:${member.email}`}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-river-surface text-steel hover:bg-molten-gold hover:text-obsidian transition-colors"
                    title={`Email ${member.name}`}
                  >
                    <Mail size={13} />
                  </a>
                )}
                {member.instagram && (
                  <a
                    href={member.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-river-surface text-steel hover:bg-molten-gold hover:text-obsidian transition-colors"
                    title="Instagram Profile"
                  >
                    <Instagram size={13} />
                  </a>
                )}
                {member.linkedin && (
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-river-surface text-steel hover:bg-molten-gold hover:text-obsidian transition-colors"
                    title="LinkedIn Profile"
                  >
                    <Linkedin size={13} />
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </PageWrapper>
  );
}

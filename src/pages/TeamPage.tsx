import React, { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Mail, Search, User } from 'lucide-react';
import PageWrapper from '@/components/ui/PageWrapper';
import SectionHeader from '@/components/ui/SectionHeader';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { COMMITTEE_MEMBERS } from '@/data/regattaData';
import { useTheme } from '@/context/ThemeContext';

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
  if (url.startsWith('data:image/')) return url;

  const driveMatch = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([a-zA-Z0-9_-]+)/);
  if (driveMatch && driveMatch[1]) {
    return `https://lh3.googleusercontent.com/d/${driveMatch[1]}`;
  }
  return url;
}

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3.5 w-3.5"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3.5 w-3.5"
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function ImmersiveMemberCard({
  member,
  index,
  isLight,
  badgeLabel,
}: {
  member: TeamMemberItem;
  index: number;
  isLight: boolean;
  badgeLabel?: string;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const [hovered, setHovered] = useState(false);
  const [glowPos, setGlowPos] = useState({ x: 50, y: 50 });

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth spring physics matching regatta-demo card motion
  const springConfig = { stiffness: 260, damping: 20, mass: 0.6 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-10, 10]), springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
    setGlowPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  const handleMouseLeave = () => {
    setHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  const photoSrc = formatPhotoUrl(member.image);
  const hasLinks = Boolean(member.email || member.instagram || member.linkedin);
  const mailHref = member.email
    ? member.email.startsWith('mailto:')
      ? member.email
      : `mailto:${member.email}`
    : undefined;

  return (
    <div style={{ perspective: 950 }} className="w-full h-full">
      <motion.article
        ref={cardRef}
        onMouseEnter={() => setHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, delay: Math.min(index * 0.03, 0.2) }}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        whileHover={{ y: -8, scale: 1.02 }}
        className={`relative group h-full rounded-2xl sm:rounded-[28px] p-2.5 sm:p-3.5 flex flex-col justify-between transition-shadow duration-300 will-change-transform border ${
          isLight
            ? 'bg-[#F4F3EF] border-black/10 shadow-[0_8px_24px_rgba(10,10,10,0.06)] hover:shadow-[0_24px_48px_rgba(10,10,10,0.16)] hover:border-[#FF4D00]/35'
            : 'bg-river-surface border-white/10 shadow-[0_10px_28px_rgba(0,0,0,0.45)] hover:shadow-[0_24px_48px_rgba(0,0,0,0.7)] hover:border-[#FF4D00]/45'
        }`}
      >
        {/* Cursor-following spotlight sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl sm:rounded-[28px] transition-opacity duration-300"
          style={{
            opacity: hovered ? 1 : 0,
            background: `radial-gradient(240px circle at ${glowPos.x}% ${glowPos.y}%, rgba(255, 77, 0, 0.11), rgba(184, 134, 59, 0.06) 45%, transparent 75%)`,
          }}
        />

        <div className="relative z-10">
          {/* Portrait Frame */}
          <div
            className={`relative aspect-square sm:aspect-[4/5] w-full overflow-hidden rounded-xl sm:rounded-[20px] border ${
              isLight
                ? 'bg-[#EAE7DF] border-black/6'
                : 'bg-river-abyss border-white/10'
            }`}
          >
            {/* Monogram Fallback */}
            <div
              className={`absolute inset-0 h-full w-full flex flex-col items-center justify-center gap-2 p-3 sm:p-4 text-center ${
                isLight
                  ? 'text-[#0A0A0A]/45 bg-gradient-to-b from-[#EAE7DF] to-[#DFDBD0]'
                  : 'text-steel bg-gradient-to-b from-river-surface to-river-abyss'
              }`}
            >
              <div
                className={`flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-full border shadow-inner ${
                  isLight
                    ? 'border-black/12 bg-[#F4F3EF] text-[#0A0A0A]/75'
                    : 'border-molten-gold/30 bg-river-abyss text-champagne'
                }`}
              >
                {photoSrc ? (
                  <User className="h-5 w-5 sm:h-6 sm:w-6 stroke-[1.5]" />
                ) : (
                  <span className="font-cinzel text-lg sm:text-2xl font-semibold">
                    {getInitials(member.name)}
                  </span>
                )}
              </div>
              {!photoSrc && (
                <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.16em] opacity-60">
                  COEP Boat Club
                </span>
              )}
            </div>

            {photoSrc && (
              <img
                src={photoSrc}
                alt={`${member.name} - ${member.role}`}
                loading="lazy"
                className="relative z-[1] h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            )}

            {badgeLabel && (
              <div className="absolute top-2.5 left-2.5 z-[2]">
                <span className="rounded-full bg-[#0A0A0A]/80 backdrop-blur-md px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.14em] !text-[#FAF6EE] border border-white/15">
                  {badgeLabel}
                </span>
              </div>
            )}
          </div>

          {/* Untruncated Post & Name */}
          <div className="pt-2.5 sm:pt-4 px-1 sm:px-1.5 space-y-0.5 sm:space-y-1">
            <p className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.16em] text-[#FF4D00] leading-snug">
              {badgeLabel ? member.role : member.department}
            </p>
            <h3
              className={`font-cinzel text-lg sm:text-2xl font-semibold leading-tight ${
                isLight ? 'text-[#0A0A0A]' : 'text-champagne'
              }`}
            >
              {member.name}
            </h3>
            {!badgeLabel && member.role && (
              <p className="text-[11px] sm:text-xs text-steel leading-snug">
                {member.role}
              </p>
            )}
          </div>
        </div>

        {/* Embedded Circular Contact / Social Icons */}
        <div className="relative z-10 pt-2.5 sm:pt-3.5 px-1 sm:px-1.5 pb-0.5 sm:pb-1 flex items-center gap-1.5 sm:gap-2">
          {mailHref && (
            <a
              href={mailHref}
              aria-label={`Email ${member.name}`}
              title={`Email ${member.name}`}
              className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border transition-colors ${
                isLight
                  ? 'border-black/15 bg-white/70 text-[#0A0A0A]/75 hover:bg-[#0A0A0A] hover:text-[#F4F3EF] hover:border-[#0A0A0A]'
                  : 'border-white/15 bg-river-abyss text-champagne hover:bg-molten-gold hover:text-obsidian hover:border-molten-gold'
              }`}
            >
              <Mail className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            </a>
          )}
          {member.instagram && (
            <a
              href={member.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${member.name} on Instagram`}
              title={`${member.name} on Instagram`}
              className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border transition-colors ${
                isLight
                  ? 'border-black/15 bg-white/70 text-[#0A0A0A]/75 hover:bg-[#FF4D00] hover:text-white hover:border-[#FF4D00]'
                  : 'border-white/15 bg-river-abyss text-champagne hover:bg-[#FF4D00] hover:text-white hover:border-[#FF4D00]'
              }`}
            >
              <InstagramIcon />
            </a>
          )}
          {member.linkedin && (
            <a
              href={member.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${member.name} on LinkedIn`}
              title={`${member.name} on LinkedIn`}
              className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border transition-colors ${
                isLight
                  ? 'border-black/15 bg-white/70 text-[#0A0A0A]/75 hover:bg-[#0A0A0A] hover:text-[#F4F3EF] hover:border-[#0A0A0A]'
                  : 'border-white/15 bg-river-abyss text-champagne hover:bg-molten-gold hover:text-obsidian hover:border-molten-gold'
              }`}
            >
              <LinkedInIcon />
            </a>
          )}
          {!hasLinks && (
            <div className="flex items-center gap-1.5 sm:gap-2 opacity-30" aria-label="Contact links pending">
              <span
                className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border ${
                  isLight ? 'border-black/15 text-[#0A0A0A]' : 'border-white/15 text-steel'
                }`}
              >
                <Mail className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              </span>
              <span
                className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border ${
                  isLight ? 'border-black/15 text-[#0A0A0A]' : 'border-white/15 text-steel'
                }`}
              >
                <InstagramIcon />
              </span>
              <span
                className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border ${
                  isLight ? 'border-black/15 text-[#0A0A0A]' : 'border-white/15 text-steel'
                }`}
              >
                <LinkedInIcon />
              </span>
            </div>
          )}
        </div>
      </motion.article>
    </div>
  );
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
  const { theme } = useTheme();
  const isLight = theme === 'light';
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

        const { data: memberData } = await supabase
          .from('team_members')
          .select('*')
          .eq('status', 'published')
          .order('display_order', { ascending: true });

        if (memberData && memberData.length > 0) {
          // Merge static enrichment (photos/social links) when Supabase fields are empty
          const staticById = new Map(COMMITTEE_MEMBERS.map((m) => [m.id, m]));
          const mapped: TeamMemberItem[] = memberData.map((m: any) => {
            const fallback = staticById.get(m.id);
            return {
              id: m.id,
              name: m.name,
              role: m.role,
              departmentId: m.department_id || 'leadership',
              department: m.department_name || 'Committee',
              email: m.email || fallback?.email,
              instagram: m.instagram || fallback?.instagram,
              linkedin: m.linkedin || fallback?.linkedin,
              image: m.image || fallback?.image,
              display_order: m.display_order,
            };
          });
          setMembers(mapped);
        }
      } catch (err) {
        console.error('Failed to load dynamic team:', err);
      }
    }
    loadDynamicTeam();
  }, []);

  const incharge = members.find(
    (m) =>
      m.id === 'ri' ||
      m.role.toLowerCase().includes('incharge') ||
      m.role.toLowerCase().includes('faculty')
  ) || {
    id: 'ri',
    name: 'Dr. Satish Kumbhar',
    role: 'Regatta Incharge',
    department: 'Applied Mechanics Department - COEP Tech',
    departmentId: 'leadership',
    email: 'incharge.regatta@coeptech.ac.in',
    image: '/team/ri.png',
    display_order: 1,
  };

  const secretary = members.find(
    (m) => m.id === 'rs' || m.role.toLowerCase().includes('secretary')
  ) || {
    id: 'rs',
    name: 'Sanket Khedkar',
    role: 'Regatta Secretary',
    department: 'Executive Student Committee Lead',
    departmentId: 'leadership',
    email: 'sanketkhedkar9767@gmail.com',
    image: '/team/sanket-khedkar.jpg',
    display_order: 2,
  };

  const coordinator = members.find(
    (m) => m.id === 'rcc' || m.role.toLowerCase().includes('coordinator')
  ) || {
    id: 'rcc',
    name: 'Utkarsh More',
    role: 'Regatta Chief Coordinator',
    department: 'Central River Operations',
    departmentId: 'leadership',
    email: '',
    image: '/team/utkarsh-more.jpg',
    display_order: 3,
  };

  const execIds = new Set([incharge.id, secretary.id, coordinator.id, 'ri', 'rs', 'rcc']);

  const filteredMembers = members
    .filter((m) => {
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
      const aIsKunal = a.id === 'wt1' || a.name.toLowerCase().includes('kunal');
      const bIsKunal = b.id === 'wt1' || b.name.toLowerCase().includes('kunal');
      if (aIsKunal && !bIsKunal) return -1;
      if (!aIsKunal && bIsKunal) return 1;
      return (a.display_order || 0) - (b.display_order || 0);
    });

  return (
    <PageWrapper className="min-h-screen bg-obsidian px-4 sm:px-6 pt-28 sm:pt-32 pb-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          kicker="COEP Technological University"
          title="The 99th Core"
          subtitle="The faculty incharge, student secretary, coordinators, and portfolio leads carrying the legacy of COEP Boat Club into its 99th edition."
        />

        {/* Executive Core Leadership */}
        <div className="mb-16">
          <div className="flex items-center gap-4 mb-6">
            <h3 className="font-mono text-xs sm:text-sm uppercase tracking-[0.2em] text-[#FF4D00] font-bold">
              Executive Leadership
            </h3>
            <div className="h-px flex-1 bg-river-mist" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <ImmersiveMemberCard
              member={incharge}
              index={0}
              isLight={isLight}
              badgeLabel="Faculty Incharge"
            />
            <ImmersiveMemberCard
              member={secretary}
              index={1}
              isLight={isLight}
              badgeLabel="Secretariat Lead"
            />
            <ImmersiveMemberCard
              member={coordinator}
              index={2}
              isLight={isLight}
              badgeLabel="Chief Coordinator"
            />
          </div>
        </div>

        {/* Search & Dynamic Department Filter Bar */}
        <div className="mb-10 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-river-mist/60 pb-6">
          <div className="flex flex-wrap gap-2 justify-center md:justify-start">
            {departments.map((dept) => (
              <button
                key={dept.id}
                onClick={() => setSelectedDept(dept.id)}
                className={`rounded-lg px-3.5 py-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider transition-all ${
                  selectedDept === dept.id
                    ? 'btn-heritage-primary shadow-sm'
                    : 'border border-river-mist text-steel hover:border-molten-gold hover:text-steel-light bg-river-surface/60'
                }`}
              >
                {dept.name}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-steel-dim" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search member or head..."
              className="w-full rounded-lg border border-river-mist bg-river-surface pl-9 pr-4 py-2 text-xs text-steel-light placeholder-steel-dim focus:border-molten-gold focus:outline-none"
            />
          </div>
        </div>

        {/* Committee Portfolio Grid (2-col mobile, 3-col tablet, 4-col desktop — matching regatta-demo) */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {filteredMembers.map((member, idx) => (
            <ImmersiveMemberCard
              key={member.id}
              member={member}
              index={idx}
              isLight={isLight}
            />
          ))}
        </div>
      </div>
    </PageWrapper>
  );
}

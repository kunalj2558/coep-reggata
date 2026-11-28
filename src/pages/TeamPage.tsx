import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Mail, Instagram, Shield, Users } from 'lucide-react';
import PageWrapper from '@/components/ui/PageWrapper';
import SectionHeader from '@/components/ui/SectionHeader';
import { COMMITTEE_MEMBERS } from '@/data/regattaData';

export default function TeamPage() {
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const departments = [
    { id: 'All', name: 'Full Committee' },
    { id: 'leadership', name: 'Executive Leadership' },
    { id: 'events', name: 'Events & Water Races' },
    { id: 'safety', name: 'Safety & River Rescue' },
    { id: 'design', name: 'Design & Visuals' },
    { id: 'esm', name: 'Equipment & Safety (ESM)' },
    { id: 'infra', name: 'Infrastructure & Venue' },
    { id: 'vfx', name: 'VFX & Media Arts' },
    { id: 'media', name: 'Media & PR' },
    { id: 'sponsorship', name: 'Sponsorship' },
    { id: 'alumni', name: 'Alumni Outreach' },
    { id: 'purchase', name: 'Purchase & Logistics' },
    { id: 'refreshment', name: 'Hospitality' },
  ];

  const filteredMembers = COMMITTEE_MEMBERS.filter((m) => {
    const matchesDept = selectedDept === 'All' || m.departmentId === selectedDept;
    const matchesSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.department.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDept && matchesSearch;
  });

  return (
    <PageWrapper className="min-h-screen bg-obsidian px-6 pt-32 pb-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          kicker="The 99th Core Committee"
          title="Student Leadership & Verticals"
          subtitle="Meet the student leaders and faculty across 16 functional verticals driving India's oldest college festival."
        />

        {/* Search & Department Filters */}
        <div className="mb-12 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-molten-gold/15 pb-8">
          {/* Department Tabs */}
          <div className="flex flex-wrap gap-2 justify-center md:justify-start">
            {departments.slice(0, 7).map((dept) => (
              <button
                key={dept.id}
                onClick={() => setSelectedDept(dept.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all ${
                  selectedDept === dept.id
                    ? 'bg-molten-gold text-obsidian shadow'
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
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </PageWrapper>
  );
}

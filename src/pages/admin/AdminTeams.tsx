import React, { useState, useEffect } from 'react';
import { 
  Plus, Trash2, Edit3, ArrowUp, ArrowDown, CheckCircle2, User, Mail, 
  Instagram, Linkedin, Eye, EyeOff, Save, X, Layers, Users, Upload, Image as ImageIcon, RefreshCw 
} from 'lucide-react';
import Button from '@/components/ui/Button';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { COMMITTEE_MEMBERS } from '@/data/regattaData';
import { CommitteeMember } from '@/types';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { formatPhotoUrl } from '../TeamPage';
import { compressImageFile, compressDataUrl } from '@/lib/imageCompression';

interface DepartmentItem {
  id: string;
  name: string;
  description?: string;
  display_order: number;
}

interface TeamMemberRecord {
  id: string;
  name: string;
  role: string;
  department_id: string;
  department_name: string;
  image?: string;
  bio?: string;
  email?: string;
  phone?: string;
  instagram?: string;
  linkedin?: string;
  other_url?: string;
  display_order: number;
  status: 'published' | 'draft';
}

const DEFAULT_DEPARTMENTS: DepartmentItem[] = [
  { id: 'leadership', name: 'Secretariat & Executive Leadership', description: 'Core administration, Incharge, Secretary, and Chief Coordinator', display_order: 1 },
  { id: 'web-tech', name: 'Web & Technology Operations', description: 'Web platform, live scoring, CMS, and cloud architecture', display_order: 2 },
  { id: 'events', name: 'Events & Water Races', description: 'Racing fixtures, heats, and competitive fixtures', display_order: 3 },
  { id: 'sponsorship', name: 'Sponsorship & Partnerships', description: 'Corporate alliances, sponsor tiers, and hospitality', display_order: 4 },
  { id: 'accounts', name: 'Finance & Documentation', description: 'Budgeting, financial records, and archival audit', display_order: 5 },
  { id: 'infra', name: 'Infrastructure & River Staging', description: 'Pontoons, river staging, and spectator enclosures', display_order: 6 },
  { id: 'esm', name: 'Equipment & Fleet Safety (ESM)', description: 'Boat maintenance, fleet inspection, and river safety', display_order: 7 },
  { id: 'design-vfx', name: 'Creative Design & VFX', description: 'Visual branding, graphics, lighting, and stage visuals', display_order: 8 },
  { id: 'media', name: 'Media & Public Relations', description: 'Press dispatches, social channels, and broadcast', display_order: 9 },
  { id: 'refreshment', name: 'Hospitality & Refreshments', description: 'Catering, crew nutrition, and guest hospitality', display_order: 10 },
  { id: 'purchase', name: 'Purchase & Procurement', description: 'Material procurement, race day essentials, and logistics', display_order: 11 },
  { id: 'aog', name: 'Alumni & Outreach (AOG)', description: 'Alumni guild relationships and centenary networks', display_order: 12 },
];

const DEFAULT_MEMBERS: TeamMemberRecord[] = COMMITTEE_MEMBERS.map((m, idx) => ({
  id: m.id,
  name: m.name,
  role: m.role,
  department_id: m.departmentId || 'leadership',
  department_name: m.department,
  image: m.image || '',
  bio: '',
  email: m.email || '',
  phone: '',
  instagram: m.instagram || '',
  linkedin: m.linkedin || '',
  other_url: '',
  display_order: idx + 1,
  status: 'published',
}));

export default function AdminTeams() {
  const [activeTab, setActiveTab] = useState<'members' | 'departments'>('members');
  const [departments, setDepartments] = useState<DepartmentItem[]>(DEFAULT_DEPARTMENTS);
  const [members, setMembers] = useState<TeamMemberRecord[]>(DEFAULT_MEMBERS);
  const [loading, setLoading] = useState(true);
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('ALL');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Modals
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [isEditingMember, setIsEditingMember] = useState(false);
  const [memberForm, setMemberForm] = useState<TeamMemberRecord>({
    id: '',
    name: '',
    role: '',
    department_id: 'leadership',
    department_name: 'Secretariat & Executive Leadership',
    image: '',
    bio: '',
    email: '',
    phone: '',
    instagram: '',
    linkedin: '',
    other_url: '',
    display_order: 1,
    status: 'published',
  });

  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  const [deptForm, setDeptForm] = useState<DepartmentItem>({
    id: '',
    name: '',
    description: '',
    display_order: 1,
  });

  const { logAuditAction } = useAdminAuth();

  async function loadTeamData() {
    setLoading(true);
    try {
      if (isSupabaseConfigured) {
        // 1. Departments
        const { data: deptData } = await supabase
          .from('departments')
          .select('*')
          .order('display_order', { ascending: true });

        if (deptData && deptData.length > 0) {
          setDepartments(deptData);
        }

        // 2. Members
        const { data: memberData } = await supabase
          .from('team_members')
          .select('*')
          .order('display_order', { ascending: true });

        if (memberData && memberData.length > 0) {
          setMembers(memberData);
        }
      }
    } catch (err) {
      console.error('Failed to load team data from Supabase:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTeamData();
  }, []);

  // Department Reordering: Move up or down
  const moveDepartment = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= departments.length) return;

    const updated = [...departments];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);

    // Re-assign display_order
    const reordered = updated.map((d, i) => ({ ...d, display_order: i + 1 }));
    setDepartments(reordered);

    if (isSupabaseConfigured) {
      for (const d of reordered) {
        await supabase.from('departments').update({ display_order: d.display_order }).eq('id', d.id);
      }
      await logAuditAction('REORDER', 'DEPARTMENTS', undefined, { reordered: reordered.map((d) => d.name) });
    }

    setFeedback(`Department order updated: "${moved.name}" moved ${direction}.`);
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleSaveDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptForm.name) return;

    const deptId = deptForm.id || deptForm.name.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const payload: DepartmentItem = {
      ...deptForm,
      id: deptId,
      display_order: deptForm.display_order || departments.length + 1,
    };

    if (isSupabaseConfigured) {
      await supabase.from('departments').upsert(payload);
      await logAuditAction('UPSERT', 'DEPARTMENT', deptId, { name: payload.name });
    }

    setDepartments((prev) => {
      const exists = prev.some((d) => d.id === deptId);
      if (exists) {
        return prev.map((d) => (d.id === deptId ? payload : d)).sort((a, b) => a.display_order - b.display_order);
      }
      return [...prev, payload].sort((a, b) => a.display_order - b.display_order);
    });

    setIsDeptModalOpen(false);
    setFeedback(`Department "${payload.name}" saved.`);
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleDeleteDepartment = async (id: string, name: string) => {
    const associatedMembers = members.filter((m) => m.department_id === id);
    if (associatedMembers.length > 0) {
      alert(`Cannot delete department "${name}". There are ${associatedMembers.length} team members assigned to it. Reassign or delete them first.`);
      return;
    }

    if (!confirm(`Are you sure you want to delete department "${name}"?`)) return;

    setDepartments((prev) => prev.filter((d) => d.id !== id));

    if (isSupabaseConfigured) {
      await supabase.from('departments').delete().eq('id', id);
      await logAuditAction('DELETE', 'DEPARTMENT', id, { name });
    }

    setFeedback(`Deleted department "${name}".`);
    setTimeout(() => setFeedback(null), 3000);
  };

  // Member CRUD
  const openCreateMemberModal = () => {
    setMemberForm({
      id: `m-${Date.now()}`,
      name: '',
      role: '',
      department_id: departments[0]?.id || 'leadership',
      department_name: departments[0]?.name || 'Executive Leadership',
      image: '',
      bio: '',
      email: '',
      phone: '',
      instagram: '',
      linkedin: '',
      other_url: '',
      display_order: members.length + 1,
      status: 'published',
    });
    setIsEditingMember(false);
    setIsMemberModalOpen(true);
  };

  const openEditMemberModal = (m: TeamMemberRecord) => {
    setMemberForm({ ...m });
    setIsEditingMember(true);
    setIsMemberModalOpen(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      // Auto-compress any photo upload to < 80KB optimized portrait JPEG
      const compressed = await compressImageFile(file, 800, 800, 0.82);
      setMemberForm((prev) => ({ ...prev, image: compressed }));
    } catch (err) {
      console.warn('Image compression fallback:', err);
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setMemberForm((prev) => ({ ...prev, image: reader.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberForm.name || !memberForm.role) return;

    setIsSaving(true);
    try {
      // 1. If image is a large base64 string, compress it to avoid Supabase 413 Payload Too Large
      let finalImage = memberForm.image;
      if (finalImage && finalImage.startsWith('data:image/')) {
        finalImage = await compressDataUrl(finalImage, 800, 800, 0.82);
      }

      // 2. Resolve department name and member ID
      const dept = departments.find((d) => d.id === memberForm.department_id);
      const memberId = memberForm.id || `tm_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const resolvedMember: TeamMemberRecord = {
        ...memberForm,
        id: memberId,
        image: finalImage,
        department_name: dept ? dept.name : memberForm.department_name,
      };

      if (isSupabaseConfigured) {
        const payload = {
          id: resolvedMember.id,
          name: resolvedMember.name,
          role: resolvedMember.role,
          department_id: resolvedMember.department_id,
          department_name: resolvedMember.department_name,
          image: resolvedMember.image,
          bio: resolvedMember.bio,
          email: resolvedMember.email,
          phone: resolvedMember.phone,
          instagram: resolvedMember.instagram,
          linkedin: resolvedMember.linkedin,
          other_url: resolvedMember.other_url,
          display_order: resolvedMember.display_order,
          status: resolvedMember.status,
        };

        const { error } = await supabase.from('team_members').upsert(payload);
        if (error) {
          console.error('Supabase team_members upsert error:', error);
          // If foreign key constraint on department_id fails, fallback with null department_id
          if (error.message?.includes('foreign key') || error.code === '23503') {
            await supabase.from('team_members').upsert({
              ...payload,
              department_id: null,
            });
          }
        }
        await logAuditAction('UPSERT', 'TEAM_MEMBER', resolvedMember.id, { name: resolvedMember.name });
      }

      setMembers((prev) => {
        const exists = prev.some((m) => m.id === resolvedMember.id);
        if (exists) {
          return prev.map((m) => (m.id === resolvedMember.id ? resolvedMember : m));
        }
        return [resolvedMember, ...prev];
      });

      setIsMemberModalOpen(false);
      setFeedback(`Team member "${resolvedMember.name}" saved successfully.`);
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      console.error('Failed to save team member:', err);
      // Fallback: update local state so admin is never locked out
      setMembers((prev) => {
        const exists = prev.some((m) => m.id === memberForm.id);
        if (exists) {
          return prev.map((m) => (m.id === memberForm.id ? memberForm : m));
        }
        return [memberForm, ...prev];
      });
      setIsMemberModalOpen(false);
      setFeedback(`Saved "${memberForm.name}" (${err?.message || 'Local mode'}).`);
      setTimeout(() => setFeedback(null), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteMember = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to remove "${name}" from the committee?`)) return;

    setMembers((prev) => prev.filter((m) => m.id !== id));

    if (isSupabaseConfigured) {
      await supabase.from('team_members').delete().eq('id', id);
      await logAuditAction('DELETE', 'TEAM_MEMBER', id, { name });
    }

    setFeedback(`Removed "${name}".`);
    setTimeout(() => setFeedback(null), 3000);
  };

  const filteredMembers = members.filter((m) => {
    if (selectedDeptFilter === 'ALL') return true;
    return m.department_id === selectedDeptFilter;
  });

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-molten-gold/15 pb-6">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-molten-gold">
            Committee & Secretariat CMS
          </span>
          <h1 className="font-cinzel text-3xl font-bold text-champagne">
            Teams Management
          </h1>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {activeTab === 'departments' ? (
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setDeptForm({ id: '', name: '', description: '', display_order: departments.length + 1 });
                setIsDeptModalOpen(true);
              }}
              className="flex items-center gap-1.5"
            >
              <Plus size={14} />
              <span>Add Department</span>
            </Button>
          ) : (
            <Button variant="primary" size="sm" onClick={openCreateMemberModal} className="flex items-center gap-1.5">
              <Plus size={14} />
              <span>Add Team Member</span>
            </Button>
          )}
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Main Mode Switcher: Members vs Departments */}
      <div className="flex border-b border-molten-gold/20">
        <button
          onClick={() => setActiveTab('members')}
          className={`flex items-center gap-2 px-6 py-3 font-cinzel text-xs font-bold uppercase tracking-wider transition-all border-b-2 -mb-[2px] ${
            activeTab === 'members'
              ? 'border-molten-gold text-champagne bg-molten-gold/10'
              : 'border-transparent text-steel hover:text-champagne'
          }`}
        >
          <Users size={15} />
          <span>Committee Members ({members.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('departments')}
          className={`flex items-center gap-2 px-6 py-3 font-cinzel text-xs font-bold uppercase tracking-wider transition-all border-b-2 -mb-[2px] ${
            activeTab === 'departments'
              ? 'border-molten-gold text-champagne bg-molten-gold/10'
              : 'border-transparent text-steel hover:text-champagne'
          }`}
        >
          <Layers size={15} />
          <span>Department Hierarchy & Ordering ({departments.length})</span>
        </button>
      </div>

      {/* TAB 1: MEMBERS */}
      {activeTab === 'members' && (
        <div className="space-y-6">
          {/* Department Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 text-xs">
            <span className="text-steel-dim font-mono text-[10px] uppercase">Filter:</span>
            <button
              onClick={() => setSelectedDeptFilter('ALL')}
              className={`px-3 py-1.5 rounded-xl font-mono text-[10px] uppercase transition-colors whitespace-nowrap ${
                selectedDeptFilter === 'ALL' ? 'bg-molten-gold text-obsidian font-bold' : 'bg-river-surface/60 text-steel hover:text-white'
              }`}
            >
              All Departments ({members.length})
            </button>
            {departments.map((d) => (
              <button
                key={d.id}
                onClick={() => setSelectedDeptFilter(d.id)}
                className={`px-3 py-1.5 rounded-xl font-mono text-[10px] uppercase transition-colors whitespace-nowrap ${
                  selectedDeptFilter === d.id ? 'bg-molten-gold text-obsidian font-bold' : 'bg-river-surface/60 text-steel hover:text-white'
                }`}
              >
                {d.name} ({members.filter((m) => m.department_id === d.id).length})
              </button>
            ))}
          </div>

          {/* Members Table */}
          <div className="rounded-2xl border border-molten-gold/15 bg-river-abyss overflow-hidden shadow-xl">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-molten-gold/20 bg-river-surface/60 font-mono text-[10px] uppercase text-steel-dim">
                <tr>
                  <th className="p-4 w-12 text-center">#</th>
                  <th className="p-4">Member Name & Role</th>
                  <th className="p-4">Department</th>
                  <th className="p-4">Contact & Socials</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-river-mist/30 text-steel">
                {filteredMembers.map((m) => (
                  <tr key={m.id} className="hover:bg-river-surface/30 transition-colors">
                    <td className="p-4 font-mono text-center text-steel-dim">{m.display_order}</td>
                    <td className="p-4">
                      <p className="font-bold text-white text-sm">{m.name}</p>
                      <p className="text-[11px] text-molten-gold font-mono">{m.role}</p>
                    </td>
                    <td className="p-4">
                      <span className="rounded-full bg-molten-gold/15 px-2.5 py-0.5 text-[10px] font-mono text-champagne border border-molten-gold/30">
                        {m.department_name}
                      </span>
                    </td>
                    <td className="p-4 text-[11px] space-y-0.5">
                      {m.email && (
                        <p className="text-steel-dim font-mono flex items-center gap-1.5">
                          <Mail size={11} className="text-water-cyan" />
                          <span>{m.email}</span>
                        </p>
                      )}
                      {m.instagram && (
                        <p className="text-steel-dim font-mono flex items-center gap-1.5">
                          <Instagram size={11} className="text-pink-400" />
                          <span className="truncate max-w-[140px]">{m.instagram.replace('https://instagram.com/', '@')}</span>
                        </p>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-mono uppercase font-bold ${
                        m.status === 'published' ? 'text-emerald-400' : 'text-amber-400'
                      }`}>
                        ● {m.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button variant="secondary" size="sm" onClick={() => openEditMemberModal(m)} className="text-[10px] px-2.5 py-1">
                          Edit
                        </Button>
                        <button
                          onClick={() => handleDeleteMember(m.id, m.name)}
                          className="p-1.5 rounded-lg bg-red-950/40 border border-red-500/30 text-red-400 hover:bg-red-900/60 transition-colors"
                          title="Remove member"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: DEPARTMENTS & ORDERING */}
      {activeTab === 'departments' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-molten-gold/20 bg-river-abyss/80 p-5 text-xs text-steel flex items-center justify-between">
            <p className="leading-relaxed">
              <strong className="text-champagne font-cinzel">Dynamic Department Ordering:</strong> Reorder departments here to change their public hierarchy. You can move <strong>Web & Technology Operations</strong> immediately after the <strong>Secretariat & Executive Leadership</strong>, or wherever preferred.
            </p>
          </div>

          <div className="rounded-2xl border border-molten-gold/15 bg-river-abyss overflow-hidden shadow-xl">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-molten-gold/20 bg-river-surface/60 font-mono text-[10px] uppercase text-steel-dim">
                <tr>
                  <th className="p-4 w-16 text-center">Order</th>
                  <th className="p-4">Department Name</th>
                  <th className="p-4">Members Enrolled</th>
                  <th className="p-4">Description</th>
                  <th className="p-4 text-right">Position Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-river-mist/30 text-steel">
                {departments.map((dept, idx) => {
                  const memberCount = members.filter((m) => m.department_id === dept.id).length;
                  return (
                    <tr key={dept.id} className="hover:bg-river-surface/30 transition-colors">
                      <td className="p-4 text-center font-mono font-bold text-champagne text-sm">
                        {dept.display_order}
                      </td>
                      <td className="p-4">
                        <span className="font-cinzel text-sm font-bold text-white block">{dept.name}</span>
                        <span className="font-mono text-[10px] text-steel-dim">ID: {dept.id}</span>
                      </td>
                      <td className="p-4 font-mono font-bold text-champagne">
                        {memberCount} Members
                      </td>
                      <td className="p-4 text-steel-dim text-xs">
                        {dept.description || 'Core regatta operational sector.'}
                      </td>
                      <td className="p-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => moveDepartment(idx, 'up')}
                            disabled={idx === 0}
                            title="Move Up in public display order"
                            className="p-1.5 rounded-lg bg-river-surface text-steel hover:text-champagne disabled:opacity-30 disabled:pointer-events-none transition-colors border border-river-mist/30"
                          >
                            <ArrowUp size={13} />
                          </button>
                          <button
                            onClick={() => moveDepartment(idx, 'down')}
                            disabled={idx === departments.length - 1}
                            title="Move Down in public display order"
                            className="p-1.5 rounded-lg bg-river-surface text-steel hover:text-champagne disabled:opacity-30 disabled:pointer-events-none transition-colors border border-river-mist/30"
                          >
                            <ArrowDown size={13} />
                          </button>
                          <button
                            onClick={() => {
                              setDeptForm({ ...dept });
                              setIsDeptModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg bg-river-surface text-steel hover:text-champagne transition-colors border border-river-mist/30"
                            title="Edit department name"
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            onClick={() => handleDeleteDepartment(dept.id, dept.name)}
                            className="p-1.5 rounded-lg bg-red-950/40 border border-red-500/30 text-red-400 hover:bg-red-900/60 transition-colors"
                            title="Delete department"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MEMBER MODAL */}
      {isMemberModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian/85 backdrop-blur-md">
          <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-molten-gold/40 bg-river-abyss p-7 shadow-2xl">
            <button
              onClick={() => setIsMemberModalOpen(false)}
              className="absolute top-6 right-6 flex h-8 w-8 items-center justify-center rounded-full bg-river-surface text-steel hover:text-white"
            >
              <X size={16} />
            </button>

            <h2 className="font-cinzel text-2xl font-bold text-champagne mb-5">
              {isEditingMember ? 'Edit Committee Member' : 'Add Team Member'}
            </h2>

            <form onSubmit={handleSaveMember} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={memberForm.name}
                  onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                  placeholder="e.g. Yuvraj Fulsoundar"
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-white focus:border-molten-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Designation / Role *
                  </label>
                  <input
                    type="text"
                    required
                    value={memberForm.role}
                    onChange={(e) => setMemberForm({ ...memberForm, role: e.target.value })}
                    placeholder="e.g. Regatta Secretary"
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-white focus:border-molten-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Department Assignment
                  </label>
                  <select
                    value={memberForm.department_id}
                    onChange={(e) => setMemberForm({ ...memberForm, department_id: e.target.value })}
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2.5 text-white focus:border-molten-gold focus:outline-none"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Member Photo / Avatar Upload & URL */}
              <div className="rounded-2xl border border-molten-gold/25 bg-river-surface/50 p-3.5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-steel-dim flex items-center gap-1.5">
                    <ImageIcon size={13} className="text-molten-gold" />
                    <span>Member Photo / Avatar</span>
                  </span>
                  {memberForm.image && (
                    <button
                      type="button"
                      onClick={() => setMemberForm({ ...memberForm, image: '' })}
                      className="text-red-400 hover:text-red-300 text-[10px] font-mono lowercase"
                    >
                      clear photo
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="h-16 w-16 rounded-2xl border border-molten-gold/40 bg-river-abyss flex items-center justify-center overflow-hidden flex-shrink-0 shadow-inner">
                    {memberForm.image ? (
                      <img
                        src={formatPhotoUrl(memberForm.image) || memberForm.image}
                        alt="Preview"
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <User size={24} className="text-steel-dim" />
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={memberForm.image || ''}
                      onChange={(e) => setMemberForm({ ...memberForm, image: e.target.value })}
                      placeholder="Paste image URL (Drive, Kommodo, web link)"
                      className="w-full rounded-xl border border-molten-gold/20 bg-river-abyss px-3 py-1.5 text-xs text-white placeholder-steel-dim/50 focus:border-molten-gold focus:outline-none font-mono"
                    />

                    <div className="flex items-center gap-2">
                      <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-molten-gold/30 bg-river-surface text-[11px] text-champagne hover:bg-molten-gold/20 transition-colors font-mono">
                        <Upload size={12} className="text-molten-gold" />
                        <span>Upload File</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handlePhotoUpload}
                        />
                      </label>
                      <span className="text-[10px] text-steel-dim">JPG, PNG, WebP up to 5MB</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={memberForm.email}
                    onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                    placeholder="name@coeptech.ac.in"
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2 text-white focus:border-molten-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Instagram URL
                  </label>
                  <input
                    type="text"
                    value={memberForm.instagram}
                    onChange={(e) => setMemberForm({ ...memberForm, instagram: e.target.value })}
                    placeholder="https://instagram.com/handle"
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2 text-white focus:border-molten-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    LinkedIn Profile
                  </label>
                  <input
                    type="text"
                    value={memberForm.linkedin}
                    onChange={(e) => setMemberForm({ ...memberForm, linkedin: e.target.value })}
                    placeholder="https://linkedin.com/in/profile"
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2 text-white focus:border-molten-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Display Order (#)
                  </label>
                  <input
                    type="number"
                    value={memberForm.display_order}
                    onChange={(e) => setMemberForm({ ...memberForm, display_order: Number(e.target.value) })}
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-white focus:border-molten-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-river-mist/30">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsMemberModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={isSaving} className="flex items-center gap-1.5">
                  {isSaving ? <RefreshCw className="animate-spin" size={13} /> : <Save size={13} />}
                  <span>{isSaving ? 'Saving...' : isEditingMember ? 'Save Member' : 'Add to Committee'}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DEPARTMENT MODAL */}
      {isDeptModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian/85 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl border border-molten-gold/40 bg-river-abyss p-7 shadow-2xl">
            <button
              onClick={() => setIsDeptModalOpen(false)}
              className="absolute top-6 right-6 flex h-8 w-8 items-center justify-center rounded-full bg-river-surface text-steel hover:text-white"
            >
              <X size={16} />
            </button>

            <h2 className="font-cinzel text-xl font-bold text-champagne mb-5">
              {deptForm.id ? 'Edit Department' : 'Create Department'}
            </h2>

            <form onSubmit={handleSaveDepartment} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Department Name *
                </label>
                <input
                  type="text"
                  required
                  value={deptForm.name}
                  onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                  placeholder="e.g. Web & Technology Operations"
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-white focus:border-molten-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Description / Operational Brief
                </label>
                <textarea
                  rows={2}
                  value={deptForm.description}
                  onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
                  placeholder="Mandate and scope of operations..."
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2 text-white focus:border-molten-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Display Order Position (#)
                </label>
                <input
                  type="number"
                  value={deptForm.display_order}
                  onChange={(e) => setDeptForm({ ...deptForm, display_order: Number(e.target.value) })}
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2 text-white focus:border-molten-gold focus:outline-none"
                />
                <p className="text-[10px] text-steel-dim mt-1">
                  Controls position on the public Teams page. Position 2 places it right after Secretariat.
                </p>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-river-mist/30">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsDeptModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit">
                  Save Department
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

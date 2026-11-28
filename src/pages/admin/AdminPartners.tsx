import React, { useState, useEffect } from 'react';
import { 
  Plus, Trash2, Edit3, Building, Globe, Star, Eye, EyeOff, Save, X, 
  ExternalLink, CheckCircle2, Upload, Image as ImageIcon, RefreshCw 
} from 'lucide-react';
import Button from '@/components/ui/Button';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { SPONSORS_DATA } from '@/data/regattaData';
import { Sponsor } from '@/types';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { compressImageFile, compressDataUrl } from '@/lib/imageCompression';

interface PartnerRecord {
  id: string;
  name: string;
  logo?: string;
  logo_text: string;
  description: string;
  website?: string;
  instagram?: string;
  linkedin?: string;
  tier: string;
  year: string;
  contact?: string;
  display_order: number;
  is_featured: boolean;
  status: 'published' | 'draft';
}

const DEFAULT_PARTNERS: PartnerRecord[] = SPONSORS_DATA.map((s, idx) => ({
  id: s.id,
  name: s.name,
  logo: (s as any).logo || '',
  logo_text: s.logoText || s.name,
  description: s.description || 'Proud supporter of India’s oldest collegiate water sports festival.',
  website: s.website || '',
  instagram: '',
  linkedin: '',
  tier: s.tier,
  year: '2027',
  contact: '',
  display_order: idx + 1,
  is_featured: idx < 4,
  status: 'published',
}));

export default function AdminPartners() {
  const [partners, setPartners] = useState<PartnerRecord[]>(DEFAULT_PARTNERS);
  const [loading, setLoading] = useState(true);
  const [filterTier, setFilterTier] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState<PartnerRecord>({
    id: '',
    name: '',
    logo: '',
    logo_text: '',
    description: '',
    website: '',
    instagram: '',
    linkedin: '',
    tier: 'Associate Partner',
    year: '2027',
    contact: '',
    display_order: 1,
    is_featured: false,
    status: 'published',
  });

  const { logAuditAction } = useAdminAuth();

  async function loadPartners() {
    setLoading(true);
    try {
      if (isSupabaseConfigured) {
        const { data } = await supabase
          .from('partners')
          .select('*')
          .order('display_order', { ascending: true });

        if (data && data.length > 0) {
          setPartners(data as PartnerRecord[]);
        }
      }
    } catch (err) {
      console.error('Failed to load partners from Supabase:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPartners();
  }, []);

  const openCreateModal = () => {
    setFormData({
      id: `sp-${Date.now()}`,
      name: '',
      logo: '',
      logo_text: '',
      description: '',
      website: '',
      instagram: '',
      linkedin: '',
      tier: 'Associate Partner',
      year: '2027',
      contact: '',
      display_order: partners.length + 1,
      is_featured: false,
      status: 'published',
    });
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const openEditModal = (p: PartnerRecord) => {
    setFormData({ ...p });
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleTogglePublish = async (p: PartnerRecord) => {
    const nextStatus = p.status === 'published' ? 'draft' : 'published';
    setPartners((prev) =>
      prev.map((item) => (item.id === p.id ? { ...item, status: nextStatus } : item))
    );

    if (isSupabaseConfigured) {
      await supabase.from('partners').update({ status: nextStatus }).eq('id', p.id);
      await logAuditAction('TOGGLE_PUBLISH', 'PARTNERS', p.id, { status: nextStatus });
    }
  };

  const handleToggleFeatured = async (p: PartnerRecord) => {
    const nextFeatured = !p.is_featured;
    setPartners((prev) =>
      prev.map((item) => (item.id === p.id ? { ...item, is_featured: nextFeatured } : item))
    );

    if (isSupabaseConfigured) {
      await supabase.from('partners').update({ is_featured: nextFeatured }).eq('id', p.id);
      await logAuditAction('TOGGLE_FEATURED', 'PARTNERS', p.id, { is_featured: nextFeatured });
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 600, 600, 0.85);
      setFormData((prev) => ({ ...prev, logo: compressed }));
    } catch (err) {
      console.warn('Logo compression fallback:', err);
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setFormData((prev) => ({ ...prev, logo: reader.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    setIsSaving(true);
    try {
      let finalLogo = formData.logo;
      if (finalLogo && finalLogo.startsWith('data:image/')) {
        finalLogo = await compressDataUrl(finalLogo, 600, 600, 0.85);
      }

      const partnerId = formData.id || `sp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      const payload: PartnerRecord = {
        ...formData,
        id: partnerId,
        logo: finalLogo,
        logo_text: formData.logo_text || formData.name,
      };

      if (isSupabaseConfigured) {
        const { error } = await supabase.from('partners').upsert(payload);
        if (error) console.error('Supabase partners upsert error:', error);
        await logAuditAction(isEditing ? 'UPDATE' : 'CREATE', 'PARTNERS', payload.id, { name: payload.name });
      }

      setPartners((prev) => {
        const exists = prev.some((item) => item.id === payload.id);
        if (exists) {
          return prev.map((item) => (item.id === payload.id ? payload : item));
        }
        return [...prev, payload];
      });

      setIsModalOpen(false);
      setFeedback(`Partner "${payload.name}" saved successfully.`);
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      console.error('Failed to save partner:', err);
      setPartners((prev) => {
        const exists = prev.some((item) => item.id === formData.id);
        if (exists) {
          return prev.map((item) => (item.id === formData.id ? formData : item));
        }
        return [...prev, formData];
      });
      setIsModalOpen(false);
      setFeedback(`Partner "${formData.name}" saved (${err?.message || 'Local mode'}).`);
      setTimeout(() => setFeedback(null), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to remove partner "${name}"?`)) return;

    setPartners((prev) => prev.filter((item) => item.id !== id));

    if (isSupabaseConfigured) {
      await supabase.from('partners').delete().eq('id', id);
      await logAuditAction('DELETE', 'PARTNERS', id, { name });
    }

    setFeedback(`Removed "${name}".`);
    setTimeout(() => setFeedback(null), 3000);
  };

  const tiers = [
    'ALL',
    'Title Partner',
    'Powered By',
    'Chief Partner',
    'Gold Partner',
    'Silver Partner',
    'Associate Partner',
    'Excellence Partner',
    'Stability Partner',
    'Sustainability Partner',
    'Media Partner',
    'Supporting Partner',
  ];

  const filtered = partners.filter((p) => {
    if (filterTier === 'ALL') return true;
    return p.tier === filterTier;
  });

  return (
    <div className="space-y-8 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-molten-gold/15 pb-6">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-molten-gold">
            Alliances & Corporate Sponsors
          </span>
          <h1 className="font-cinzel text-3xl font-bold text-champagne">
            Partners & Sponsors
          </h1>
        </div>
        <Button variant="primary" size="sm" onClick={openCreateModal} className="flex items-center gap-1.5 self-start sm:self-auto">
          <Plus size={14} />
          <span>Add New Partner</span>
        </Button>
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Tier Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 text-xs">
        {tiers.map((t) => (
          <button
            key={t}
            onClick={() => setFilterTier(t)}
            className={`whitespace-nowrap px-3 py-1.5 rounded-xl font-mono text-[10px] uppercase transition-colors ${
              filterTier === t ? 'bg-molten-gold text-obsidian font-bold' : 'bg-river-surface/60 text-steel hover:text-white'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Partners Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-molten-gold/15 bg-river-abyss p-6 flex flex-col justify-between hover:border-molten-gold/40 transition-all shadow-md group"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="rounded-full bg-molten-gold/15 px-3 py-1 text-[9px] font-mono font-bold text-champagne border border-molten-gold/30">
                  {item.tier}
                </span>
                <button
                  onClick={() => handleToggleFeatured(item)}
                  title="Toggle Featured Partner"
                  className={`p-1.5 rounded-lg transition-colors ${
                    item.is_featured ? 'bg-molten-gold text-obsidian' : 'bg-river-surface text-steel-dim hover:text-white'
                  }`}
                >
                  <Star size={13} fill={item.is_featured ? 'currentColor' : 'none'} />
                </button>
              </div>

              {/* Logo / Badge preview */}
              <div className="h-20 w-full rounded-xl bg-obsidian/80 border border-river-mist/30 flex items-center justify-center p-3 mb-4">
                {item.logo ? (
                  <img src={item.logo} alt={item.name} className="max-h-full max-w-full object-contain" />
                ) : (
                  <span className="font-cinzel text-base font-bold text-gradient-gold tracking-widest text-center">
                    {item.logo_text || item.name}
                  </span>
                )}
              </div>

              <h4 className="font-cinzel text-base font-bold text-white group-hover:text-champagne transition-colors">
                {item.name}
              </h4>
              <p className="mt-1 text-xs text-steel line-clamp-2 leading-relaxed">
                {item.description}
              </p>

              {item.website && (
                <a
                  href={item.website}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-mono text-molten-gold hover:underline"
                >
                  <Globe size={11} />
                  <span className="truncate max-w-[200px]">{item.website}</span>
                  <ExternalLink size={10} />
                </a>
              )}
            </div>

            <div className="mt-5 pt-4 border-t border-river-mist/30 flex items-center justify-between text-xs">
              <button
                onClick={() => handleTogglePublish(item)}
                className={`inline-flex items-center gap-1 text-[10px] font-mono uppercase font-bold ${
                  item.status === 'published' ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {item.status === 'published' ? <Eye size={12} /> : <EyeOff size={12} />}
                <span>{item.status}</span>
              </button>

              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" onClick={() => openEditModal(item)} className="text-[10px] px-2.5 py-1">
                  Edit
                </Button>
                <button
                  onClick={() => handleDelete(item.id, item.name)}
                  className="p-1.5 rounded-lg bg-red-950/40 border border-red-500/30 text-red-400 hover:bg-red-900/60 transition-colors"
                  title="Delete partner"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Create Partner Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian/85 backdrop-blur-md">
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-molten-gold/40 bg-river-abyss p-7 shadow-2xl">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 flex h-8 w-8 items-center justify-center rounded-full bg-river-surface text-steel hover:text-white"
            >
              <X size={16} />
            </button>

            <h2 className="font-cinzel text-2xl font-bold text-champagne mb-5">
              {isEditing ? 'Edit Partner Details' : 'Add Corporate Partner'}
            </h2>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Company / Organization Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Tata Motors Corp."
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-white focus:border-molten-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Sponsorship Tier
                  </label>
                  <select
                    value={formData.tier}
                    onChange={(e) => setFormData({ ...formData, tier: e.target.value })}
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-white focus:border-molten-gold focus:outline-none"
                  >
                    <option value="Title Partner">Title Partner</option>
                    <option value="Powered By">Powered By</option>
                    <option value="Chief Partner">Chief Partner</option>
                    <option value="Gold Partner">Gold Partner</option>
                    <option value="Silver Partner">Silver Partner</option>
                    <option value="Associate Partner">Associate Partner</option>
                    <option value="Excellence Partner">Excellence Partner</option>
                    <option value="Stability Partner">Stability Partner</option>
                    <option value="Sustainability Partner">Sustainability Partner</option>
                    <option value="Media Partner">Media Partner</option>
                    <option value="Supporting Partner">Supporting Partner</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={formData.display_order}
                    onChange={(e) => setFormData({ ...formData, display_order: Number(e.target.value) })}
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-white focus:border-molten-gold focus:outline-none"
                  />
                </div>
              </div>

              {/* Sponsor Logo Upload & Preview */}
              <div className="rounded-2xl border border-molten-gold/25 bg-river-surface/50 p-3.5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-steel-dim flex items-center gap-1.5">
                    <ImageIcon size={13} className="text-molten-gold" />
                    <span>Sponsor Brand Logo</span>
                  </span>
                  {formData.logo && (
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, logo: '' })}
                      className="text-red-400 hover:text-red-300 text-[10px] font-mono lowercase"
                    >
                      clear logo
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="h-16 w-24 rounded-xl border border-molten-gold/40 bg-white/95 flex items-center justify-center p-2 overflow-hidden flex-shrink-0 shadow-inner">
                    {formData.logo ? (
                      <img
                        src={formData.logo}
                        alt="Preview"
                        className="max-h-full max-w-full object-contain"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <span className="font-cinzel text-xs font-bold text-obsidian text-center line-clamp-1">
                        {formData.logo_text || formData.name || 'Logo'}
                      </span>
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={formData.logo || ''}
                      onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                      placeholder="Paste image/SVG URL or upload file"
                      className="w-full rounded-xl border border-molten-gold/20 bg-river-abyss px-3 py-1.5 text-xs text-white placeholder-steel-dim/50 focus:border-molten-gold focus:outline-none font-mono"
                    />

                    <div className="flex items-center gap-2">
                      <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-molten-gold/30 bg-river-surface text-[11px] text-champagne hover:bg-molten-gold/20 transition-colors font-mono">
                        <Upload size={12} className="text-molten-gold" />
                        <span>Upload Logo File</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleLogoUpload}
                        />
                      </label>
                      <span className="text-[10px] text-steel-dim">SVG, PNG, JPG, WebP</span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Logo Text (Fallback Typography Display)
                </label>
                <input
                  type="text"
                  value={formData.logo_text}
                  onChange={(e) => setFormData({ ...formData, logo_text: e.target.value })}
                  placeholder="TATA MOTORS"
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2 text-white font-cinzel focus:border-molten-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Official Website URL
                </label>
                <input
                  type="url"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  placeholder="https://tatamotors.com"
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2 text-white font-mono focus:border-molten-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Partnership Description
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Contribution and collaborative history with Regatta..."
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2 text-white focus:border-molten-gold focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-6 pt-2">
                <label className="inline-flex items-center gap-2 cursor-pointer text-slate-200">
                  <input
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                    className="rounded accent-molten-gold w-4 h-4"
                  />
                  <span>Feature on Homepage</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer text-slate-200">
                  <input
                    type="checkbox"
                    checked={formData.status === 'published'}
                    onChange={(e) => setFormData({ ...formData, status: e.target.checked ? 'published' : 'draft' })}
                    className="rounded accent-molten-gold w-4 h-4"
                  />
                  <span>Published Live</span>
                </label>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-river-mist/30">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={isSaving} className="flex items-center gap-1.5">
                  {isSaving ? <RefreshCw className="animate-spin" size={13} /> : <Save size={13} />}
                  <span>{isSaving ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Partner'}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit3, Image as ImageIcon, CheckCircle2, Eye, EyeOff, Save, X, Star, Filter, Upload, ExternalLink } from 'lucide-react';
import Button from '@/components/ui/Button';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { useAdminAuth } from '@/context/AdminAuthContext';

interface GalleryRecord {
  id: number;
  imageUrl: string;
  title: string;
  caption: string;
  description: string;
  photographer: string;
  category: string;
  album: string;
  edition: string;
  date: string;
  altText: string;
  isFeatured: boolean;
  displayOrder: number;
  status: 'published' | 'draft';
}

const DEFAULT_GALLERY_SEED: GalleryRecord[] = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  imageUrl: `/gallery/${i + 1}.jpg`,
  title: `COEP Regatta Historic Snapshot #${i + 1}`,
  caption: 'Authentic 99th Regatta riverfront photograph from the Mula River.',
  description: 'Documenting 99 years of collegiate rowing traditions and aquatic artistry.',
  photographer: 'COEP Boat Club Media Squad',
  category: i % 2 === 0 ? 'Mashaal Dance' : i % 3 === 0 ? 'Kayak Ballet' : 'Shell Games',
  album: '99th Regatta Master Collection',
  edition: '99th Regatta',
  date: '2027-02-15',
  altText: `99th COEP Regatta Photo #${i + 1}`,
  isFeatured: i < 4,
  displayOrder: i + 1,
  status: 'published',
}));

export default function AdminGallery() {
  const [images, setImages] = useState<GalleryRecord[]>(DEFAULT_GALLERY_SEED);
  const [loading, setLoading] = useState(true);
  const [filterCat, setFilterCat] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [formData, setFormData] = useState<GalleryRecord>({
    id: 0,
    imageUrl: '/gallery/1.jpg',
    title: '',
    caption: '',
    description: '',
    photographer: 'COEP Media Team',
    category: 'Mashaal Dance',
    album: '99th Regatta',
    edition: '99th Regatta',
    date: '2027-02-15',
    altText: '',
    isFeatured: false,
    displayOrder: 1,
    status: 'published',
  });

  const { logAuditAction } = useAdminAuth();

  async function loadGallery() {
    setLoading(true);
    try {
      if (isSupabaseConfigured) {
        const { data } = await supabase
          .from('gallery')
          .select('*')
          .order('display_order', { ascending: true });

        if (data && data.length > 0) {
          const mapped: GalleryRecord[] = data.map((d: any) => ({
            id: d.id,
            imageUrl: d.image_url,
            title: d.title,
            caption: d.caption || '',
            description: d.description || '',
            photographer: d.photographer || 'COEP Media Team',
            category: d.category === 'Shell Races' ? 'Shell Games' : d.category,
            album: d.album || '99th Regatta',
            edition: d.edition || '99th Regatta',
            date: d.date || '',
            altText: d.alt_text || '',
            isFeatured: d.is_featured ?? false,
            displayOrder: d.display_order ?? 1,
            status: d.status as any,
          }));
          setImages(mapped);
        }
      }
    } catch (err) {
      console.error('Failed to load gallery from Supabase:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadGallery();
  }, []);

  const openCreateModal = () => {
    setFormData({
      id: Date.now(),
      imageUrl: `/gallery/${(images.length % 35) + 1}.jpg`,
      title: '',
      caption: '',
      description: '',
      photographer: 'COEP Media Team',
      category: 'Mashaal Dance',
      album: '99th Regatta',
      edition: '99th Regatta',
      date: '2027-02-15',
      altText: '',
      isFeatured: false,
      displayOrder: images.length + 1,
      status: 'published',
    });
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const openEditModal = (img: GalleryRecord) => {
    setFormData({ ...img });
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleTogglePublish = async (img: GalleryRecord) => {
    const newStatus = img.status === 'published' ? 'draft' : 'published';
    setImages((prev) =>
      prev.map((i) => (i.id === img.id ? { ...i, status: newStatus } : i))
    );

    if (isSupabaseConfigured) {
      await supabase.from('gallery').update({ status: newStatus }).eq('id', img.id);
      await logAuditAction('TOGGLE_PUBLISH', 'GALLERY', String(img.id), { status: newStatus });
    }
  };

  const handleToggleFeatured = async (img: GalleryRecord) => {
    const nextFeatured = !img.isFeatured;
    setImages((prev) =>
      prev.map((i) => (i.id === img.id ? { ...i, isFeatured: nextFeatured } : i))
    );

    if (isSupabaseConfigured) {
      await supabase.from('gallery').update({ is_featured: nextFeatured }).eq('id', img.id);
      await logAuditAction('TOGGLE_FEATURED', 'GALLERY', String(img.id), { featured: nextFeatured });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.imageUrl) return;

    if (isSupabaseConfigured) {
      const payload = {
        image_url: formData.imageUrl,
        title: formData.title,
        caption: formData.caption,
        description: formData.description,
        photographer: formData.photographer,
        category: formData.category,
        album: formData.album,
        edition: formData.edition,
        date: formData.date,
        alt_text: formData.altText || formData.title,
        is_featured: formData.isFeatured,
        display_order: formData.displayOrder,
        status: formData.status,
      };

      if (isEditing) {
        await supabase.from('gallery').update(payload).eq('id', formData.id);
        await logAuditAction('UPDATE', 'GALLERY', String(formData.id), { title: formData.title });
      } else {
        const { data } = await supabase.from('gallery').insert([payload]).select().single();
        if (data) formData.id = data.id;
        await logAuditAction('CREATE', 'GALLERY', String(formData.id), { title: formData.title });
      }
    }

    setImages((prev) => {
      if (isEditing) {
        return prev.map((i) => (i.id === formData.id ? { ...formData } : i));
      } else {
        return [formData, ...prev];
      }
    });

    setFeedback(isEditing ? 'Image metadata updated.' : 'New image published to gallery.');
    setTimeout(() => setFeedback(null), 3000);
    setIsModalOpen(false);
  };

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;

    setImages((prev) => prev.filter((i) => i.id !== id));

    if (isSupabaseConfigured) {
      await supabase.from('gallery').delete().eq('id', id);
      await logAuditAction('DELETE', 'GALLERY', String(id), { title });
    }

    setFeedback('Image deleted from gallery.');
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!confirm(`Permanently remove ${selectedIds.length} selected images from the gallery?`)) return;

    setImages((prev) => prev.filter((i) => !selectedIds.includes(i.id)));

    if (isSupabaseConfigured) {
      await supabase.from('gallery').delete().in('id', selectedIds);
      await logAuditAction('BULK_DELETE', 'GALLERY', undefined, { count: selectedIds.length });
    }

    setSelectedIds([]);
    setFeedback(`Deleted ${selectedIds.length} images.`);
    setTimeout(() => setFeedback(null), 3000);
  };

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const filtered = images.filter((img) => {
    if (filterCat === 'ALL') return true;
    return img.category === filterCat;
  });

  const categories = ['ALL', 'Mashaal Dance', 'Kayak Ballet', 'Shell Games', 'Punt Formations', 'Arrow Formation', 'Atmosphere & Heritage'];

  return (
    <div className="space-y-8 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-molten-gold/15 pb-6">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-molten-gold">
            Photographic Heritage CMS
          </span>
          <h1 className="font-cinzel text-3xl font-bold text-champagne">
            Gallery Management
          </h1>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {selectedIds.length > 0 && (
            <button
              onClick={handleBulkDelete}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-xs font-mono"
            >
              <Trash2 size={13} />
              <span>Delete Selected ({selectedIds.length})</span>
            </button>
          )}
          <Button variant="primary" size="sm" onClick={openCreateModal} className="flex items-center gap-1.5">
            <Plus size={14} />
            <span>Add Gallery Image</span>
          </Button>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 text-xs">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCat(cat)}
            className={`whitespace-nowrap px-3 py-1.5 rounded-xl font-mono text-[10px] uppercase transition-colors ${
              filterCat === cat ? 'bg-molten-gold text-obsidian font-bold' : 'bg-river-surface/60 text-steel hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Gallery Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((item) => {
          const isSelected = selectedIds.includes(item.id);
          return (
            <div
              key={item.id}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border transition-all ${
                isSelected ? 'border-molten-gold bg-river-abyss shadow-lg ring-2 ring-molten-gold/40' : 'border-molten-gold/15 bg-river-abyss'
              }`}
            >
              {/* Photo Box */}
              <div className="relative h-44 w-full overflow-hidden bg-obsidian">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-black/30 pointer-events-none" />

                {/* Select Checkbox */}
                <button
                  onClick={() => toggleSelect(item.id)}
                  className={`absolute top-2.5 left-2.5 w-6 h-6 rounded-md flex items-center justify-center border transition-all ${
                    isSelected ? 'bg-molten-gold border-molten-gold text-obsidian' : 'bg-black/60 border-white/20 text-transparent hover:border-white'
                  }`}
                >
                  ✓
                </button>

                {/* Featured Badge */}
                <button
                  onClick={() => handleToggleFeatured(item)}
                  title="Toggle Featured"
                  className={`absolute top-2.5 right-2.5 p-1.5 rounded-lg backdrop-blur-md transition-colors ${
                    item.isFeatured ? 'bg-molten-gold text-obsidian' : 'bg-black/60 text-white/40 hover:text-white'
                  }`}
                >
                  <Star size={13} fill={item.isFeatured ? 'currentColor' : 'none'} />
                </button>

                <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between z-10 text-[10px] font-mono">
                  <span className="rounded bg-black/70 px-2 py-0.5 text-champagne border border-white/10">
                    {item.category}
                  </span>
                  <span className="text-steel-dim">#{item.displayOrder}</span>
                </div>
              </div>

              {/* Information */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-cinzel text-sm font-bold text-white line-clamp-1">{item.title}</h4>
                  <p className="mt-1 text-xs text-steel line-clamp-2">{item.caption || item.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-river-mist/30 flex items-center justify-between text-xs">
                  <button
                    onClick={() => handleTogglePublish(item)}
                    className={`inline-flex items-center gap-1 text-[10px] font-mono uppercase font-bold ${
                      item.status === 'published' ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {item.status === 'published' ? <Eye size={12} /> : <EyeOff size={12} />}
                    <span>{item.status}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <Button variant="secondary" size="sm" onClick={() => openEditModal(item)} className="text-[10px] px-2.5 py-1">
                      Edit
                    </Button>
                    <button
                      onClick={() => handleDelete(item.id, item.title)}
                      className="p-1.5 rounded-lg bg-red-950/40 border border-red-500/30 text-red-400 hover:bg-red-900/60 transition-colors"
                      title="Delete image"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit / Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian/85 backdrop-blur-md">
          <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-molten-gold/40 bg-river-abyss p-7 shadow-2xl">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 flex h-8 w-8 items-center justify-center rounded-full bg-river-surface text-steel hover:text-white"
            >
              <X size={16} />
            </button>

            <h2 className="font-cinzel text-2xl font-bold text-champagne mb-5">
              {isEditing ? 'Edit Gallery Photo' : 'Add Image to Gallery'}
            </h2>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              {/* Image Preview */}
              <div className="h-44 w-full rounded-2xl overflow-hidden border border-molten-gold/30 bg-obsidian mb-2 relative">
                <img
                  src={formData.imageUrl}
                  alt={formData.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 right-2 px-2 py-1 rounded bg-black/80 font-mono text-[10px] text-champagne">
                  Preview
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Image Path / URL *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    placeholder="/gallery/1.jpg or HTTPS URL"
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-white font-mono focus:border-molten-gold focus:outline-none"
                  />
                  <select
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    className="rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-white text-[11px]"
                  >
                    <option value="">Quick Pick</option>
                    {Array.from({ length: 15 }, (_, i) => (
                      <option key={i} value={`/gallery/${i + 1}.jpg`}>
                        Photo #{i + 1}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Photo Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. The Sacred Mashaal Flame"
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-white focus:border-molten-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-white focus:border-molten-gold focus:outline-none"
                  >
                    <option value="Mashaal Dance">Mashaal Dance</option>
                    <option value="Kayak Ballet">Kayak Ballet</option>
                    <option value="Shell Games">Shell Games</option>
                    <option value="Punt Formations">Punt Formations</option>
                    <option value="Arrow Formation">Arrow Formation</option>
                    <option value="Atmosphere & Heritage">Atmosphere & Heritage</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Photographer Credit
                  </label>
                  <input
                    type="text"
                    value={formData.photographer}
                    onChange={(e) => setFormData({ ...formData, photographer: e.target.value })}
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2 text-white focus:border-molten-gold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Caption / Description
                </label>
                <textarea
                  rows={2}
                  value={formData.caption}
                  onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                  placeholder="Historic context and description..."
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2 text-white focus:border-molten-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={formData.displayOrder}
                    onChange={(e) => setFormData({ ...formData, displayOrder: Number(e.target.value) })}
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-white focus:border-molten-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-white focus:border-molten-gold focus:outline-none"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
                <div className="flex items-center pt-5">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-slate-200">
                    <input
                      type="checkbox"
                      checked={formData.isFeatured}
                      onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                      className="rounded accent-molten-gold w-4 h-4"
                    />
                    <span>Feature on Hero</span>
                  </label>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-river-mist/30">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" className="flex items-center gap-1.5">
                  <Save size={13} />
                  <span>{isEditing ? 'Save Changes' : 'Upload Image'}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

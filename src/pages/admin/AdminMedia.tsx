import React, { useState } from 'react';
import { Upload, Image as ImageIcon, Copy, Check, Trash2, ExternalLink, Filter } from 'lucide-react';
import Button from '@/components/ui/Button';

interface MediaItem {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'document' | 'video';
  size: string;
  category: string;
}

const LOCAL_GALLERY_ASSETS: MediaItem[] = Array.from({ length: 35 }, (_, i) => ({
  id: `asset-${i + 1}`,
  name: `Official Regatta Photo ${i + 1}.jpg`,
  url: `/gallery/${i + 1}.jpg`,
  type: 'image',
  size: '1.2 MB',
  category: i < 7 ? 'Mashaal Dance' : i < 15 ? 'Kayak Ballet' : i < 22 ? 'Shell Races' : 'Heritage',
}));

export default function AdminMedia() {
  const [assets, setAssets] = useState<MediaItem[]>(LOCAL_GALLERY_ASSETS);
  const [filterCat, setFilterCat] = useState('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyUrl = (item: MediaItem) => {
    navigator.clipboard.writeText(item.url);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filtered = assets.filter((a) => {
    if (filterCat === 'ALL') return true;
    return a.category === filterCat;
  });

  return (
    <div className="space-y-8 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-molten-gold/15 pb-6">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-molten-gold">
            Asset Repository
          </span>
          <h1 className="font-cinzel text-3xl font-bold text-champagne">
            Media & Image Library
          </h1>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 text-xs">
        {['ALL', 'Mashaal Dance', 'Kayak Ballet', 'Shell Races', 'Heritage'].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCat(cat)}
            className={`whitespace-nowrap px-3.5 py-1.5 rounded-xl font-mono text-[10px] uppercase transition-colors ${
              filterCat === cat ? 'bg-molten-gold text-obsidian font-bold' : 'bg-river-surface/60 text-steel hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Assets Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {filtered.map((asset) => (
          <div
            key={asset.id}
            className="group rounded-2xl border border-molten-gold/15 bg-river-abyss overflow-hidden hover:border-molten-gold/40 transition-all flex flex-col justify-between shadow-md"
          >
            <div className="relative aspect-video w-full overflow-hidden bg-obsidian">
              <img
                src={asset.url}
                alt={asset.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button
                  onClick={() => handleCopyUrl(asset)}
                  className="p-2 rounded-lg bg-black/75 text-champagne hover:bg-black transition-colors"
                  title="Copy relative path"
                >
                  {copiedId === asset.id ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                </button>
                <a
                  href={asset.url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-lg bg-black/75 text-champagne hover:bg-black transition-colors"
                  title="Open full image"
                >
                  <ExternalLink size={14} />
                </a>
              </div>
            </div>

            <div className="p-3">
              <p className="font-mono text-xs font-bold text-white truncate">{asset.name}</p>
              <div className="flex items-center justify-between text-[10px] text-steel-dim font-mono mt-1">
                <span>{asset.category}</span>
                <span>{asset.size}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

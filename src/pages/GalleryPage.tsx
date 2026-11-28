import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Play, X, ZoomIn, Film } from 'lucide-react';
import PageWrapper from '@/components/ui/PageWrapper';
import SectionHeader from '@/components/ui/SectionHeader';

interface GalleryItem {
  id: number;
  title: string;
  category: 'Mashaal Dance' | 'Kayak Ballet' | 'Shell Races' | 'Punt Formations' | 'Crowd' | 'Historical';
  edition: string;
  caption: string;
  imageUrl: string;
}

const GALLERY_DATA: GalleryItem[] = [
  {
    id: 1,
    title: 'Sacred Flame on Mula',
    category: 'Mashaal Dance',
    edition: '98th Regatta',
    caption: 'Flaming torches gliding in complete pitch-black silence across the Mula River water.',
    imageUrl: 'https://images.unsplash.com/photo-1518173946687-a4c8a383392e?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 2,
    title: 'Synchronized Paddles',
    category: 'Kayak Ballet',
    edition: '98th Regatta',
    caption: 'Illuminated oars executing symmetrical ripple patterns on dark river waters.',
    imageUrl: 'https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 3,
    title: 'Sprint Shell Dash',
    category: 'Shell Races',
    edition: '97th Regatta',
    caption: 'Single scull cutting through the 500m straight track towards the Judges Tower in early morning mist.',
    imageUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 4,
    title: 'The Multi-Tiered Pyramid',
    category: 'Punt Formations',
    edition: '98th Regatta',
    caption: 'Students balancing on traditional wooden punts locked side-by-side in flawless balance.',
    imageUrl: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 5,
    title: '12,000 Cheering Spectators',
    category: 'Crowd',
    edition: '98th Regatta',
    caption: 'Riverbank North and Sangam Bridge filled with roaring collegiate crowds celebrating 99 editions.',
    imageUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 6,
    title: 'Vintage Boat Club Genesis (1928)',
    category: 'Historical',
    edition: '1st Regatta Archive',
    caption: 'Archival collegiate rowing heritage at Sangam, founding the oldest college festival in India.',
    imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 7,
    title: 'Fire Pyramids in the Night',
    category: 'Mashaal Dance',
    edition: '97th Regatta',
    caption: 'Rowers bearing torches at three tiers of elevation against the dark silhouette of Pune sky.',
    imageUrl: 'https://images.unsplash.com/photo-1542385151-efd9000785a0?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 8,
    title: 'Coxed Four at Full Throttle',
    category: 'Shell Races',
    edition: '98th Regatta',
    caption: 'Blistering cadence commanded by the coxswain, blades feathering in millisecond precision.',
    imageUrl: 'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?auto=format&fit=crop&w=1000&q=80',
  },
];

export default function GalleryPage() {
  const [selectedCat, setSelectedCat] = useState<string>('All');
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

  const categories = ['All', 'Mashaal Dance', 'Kayak Ballet', 'Shell Races', 'Punt Formations', 'Crowd', 'Historical'];

  const filteredItems = GALLERY_DATA.filter(
    (item) => selectedCat === 'All' || item.category === selectedCat
  );

  return (
    <PageWrapper className="min-h-screen bg-obsidian px-6 pt-32 pb-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          kicker="Visual Archive"
          title="Media Hub & Gallery"
          subtitle="Moments of fire, water, and spirit captured through decades of the COEP Regatta on the Mula River."
        />

        {/* Category Filter Pills */}
        <div className="mb-12 flex flex-wrap justify-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCat(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all ${
                selectedCat === cat
                  ? 'bg-molten-gold text-obsidian shadow'
                  : 'border border-molten-gold/20 text-steel hover:border-molten-gold hover:text-champagne'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Masonry-Style Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredItems.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: i * 0.04 }}
              whileHover={{ y: -6 }}
              onClick={() => setActiveItem(item)}
              className="group relative cursor-pointer overflow-hidden rounded-2xl border border-molten-gold/20 bg-river-abyss aspect-[4/5] flex flex-col justify-end p-5 shadow-lg transition-all hover:border-molten-gold/50"
            >
              {/* Photographic Background */}
              <img
                src={item.imageUrl}
                alt={item.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/60 to-transparent" />

              {/* Information Overlay */}
              <div className="relative z-10 space-y-1">
                <span className="rounded-full bg-molten-gold/30 px-2 py-0.5 text-[9px] font-mono font-bold uppercase text-champagne backdrop-blur-sm border border-molten-gold/30">
                  {item.category}
                </span>
                <h4 className="font-cinzel text-base font-bold text-white group-hover:text-molten-gold transition-colors">
                  {item.title}
                </h4>
                <p className="text-[11px] text-steel-light line-clamp-2 drop-shadow-sm font-light">
                  {item.caption}
                </p>
              </div>

              {/* Zoom pill indicator */}
              <div className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-obsidian/80 text-molten-gold opacity-0 group-hover:opacity-100 transition-opacity border border-molten-gold/30">
                <ZoomIn size={14} />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Fullscreen Lightbox Modal */}
        <AnimatePresence>
          {activeItem && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveItem(null)}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian/90 backdrop-blur-md"
            >
              <motion.div
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.95 }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-2xl w-full rounded-3xl border border-molten-gold/40 bg-river-abyss p-5 sm:p-6 shadow-2xl overflow-hidden"
              >
                <button
                  onClick={() => setActiveItem(null)}
                  className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-obsidian/80 text-steel hover:text-white border border-molten-gold/30"
                >
                  <X size={18} />
                </button>

                {/* High-res Image Preview */}
                <div className="w-full aspect-video rounded-2xl overflow-hidden border border-molten-gold/30 mb-4 bg-black">
                  <img
                    src={activeItem.imageUrl}
                    alt={activeItem.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-molten-gold">
                    {activeItem.edition} • {activeItem.category}
                  </span>
                  <h3 className="font-cinzel text-xl sm:text-2xl font-bold text-champagne">
                    {activeItem.title}
                  </h3>
                  <p className="text-xs text-steel leading-relaxed">
                    {activeItem.caption}
                  </p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageWrapper>
  );
}

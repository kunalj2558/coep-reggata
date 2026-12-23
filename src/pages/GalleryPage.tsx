import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, X, ZoomIn, ChevronLeft, ChevronRight, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import PageWrapper from '@/components/ui/PageWrapper';
import SectionHeader from '@/components/ui/SectionHeader';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

interface GalleryItem {
  id: number;
  title: string;
  category: 'Mashaal Dance' | 'Kayak Ballet' | 'Shell Games' | 'Punt Formations' | 'Arrow Formation' | 'Atmosphere & Heritage';
  edition: string;
  caption: string;
  imageUrl: string;
}

// 35 Authentic COEP Boat Club Regatta photographs downloaded from official gallery (regatta.coepboatclub.com/gallery)
const GALLERY_DATA: GalleryItem[] = [
  {
    id: 1,
    title: 'Kayak Ballet Tricolour Salute',
    category: 'Kayak Ballet',
    edition: '98th Regatta',
    caption: 'Synchronized student kayakers raising the Indian flag amidst vibrant smoke flares on the Mula River.',
    imageUrl: '/gallery/1.jpg',
  },
  {
    id: 2,
    title: 'Riverfront Pyrotechnic Fountain',
    category: 'Atmosphere & Heritage',
    edition: '98th Regatta',
    caption: 'Brilliant golden spark fountains erupting from the river craft during the night regatta finale.',
    imageUrl: '/gallery/2.jpg',
  },
  {
    id: 3,
    title: 'Nocturnal Kayak & Flare Parade',
    category: 'Kayak Ballet',
    edition: '97th Regatta',
    caption: 'Illuminated boats gliding across the dark river amidst violet and amber smoke flares.',
    imageUrl: '/gallery/kayak-flare-parade.jpg',
  },
  {
    id: 4,
    title: 'Twilight Fleet & Spark Trails',
    category: 'Arrow Formation',
    edition: '98th Regatta',
    caption: 'LED-lit boats slicing across the Mula waters with blazing spark trails and glowing reflections.',
    imageUrl: '/gallery/arrow-formation-spark.jpg',
  },
  {
    id: 5,
    title: 'Blazing Mashaal Fire Crown',
    category: 'Mashaal Dance',
    edition: '98th Regatta',
    caption: 'A towering geometric fire structure burning brightly over the dark river waters.',
    imageUrl: '/gallery/mashaal-fire-crown.jpg',
  },
  {
    id: 6,
    title: 'Multi-Oar Racing Sprint Heats',
    category: 'Shell Games',
    edition: '98th Regatta',
    caption: 'Competitive fours and doubles shells racing down the Mula River 500m course.',
    imageUrl: '/events/shell-games.jpg',
  },
  {
    id: 7,
    title: 'Illuminated Night Punt Formation',
    category: 'Punt Formations',
    edition: '97th Regatta',
    caption: 'Flat-bottomed punts linked in glowing geometric lines across the calm night basin.',
    imageUrl: '/gallery/7.jpg',
  },
  {
    id: 8,
    title: 'COEP Illuminated Torch Crest',
    category: 'Atmosphere & Heritage',
    edition: '98th Regatta',
    caption: 'Glowing COEP lettering reflecting across the still Mula River during the evening showcase.',
    imageUrl: '/gallery/8.jpg',
  },
  {
    id: 10,
    title: 'Mula Basin Fleet Formation',
    category: 'Punt Formations',
    edition: '97th Regatta',
    caption: 'Full river basin formation of single, tandem, and four-person craft in synchronized alignment.',
    imageUrl: '/gallery/10.jpg',
  },
  {
    id: 11,
    title: 'Sangam Bridge Illumination',
    category: 'Atmosphere & Heritage',
    edition: '98th Regatta',
    caption: 'Historic COEP Boat Club lit up in royal gold and amber across the riverfront.',
    imageUrl: '/gallery/11.jpg',
  },
  {
    id: 12,
    title: 'Twilight Arrow Launch',
    category: 'Arrow Formation',
    edition: '97th Regatta',
    caption: 'Leading scull setting the vector for the fleet to lock into the classic arrow configuration.',
    imageUrl: '/gallery/12.jpg',
  },
  {
    id: 13,
    title: 'The Great Flame Circle',
    category: 'Mashaal Dance',
    edition: '98th Regatta',
    caption: 'A glowing ring of fire reflected endlessly across the glassy surface of the Mula river.',
    imageUrl: '/gallery/13.jpg',
  },
  {
    id: 14,
    title: 'Double Scull Head-to-Head',
    category: 'Shell Games',
    edition: '98th Regatta',
    caption: 'Fierce department collegiate rivalry racing towards the Judges Finish Tower.',
    imageUrl: '/events/shell-games.jpg',
  },
  {
    id: 15,
    title: 'Glow-in-the-Dark Paddle Flourish',
    category: 'Kayak Ballet',
    edition: '97th Regatta',
    caption: 'Kayak rowers spinning illuminated twin blades in harmonic circular sync.',
    imageUrl: '/gallery/15.jpg',
  },
  {
    id: 16,
    title: 'Wooden Punt Fleet Lineup',
    category: 'Punt Formations',
    edition: '98th Regatta',
    caption: 'Traditional 1928-design teak and sal wood punts awaiting the flag off ceremony.',
    imageUrl: '/gallery/16.jpg',
  },
  {
    id: 17,
    title: 'Centenary Countdown Cheers',
    category: 'Atmosphere & Heritage',
    edition: '98th Regatta',
    caption: 'Student volunteers and boat club crew celebrating a triumphant regatta conclusion.',
    imageUrl: '/gallery/17.jpg',
  },
  {
    id: 18,
    title: 'Twin Arrowhead Maneuver',
    category: 'Arrow Formation',
    edition: '98th Regatta',
    caption: 'Two parallel arrow wedges converging gracefully in the center of the aquatic grid.',
    imageUrl: '/gallery/18.jpg',
  },
  {
    id: 19,
    title: 'Torchbearer Salute',
    category: 'Mashaal Dance',
    edition: '98th Regatta',
    caption: 'Solo stroke rower holding the ceremonial mashaal high in tribute to 99 years of heritage.',
    imageUrl: '/gallery/19.jpg',
  },
  {
    id: 20,
    title: 'Sprint Finish Stroke Surge',
    category: 'Shell Games',
    edition: '97th Regatta',
    caption: 'Rowers digging in for the final 100-meter dash with maximum cadence and power.',
    imageUrl: '/events/shell-games.jpg',
  },
  {
    id: 21,
    title: 'Kayak Wave Fan Formation',
    category: 'Kayak Ballet',
    edition: '98th Regatta',
    caption: 'Nine kayaks spreading outward like an illuminated peacock feather fan on the water.',
    imageUrl: '/gallery/21.jpg',
  },
  {
    id: 22,
    title: 'The Grand Human Arch',
    category: 'Punt Formations',
    edition: '98th Regatta',
    caption: 'Interlocking arms and bamboo poles forming a living nautical arch over the Mula river.',
    imageUrl: '/gallery/22.jpg',
  },
  {
    id: 23,
    title: 'Historic Boathouse at Twilight',
    category: 'Atmosphere & Heritage',
    edition: '98th Regatta',
    caption: 'The century-old heritage clubhouse overlooking the glistening ripples of the river.',
    imageUrl: '/gallery/23.jpg',
  },
  {
    id: 24,
    title: 'Luminescent Diamond Formation',
    category: 'Arrow Formation',
    edition: '97th Regatta',
    caption: 'Boats shifting seamlessly from arrowhead to diamond formation during the night show.',
    imageUrl: '/gallery/24.jpg',
  },
  {
    id: 25,
    title: 'The Fire Waterfall Effect',
    category: 'Mashaal Dance',
    edition: '98th Regatta',
    caption: 'Sequential dipping of torches creating a cascading wave of golden embers on the water.',
    imageUrl: '/gallery/25.jpg',
  },
  {
    id: 26,
    title: 'Coxswain Tactical Callout',
    category: 'Shell Games',
    edition: '98th Regatta',
    caption: 'Coxswain directing stroke rate through the rudder cables in the heat of competition.',
    imageUrl: '/events/shell-games.jpg',
  },
  {
    id: 27,
    title: 'Ribbon Dance of Kayaks',
    category: 'Kayak Ballet',
    edition: '98th Regatta',
    caption: 'Twin kayaks carving infinity loops around central floating buoys with glowing paddles.',
    imageUrl: '/gallery/27.jpg',
  },
  {
    id: 28,
    title: 'Punt Flag Bearers Ceremony',
    category: 'Punt Formations',
    edition: '97th Regatta',
    caption: 'COEP and Regatta standard flags hoisted proudly atop balancing punt captains.',
    imageUrl: '/gallery/28.jpg',
  },
  {
    id: 29,
    title: 'Faculty & Alumni Honor Guard',
    category: 'Atmosphere & Heritage',
    edition: '98th Regatta',
    caption: 'Veteran rowers from batches dating back to 1965 witnessing the next generation.',
    imageUrl: '/gallery/29.jpg',
  },
  {
    id: 30,
    title: 'Piercing the Night Arrow',
    category: 'Arrow Formation',
    edition: '98th Regatta',
    caption: 'Ultra-bright LED stern markers carving straight trails in the dark Pune water.',
    imageUrl: '/gallery/30.jpg',
  },
  {
    id: 31,
    title: 'Climax of the Mashaal Rhapsody',
    category: 'Mashaal Dance',
    edition: '98th Regatta',
    caption: 'All 30 torches raised in unison as the regatta anthem roars from the sound systems.',
    imageUrl: '/gallery/31.jpg',
  },
  {
    id: 32,
    title: 'Single Sculler Golden Catch',
    category: 'Shell Games',
    edition: '98th Regatta',
    caption: 'Athlete pulling the catch phase in serene morning reflection of the Sangam trees.',
    imageUrl: '/events/shell-games.jpg',
  },
  {
    id: 33,
    title: 'Interlocking Kayak Helix',
    category: 'Kayak Ballet',
    edition: '98th Regatta',
    caption: 'Continuous double-helix pattern executed without a single oar clash.',
    imageUrl: '/gallery/33.jpg',
  },
  {
    id: 34,
    title: 'Riverbank Fireworks Finale',
    category: 'Atmosphere & Heritage',
    edition: '98th Regatta',
    caption: 'Golden fireworks exploding over the Wellesley Bridge to celebrate another glorious edition.',
    imageUrl: '/gallery/34.jpg',
  },
  {
    id: 35,
    title: 'Passing the Torch to the Centenary',
    category: 'Mashaal Dance',
    edition: '98th Regatta',
    caption: 'Final salute towards the historic 100th year milestone of the COEP Boat Club.',
    imageUrl: '/gallery/35.jpg',
  },
];

type SortOrder = 'default' | 'newest' | 'title';

export default function GalleryPage() {
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(GALLERY_DATA);
  const [selectedCat, setSelectedCat] = useState<string>('All');
  const [sortOrder, setSortOrder] = useState<SortOrder>('default');
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

  useEffect(() => {
    async function loadDynamicGallery() {
      if (!isSupabaseConfigured) return;
      try {
        const { data } = await supabase
          .from('gallery')
          .select('*')
          .eq('status', 'published')
          .order('display_order', { ascending: true });

        if (data && data.length > 0) {
          const mapped: GalleryItem[] = data
            .filter((d: any) => d.title !== 'Sangam Bridge River Sprints')
            .map((d: any) => {
              const normalizedCategory = d.category === 'Shell Races' ? 'Shell Games' : d.category;
              let resolvedImage = d.image_url;
              if (d.title === 'Nocturnal Kayak & Flare Parade') {
                resolvedImage = '/gallery/kayak-flare-parade.jpg';
              } else if (d.title === 'Twilight Fleet & Spark Trails') {
                resolvedImage = '/gallery/arrow-formation-spark.jpg';
              } else if (d.title === 'Blazing Mashaal Fire Crown') {
                resolvedImage = '/gallery/mashaal-fire-crown.jpg';
              } else if (normalizedCategory === 'Shell Games') {
                resolvedImage = '/events/shell-games.jpg';
              }
              return {
                id: d.id,
                title: d.title,
                category: normalizedCategory,
                edition: d.edition || '99th Regatta',
                caption: d.caption || d.description || '',
                imageUrl: resolvedImage,
              };
            });
          setGalleryItems(mapped);
        }
      } catch (err) {
        console.error('Failed to load dynamic gallery from Supabase:', err);
      }
    }
    loadDynamicGallery();
  }, []);

  const categories = [
    'All',
    'Mashaal Dance',
    'Kayak Ballet',
    'Shell Games',
    'Punt Formations',
    'Arrow Formation',
    'Atmosphere & Heritage',
  ];

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: galleryItems.length };
    galleryItems.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    return counts;
  }, [galleryItems]);

  // Filter & Sort
  const filteredItems = useMemo(() => {
    let items = galleryItems.filter(
      (item) => selectedCat === 'All' || item.category === selectedCat
    );

    if (sortOrder === 'newest') {
      items = [...items].reverse();
    } else if (sortOrder === 'title') {
      items = [...items].sort((a, b) => a.title.localeCompare(b.title));
    }

    return items;
  }, [galleryItems, selectedCat, sortOrder]);

  // Modal navigation indices
  const currentModalIndex = activeItem ? filteredItems.findIndex((it) => it.id === activeItem.id) : -1;

  useEffect(() => {
    if (!activeItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveItem(null);
      else if (e.key === 'ArrowRight') {
        if (currentModalIndex >= 0 && currentModalIndex < filteredItems.length - 1) {
          setActiveItem(filteredItems[currentModalIndex + 1]);
        } else if (filteredItems.length > 0) {
          setActiveItem(filteredItems[0]);
        }
      } else if (e.key === 'ArrowLeft') {
        if (currentModalIndex > 0) {
          setActiveItem(filteredItems[currentModalIndex - 1]);
        } else if (filteredItems.length > 0) {
          setActiveItem(filteredItems[filteredItems.length - 1]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeItem, currentModalIndex, filteredItems]);

  const handleNextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentModalIndex >= 0 && currentModalIndex < filteredItems.length - 1) {
      setActiveItem(filteredItems[currentModalIndex + 1]);
    } else {
      setActiveItem(filteredItems[0]);
    }
  };

  const handlePrevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentModalIndex > 0) {
      setActiveItem(filteredItems[currentModalIndex - 1]);
    } else {
      setActiveItem(filteredItems[filteredItems.length - 1]);
    }
  };

  return (
    <PageWrapper className="min-h-screen bg-obsidian px-4 sm:px-6 pt-32 pb-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          kicker="Official Visual Archive"
          title="Media Hub & Gallery"
          subtitle={`All ${galleryItems.length} official photographs from the Mula River Boat Club archives — featuring Mashaal Dance, Kayak Ballet, Shell Games, Punt Pyramids, and Arrow Formations.`}
        />

        {/* Toolbar: Category Filters & Sorter */}
        <div className="mb-10 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-molten-gold/15 pb-6">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap justify-center md:justify-start gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCat(cat)}
                className={`rounded-lg px-3.5 py-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                  selectedCat === cat
                    ? 'btn-heritage-primary shadow-sm'
                    : 'border border-river-mist text-steel hover:border-molten-gold hover:text-steel-light bg-river-surface/60'
                }`}
              >
                <span>{cat}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                  selectedCat === cat ? 'bg-black/20 !text-current' : 'bg-river-abyss text-steel-dim'
                }`}>
                  {categoryCounts[cat] || 0}
                </span>
              </button>
            ))}
          </div>

          {/* Sort Control */}
          <div className="flex items-center gap-2 self-center md:self-auto flex-shrink-0">
            <ArrowUpDown size={14} className="text-molten-gold" />
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              className="rounded-xl border border-molten-gold/25 bg-river-surface px-3 py-1.5 text-xs text-steel-light font-medium focus:border-molten-gold focus:outline-none"
            >
              <option value="default">Sort: Default Order</option>
              <option value="newest">Sort: Newest First</option>
              <option value="title">Sort: Title (A – Z)</option>
            </select>
          </div>
        </div>

        {/* Masonry-Style Gallery Grid */}
        <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filteredItems.map((item, i) => (
            <motion.div
              key={item.id}
              layoutId={`gallery-card-${item.id}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: Math.min(i * 0.025, 0.35), ease: [0.16, 1, 0.3, 1] }}
              onClick={() => setActiveItem(item)}
              className="group relative cursor-pointer overflow-hidden rounded-xl border border-river-mist bg-river-abyss aspect-[4/5] flex flex-col justify-end p-5 shadow-sm transition-transform duration-300 hover:-translate-y-1"
            >
              {/* Photographic Background */}
              <img
                src={item.imageUrl}
                alt={item.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
              {/* Strong Bottom Scrim for Guaranteed Legibility */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14] via-[#0B0E14]/55 to-transparent pointer-events-none" />

              {/* High-Contrast Information Overlay */}
              <div className="relative z-10 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-[#0B0E14]/85 px-2.5 py-0.5 text-[9px] font-mono font-bold uppercase tracking-wider !text-[#FAF6EE] backdrop-blur-sm border border-[#D4AF37]/45">
                    {item.category}
                  </span>
                  <span className="font-mono text-[10px] font-semibold !text-[#F3E2A3]">#{item.id}</span>
                </div>
                <h4 className="font-cinzel text-sm sm:text-base font-bold !text-[#FAF6EE] group-hover:!text-[#F3E2A3] transition-colors line-clamp-1">
                  {item.title}
                </h4>
                <p className="text-[11px] !text-[#E2E8F0] leading-snug line-clamp-2 font-normal">
                  {item.caption}
                </p>
              </div>

              {/* Zoom pill indicator */}
              <div className="absolute top-3.5 right-3.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/75 text-molten-gold opacity-0 group-hover:opacity-100 transition-opacity border border-molten-gold/40">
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
              className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md"
            >
              <motion.div
                layoutId={`gallery-card-${activeItem.id}`}
                transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-4xl w-full rounded-2xl border border-white/15 bg-[#0d1017] p-4 sm:p-6 shadow-2xl overflow-hidden flex flex-col"
              >
                {/* Close Button */}
                <button
                  onClick={() => setActiveItem(null)}
                  className="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/80 text-steel hover:text-white border border-molten-gold/40 transition-colors"
                >
                  <X size={18} />
                </button>

                {/* Left Arrow Navigation */}
                <button
                  onClick={handlePrevPhoto}
                  className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-black/80 text-champagne hover:text-molten-gold border border-molten-gold/40 shadow-xl hover:scale-110 transition-all"
                  aria-label="Previous photograph"
                >
                  <ChevronLeft size={22} />
                </button>

                {/* Right Arrow Navigation */}
                <button
                  onClick={handleNextPhoto}
                  className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-black/80 text-champagne hover:text-molten-gold border border-molten-gold/40 shadow-xl hover:scale-110 transition-all"
                  aria-label="Next photograph"
                >
                  <ChevronRight size={22} />
                </button>

                {/* High-res Image Preview */}
                <div className="w-full max-h-[65vh] aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden border border-molten-gold/30 mb-4 bg-black flex items-center justify-center">
                  <img
                    src={activeItem.imageUrl}
                    alt={activeItem.title}
                    className="w-full h-full object-contain"
                  />
                </div>

                {/* Image Details */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2 border-t border-white/15">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase tracking-widest !text-[#D4AF37] block">
                      {activeItem.edition} • {activeItem.category} • Photo #{activeItem.id}
                    </span>
                    <h3 className="font-cinzel text-lg sm:text-2xl font-bold !text-[#FAF6EE]">
                      {activeItem.title}
                    </h3>
                    <p className="text-xs sm:text-sm !text-[#E2E8F0] leading-relaxed max-w-2xl font-normal">
                      {activeItem.caption}
                    </p>
                  </div>

                  <span className="text-[11px] font-mono !text-[#94A3B8] shrink-0">
                    {currentModalIndex + 1} / {filteredItems.length}
                  </span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageWrapper>
  );
}

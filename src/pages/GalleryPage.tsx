import React, { useState, useEffect, useMemo } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import ResponsiveImage from '@/components/ui/ResponsiveImage';

interface GalleryItem {
  id: number;
  title: string;
  category:
    | 'Mashaal Dance'
    | 'Kayak Ballet'
    | 'Shell Games'
    | 'Punt Formations'
    | 'Arrow Formation'
    | 'Atmosphere & Heritage';
  edition: string;
  caption: string;
  imageUrl: string;
  featured?: boolean;
}

const INITIAL_GALLERY: GalleryItem[] = [
  {
    id: 1,
    title: 'Triveni Flag Salute on Kayaks',
    category: 'Kayak Ballet',
    edition: '98th Regatta',
    caption: 'Team kayakers raising the Indian national flag amidst tricolor smoke flares.',
    imageUrl: '/gallery/1.jpg',
    featured: true,
  },
  {
    id: 2,
    title: 'Riverfront Pyrotechnic Fountain',
    category: 'Atmosphere & Heritage',
    edition: '98th Regatta',
    caption: 'Spark fountains rising from the river craft during the night finale.',
    imageUrl: '/gallery/2.jpg',
  },
  {
    id: 3,
    title: 'Nocturnal Kayak & Flare Parade',
    category: 'Kayak Ballet',
    edition: '97th Regatta',
    caption: 'Illuminated kayaks gliding across the dark river amidst violet and amber flares.',
    imageUrl: '/gallery/kayak-flare-parade.jpg',
  },
  {
    id: 5,
    title: 'Blazing Mashaal Fire Crown',
    category: 'Mashaal Dance',
    edition: '98th Regatta',
    caption: 'A towering geometric fire structure burning over the dark river waters.',
    imageUrl: '/gallery/mashaal-fire-crown.jpg',
    featured: true,
  },
  {
    id: 6,
    title: 'Multi-Oar Racing Sprint Heats',
    category: 'Shell Games',
    edition: '98th Regatta',
    caption: 'Competitive fours and doubles shells racing down the Mula River 500m course.',
    imageUrl: '/gallery/6.jpg',
  },
  {
    id: 7,
    title: 'Illuminated Night Punt Formation',
    category: 'Punt Formations',
    edition: '97th Regatta',
    caption: 'Flat-bottomed punts linked in glowing geometric lines across the night basin.',
    imageUrl: '/gallery/7.jpg',
  },
  {
    id: 8,
    title: 'COEP Illuminated Torch Crest',
    category: 'Atmosphere & Heritage',
    edition: '98th Regatta',
    caption: 'Glowing COEP lettering reflecting across the still Mula River.',
    imageUrl: '/gallery/8.jpg',
  },
  {
    id: 10,
    title: 'Mula Basin Fleet Formation',
    category: 'Punt Formations',
    edition: '97th Regatta',
    caption: 'Full river basin formation of single, tandem, and four-person craft.',
    imageUrl: '/gallery/10.jpg',
    featured: true,
  },
  {
    id: 11,
    title: 'Sangam Bridge Illumination',
    category: 'Atmosphere & Heritage',
    edition: '98th Regatta',
    caption: 'COEP Boat Club lit up in amber across the riverfront.',
    imageUrl: '/gallery/11.jpg',
  },
  {
    id: 12,
    title: 'Twilight Arrow Launch',
    category: 'Arrow Formation',
    edition: '97th Regatta',
    caption: 'Leading scull setting the vector for the fleet arrow configuration.',
    imageUrl: '/gallery/12.jpg',
  },
  {
    id: 13,
    title: 'The Great Flame Circle',
    category: 'Mashaal Dance',
    edition: '98th Regatta',
    caption: 'A ring of fire reflected across the glassy surface of the Mula River.',
    imageUrl: '/gallery/13.jpg',
  },
  {
    id: 18,
    title: 'Star Punt Night Formation',
    category: 'Punt Formations',
    edition: '98th Regatta',
    caption: 'Interlocked wooden punts lined with warm kerosene lights on dark water.',
    imageUrl: '/gallery/18.jpg',
  },
  {
    id: 19,
    title: 'Mashaal Torch Line',
    category: 'Mashaal Dance',
    edition: '98th Regatta',
    caption: 'Torchbearers lining the bank with mirrored reflections on the Mula.',
    imageUrl: '/gallery/19.jpg',
  },
  {
    id: 21,
    title: 'Evening Mashaal Arc',
    category: 'Mashaal Dance',
    edition: '98th Regatta',
    caption: 'Synchronized torch formation illuminating the water surface.',
    imageUrl: '/gallery/21.jpg',
  },
  {
    id: 23,
    title: 'Mashaal Fire Crown Reflection',
    category: 'Mashaal Dance',
    edition: '98th Regatta',
    caption: 'Flaming bamboo frame reflected vertically across the night river.',
    imageUrl: '/gallery/23.jpg',
  },
];

const CATEGORIES = [
  'All',
  'Mashaal Dance',
  'Kayak Ballet',
  'Shell Games',
  'Punt Formations',
  'Arrow Formation',
  'Atmosphere & Heritage',
] as const;

export default function GalleryPage() {
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(INITIAL_GALLERY);
  const [selectedCat, setSelectedCat] = useState<string>('All');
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
            .filter(
              (d: any) =>
                d.title !== 'Sangam Bridge River Sprints' &&
                d.title !== 'Twilight Fleet & Spark Trails'
            )
            .map((d: any, index: number) => {
              const normalizedCategory = d.category === 'Shell Races' ? 'Shell Games' : d.category;
              let resolvedImage = d.image_url;
              if (d.title === 'Nocturnal Kayak & Flare Parade') {
                resolvedImage = '/gallery/kayak-flare-parade.jpg';
              } else if (d.title === 'Blazing Mashaal Fire Crown') {
                resolvedImage = '/gallery/mashaal-fire-crown.jpg';
              } else if (normalizedCategory === 'Shell Games') {
                resolvedImage = '/gallery/6.jpg';
              }
              return {
                id: d.id,
                title: d.title,
                category: normalizedCategory,
                edition: d.edition || '99th Regatta',
                caption: d.caption || d.description || '',
                imageUrl: resolvedImage,
                featured: index === 0 || index === 4,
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

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: galleryItems.length };
    galleryItems.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    return counts;
  }, [galleryItems]);

  const filteredItems = useMemo(
    () => galleryItems.filter((item) => selectedCat === 'All' || item.category === selectedCat),
    [galleryItems, selectedCat]
  );

  const currentModalIndex = activeItem
    ? filteredItems.findIndex((it) => it.id === activeItem.id)
    : -1;

  useEffect(() => {
    if (!activeItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveItem(null);
      } else if (e.key === 'ArrowRight' && filteredItems.length > 0) {
        const nextIdx = (currentModalIndex + 1) % filteredItems.length;
        setActiveItem(filteredItems[nextIdx] ?? null);
      } else if (e.key === 'ArrowLeft' && filteredItems.length > 0) {
        const prevIdx = (currentModalIndex - 1 + filteredItems.length) % filteredItems.length;
        setActiveItem(filteredItems[prevIdx] ?? null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeItem, currentModalIndex, filteredItems]);

  const stepPhoto = (delta: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (filteredItems.length === 0) return;
    const nextIdx = (currentModalIndex + delta + filteredItems.length) % filteredItems.length;
    setActiveItem(filteredItems[nextIdx] ?? null);
  };

  return (
    <div className="min-h-screen bg-[#07090F] text-[#F2EBDD] pt-28 pb-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <header className="max-w-3xl pb-10 border-b border-[#1E3843]">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#FF8A2A]">
            Visual Archive
          </p>
          <h1 className="mt-3 font-cinzel text-4xl sm:text-6xl font-semibold text-[#F2EBDD]">
            Regatta Gallery
          </h1>
          <p className="mt-3 text-base text-[#C9C3B8] leading-relaxed">
            {galleryItems.length} photographs from the COEP Boat Club on the Mula River. Click any photograph to inspect full screen; use Left/Right keys to navigate.
          </p>
        </header>

        {/* Category Filter Bar */}
        <div className="py-6 border-b border-[#1E3843] flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const count = categoryCounts[cat] || 0;
            if (cat !== 'All' && count === 0) return null;
            const active = selectedCat === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`inline-flex items-center gap-2 rounded px-3.5 py-2 font-mono text-xs uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A2A] ${
                  active
                    ? 'bg-[#A8261F] text-[#F2EBDD]'
                    : 'border border-[#1E3843] bg-[#10252D]/45 text-[#C9C3B8] hover:text-[#F2EBDD]'
                }`}
              >
                <span>{cat}</span>
                <span className="text-[11px] opacity-80">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Mixed-Size Editorial Photo Grid */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 auto-rows-[260px]">
          {filteredItems.map((item, i) => {
            const isLarge = item.featured || i % 5 === 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveItem(item)}
                className={`group relative overflow-hidden border border-[#1E3843] bg-[#10252D] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A2A] ${
                  isLarge ? 'sm:col-span-2 lg:row-span-2' : ''
                }`}
              >
                <ResponsiveImage
                  src={item.imageUrl}
                  alt={item.title}
                  width={900}
                  height={650}
                  sizes={isLarge ? '(max-width: 1024px) 100vw, 66vw' : '(max-width: 640px) 100vw, 33vw'}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07090F] via-[#07090F]/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#FF8A2A]">
                    {item.category} &bull; {item.edition}
                  </p>
                  <h2 className="mt-1 font-cinzel text-lg sm:text-xl font-semibold text-[#F2EBDD]">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-xs text-[#C9C3B8] line-clamp-2">
                    {item.caption}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Keyboard-Friendly Lightbox */}
      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setActiveItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#07090F]/95 p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl border border-[#1E3843] bg-[#07090F]"
          >
            <button
              type="button"
              onClick={() => setActiveItem(null)}
              aria-label="Close lightbox"
              className="absolute top-3 right-3 z-20 flex h-10 w-10 items-center justify-center rounded border border-[#1E3843] bg-[#07090F]/90 text-[#F2EBDD] hover:border-[#FF8A2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A2A]"
            >
              <X size={18} />
            </button>

            <div className="relative flex items-center justify-center bg-black">
              <button
                type="button"
                onClick={(e) => stepPhoto(-1, e)}
                aria-label="Previous photograph"
                className="absolute left-3 z-20 flex h-10 w-10 items-center justify-center rounded border border-[#1E3843] bg-[#07090F]/90 text-[#F2EBDD] hover:border-[#FF8A2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A2A]"
              >
                <ChevronLeft size={20} />
              </button>

              <img
                src={activeItem.imageUrl}
                alt={activeItem.title}
                className="max-h-[72vh] w-auto object-contain"
              />

              <button
                type="button"
                onClick={(e) => stepPhoto(1, e)}
                aria-label="Next photograph"
                className="absolute right-3 z-20 flex h-10 w-10 items-center justify-center rounded border border-[#1E3843] bg-[#07090F]/90 text-[#F2EBDD] hover:border-[#FF8A2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A2A]"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            <div className="border-t border-[#1E3843] bg-[#10252D]/40 p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#FF8A2A]">
                  {activeItem.category} &bull; {activeItem.edition}
                </p>
                <h3 className="mt-1 font-cinzel text-xl font-semibold text-[#F2EBDD]">
                  {activeItem.title}
                </h3>
                <p className="mt-1 text-sm text-[#C9C3B8]">{activeItem.caption}</p>
              </div>
              <span className="font-mono text-xs text-[#9CA3AF] shrink-0">
                {currentModalIndex + 1} / {filteredItems.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

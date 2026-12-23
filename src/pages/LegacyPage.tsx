import { LOGBOOK_CHAPTERS, REGATTA_METADATA } from '@/data/regattaData';
import ResponsiveImage from '@/components/ui/ResponsiveImage';

const ARCHIVE_IMAGES: Record<string, { src: string; caption: string }> = {
  '1928': {
    src: '/gallery/6.jpg',
    caption: 'Racing shells on the Mula River course, Pune',
  },
  '1944': {
    src: '/gallery/mashaal-fire-crown.jpg',
    caption: 'Ceremonial Mashaal fire crown on the night river',
  },
  '1976': {
    src: '/gallery/3.jpg',
    caption: 'Synchronized night formation on the Mula basin',
  },
  '2005': {
    src: '/gallery/4.jpg',
    caption: 'Illuminated river fleet and pyrotechnic reflections',
  },
  '2027': {
    src: '/gallery/5.jpg',
    caption: '99th COEP Boat Club Regatta — Forge in Legacy',
  },
};

export default function LegacyPage() {
  const chapters = [...LOGBOOK_CHAPTERS].sort((a, b) => Number(a.year) - Number(b.year));

  return (
    <div className="min-h-screen bg-[#F2EBDD] text-[#1C1917] pt-28 pb-24">
      <div className="mx-auto max-w-5xl px-6 lg:px-8">
        {/* Paper Header */}
        <header className="border-b border-[#1C1917]/20 pb-10">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#A8261F]">
            1928 – 2027 &bull; COEP Boat Club Archive
          </p>
          <h1 className="mt-3 font-cinzel text-4xl sm:text-6xl font-semibold text-[#1C1917]">
            Legacy on the Mula
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#3F3B37] leading-relaxed">
            Ninety-nine years of student-led rowing, wooden punts, and Mashaal traditions on the banks of the Mula River, leading up to {REGATTA_METADATA.eventDateLabel}.
          </p>
        </header>

        {/* Simple Scroll Timeline with Archive Images */}
        <div className="relative mt-14 space-y-16 border-l-2 border-[#A8261F]/35 pl-6 sm:pl-10">
          {chapters.map((chapter) => {
            const media = ARCHIVE_IMAGES[chapter.year] || {
              src: '/gallery/1.jpg',
              caption: chapter.title,
            };

            return (
              <article key={chapter.id} className="relative">
                {/* Timeline Dot */}
                <span
                  aria-hidden="true"
                  className="absolute -left-[33px] sm:-left-[49px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-[#F2EBDD] bg-[#A8261F]"
                />

                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                  <div className="md:col-span-7 space-y-3">
                    <div className="flex flex-wrap items-baseline gap-3">
                      <span className="font-cinzel text-4xl sm:text-5xl font-semibold text-[#1C1917]">
                        {chapter.year}
                      </span>
                      <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#A8261F]">
                        {chapter.subtitle}
                      </span>
                    </div>

                    <h2 className="font-cinzel text-2xl sm:text-3xl font-semibold text-[#1C1917]">
                      {chapter.title}
                    </h2>

                    <p className="text-base leading-relaxed text-[#292524]">
                      {chapter.text}
                    </p>

                    {chapter.highlights && chapter.highlights.length > 0 && (
                      <ul className="pt-2 space-y-1.5 text-sm text-[#3F3B37]">
                        {chapter.highlights.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="font-mono text-[#A8261F]">&mdash;</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <p className="pt-2 font-mono text-xs text-[#57534E]">
                      Recorded by {chapter.author}
                    </p>
                  </div>

                  <figure className="md:col-span-5">
                    <div className="aspect-[16/11] w-full overflow-hidden border border-[#1C1917]/20 bg-[#E5DEC9]">
                      <ResponsiveImage
                        src={media.src}
                        alt={`${chapter.year} — ${media.caption}`}
                        width={800}
                        height={550}
                        sizes="(max-width: 768px) 100vw, 42vw"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <figcaption className="mt-2 font-mono text-[11px] text-[#57534E]">
                      {chapter.year} &bull; {media.caption}
                    </figcaption>
                  </figure>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState, lazy, Suspense } from 'react';
import formationsData from '@/data/flameFormations.json';
import ResponsiveImage from '@/components/ui/ResponsiveImage';

const FireOnWaterCanvas = lazy(() => import('./FireOnWaterCanvas'));

const FORMATIONS = formationsData.formations;

function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export default function FireOnWaterSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [readyAfterPaint, setReadyAfterPaint] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [manualStage, setManualStage] = useState<number | null>(null);
  const [useFallback, setUseFallback] = useState(false);

  // Check reduced motion, WebGL support, and low-end hardware
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lowCpu = navigator.hardwareConcurrency ? navigator.hardwareConcurrency <= 2 : false;
    if (prefersReduced || lowCpu || !canUseWebGL()) {
      setUseFallback(true);
      return;
    }

    // Lazy-load 3D after initial paint
    const timer = window.setTimeout(() => setReadyAfterPaint(true), 250);
    return () => window.clearTimeout(timer);
  }, []);

  // Pause rendering when off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { rootMargin: '100px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Scroll-driven morph progress across the section (0..1)
  useEffect(() => {
    if (useFallback) return;
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height + window.innerHeight * 0.6;
      const passed = window.innerHeight * 0.85 - rect.top;
      const raw = Math.max(0, Math.min(1, passed / total));
      setScrollProgress(raw);
      setManualStage(null);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [useFallback]);

  const effectiveProgress =
    manualStage !== null ? manualStage / Math.max(1, FORMATIONS.length - 1) : scrollProgress;

  const activeIndex =
    effectiveProgress < 0.34 ? 0 : effectiveProgress < 0.72 ? 1 : 2;

  return (
    <section
      ref={sectionRef}
      className="border-t border-[#1E3843] bg-[#07090F] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Copy & Formation Selector */}
          <div className="lg:col-span-5 space-y-5">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#FF8A2A]">
              Fire on Water
            </p>
            <h2 className="font-cinzel text-3xl sm:text-5xl font-semibold text-[#F2EBDD] leading-tight">
              Light held steady on dark water.
            </h2>
            <p className="text-sm sm:text-base text-[#C9C3B8] leading-relaxed">
              As you scroll, kerosene torch formations morph across the Mula River surface — from interlocked wooden punts to the arrow formation and the 99th edition emblem.
            </p>

            <div className="pt-4 border-t border-[#1E3843] flex flex-wrap gap-3">
              {FORMATIONS.map((f, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setManualStage(idx)}
                    className={`px-3.5 py-2 rounded border font-mono text-xs uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A2A] ${
                      isActive
                        ? 'border-[#FF8A2A] bg-[#10252D] text-[#FF8A2A]'
                        : 'border-[#1E3843] bg-[#07090F] text-[#C9C3B8] hover:border-[#FF8A2A]/60 hover:text-[#F2EBDD]'
                    }`}
                  >
                    0{idx + 1} {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 3D Flame Stage (or Still Photo Fallback) */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#1E3843] bg-[#07090F]">
              {useFallback || !readyAfterPaint ? (
                <ResponsiveImage
                  src={activeIndex === 2 ? '/gallery/23.jpg' : activeIndex === 1 ? '/gallery/21.jpg' : '/gallery/18.jpg'}
                  alt={`${FORMATIONS[activeIndex]?.label ?? 'Night formation'} on the Mula River`}
                  width={1280}
                  height={800}
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="h-full w-full object-cover"
                />
              ) : (
                <Suspense
                  fallback={
                    <ResponsiveImage
                      src="/gallery/18.jpg"
                      alt="Mula River night formation"
                      width={1280}
                      height={800}
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="h-full w-full object-cover"
                    />
                  }
                >
                  <FireOnWaterCanvas scrollProgress={effectiveProgress} inView={inView} />
                </Suspense>
              )}

              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#07090F]/85 via-transparent to-transparent px-4 py-3 flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-wider text-[#F2EBDD]">
                  {FORMATIONS[activeIndex]?.label}
                </span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#C9C3B8]">
                  {useFallback ? 'Still Archive View' : 'Scroll or Select'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

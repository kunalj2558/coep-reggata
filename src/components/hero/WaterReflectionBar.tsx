import { useEffect, useRef } from 'react';

/**
 * Subtle bottom water-reflection shimmer for the Hero.
 * Pauses automatically under prefers-reduced-motion.
 */
export default function WaterReflectionBar() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener('resize', onResize);

    const renderFrame = (timeMs: number) => {
      const t = timeMs * 0.0012;
      ctx.clearRect(0, 0, width, height);

      // Dark river reflection base
      const baseGrad = ctx.createLinearGradient(0, 0, 0, height);
      baseGrad.addColorStop(0, 'rgba(7, 9, 15, 0)');
      baseGrad.addColorStop(0.45, 'rgba(16, 37, 45, 0.52)');
      baseGrad.addColorStop(1, 'rgba(7, 9, 15, 0.96)');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle fire-on-water horizontal shimmer ribbons
      const ribbonCount = 14;
      for (let i = 0; i < ribbonCount; i++) {
        const yRatio = 0.28 + (i / ribbonCount) * 0.65;
        const y = yRatio * height;
        const wave = Math.sin(t * 1.4 + i * 0.9) * 26;
        const rw = (0.14 + (i % 3) * 0.07) * width;
        const rx = width * 0.52 + wave - rw * 0.5 + Math.cos(t + i) * 35;

        const grad = ctx.createLinearGradient(rx, y, rx + rw, y);
        grad.addColorStop(0, 'rgba(255, 138, 42, 0)');
        grad.addColorStop(0.5, `rgba(255, 138, 42, ${0.06 + (i % 4) * 0.025})`);
        grad.addColorStop(1, 'rgba(255, 138, 42, 0)');

        ctx.fillStyle = grad;
        ctx.fillRect(rx, y, rw, 2.2);
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    if (prefersReduced) {
      renderFrame(0);
    } else {
      rafId = requestAnimationFrame(renderFrame);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-36 sm:h-44 w-full"
    />
  );
}

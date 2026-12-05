import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Lenis from 'lenis';
import Navbar from '../components/navigation/Navbar';
import Footer from '../components/navigation/Footer';
import RowanAssistant from '../components/rowan/RowanAssistant';
import ScrollProgressBar from '../components/ui/ScrollProgressBar';
import RouteTransition from '../components/ui/RouteTransition';

export default function PublicLayout() {
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId: number;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-obsidian text-white relative">
      {/* Subtle archival paper grain texture */}
      <div aria-hidden="true" className="paper-grain-overlay fixed inset-0 z-[55]" />
      {/* Theatrical 1928 Archival Curtain between tab switches */}
      <RouteTransition />
      {/* Top River-Gold scroll progress thread */}
      <ScrollProgressBar />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      {/* Rowan AI Assistant & Audio Ambience */}
      <RowanAssistant />
    </div>
  );
}

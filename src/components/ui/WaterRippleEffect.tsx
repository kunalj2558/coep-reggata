import React, { useEffect, useState, useCallback } from 'react';
import { playWaterDropletSound } from '@/utils/audioHaptics';

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

export default function WaterRippleEffect() {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const handlePointerDown = useCallback((e: MouseEvent | TouchEvent) => {
    // Avoid running on reduced motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    let clientX = 0;
    let clientY = 0;

    if ('clientX' in e) {
      clientX = e.clientX;
      clientY = e.clientY;
    } else if (e.touches && e.touches.length > 0 && e.touches[0]) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      return;
    }

    // Play subtle organic aquatic droplet acoustic
    playWaterDropletSound();

    const newRipple: Ripple = {
      id: Date.now() + Math.random(),
      x: clientX,
      y: clientY,
      size: Math.floor(Math.random() * 20) + 70, // Natural organic variation 70-90px
    };

    setRipples((prev) => [...prev.slice(-12), newRipple]); // keep maximum 12 active ripples

    // Auto cleanup after wave animation finishes (850ms)
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== newRipple.id));
    }, 850);
  }, []);

  useEffect(() => {
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [handlePointerDown]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[999999] overflow-hidden select-none"
      aria-hidden="true"
    >
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className="water-wave-ripple"
          style={{
            left: `${ripple.x}px`,
            top: `${ripple.y}px`,
            width: `${ripple.size}px`,
            height: `${ripple.size}px`,
          }}
        >
          {/* Inner concentric secondary wave ring */}
          <span className="water-wave-inner" />
          {/* Subtle water crest center drop */}
          <span className="water-wave-drop" />
        </span>
      ))}
    </div>
  );
}

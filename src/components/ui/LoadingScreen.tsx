import { motion } from 'framer-motion';

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-obsidian">
      {/* Pulsing gold ring */}
      <motion.div
        className="h-16 w-16 rounded-full border-2 border-molten-gold/30"
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.4, 0.8, 0.4],
          borderColor: [
            'rgba(212,175,55,0.3)',
            'rgba(212,175,55,0.7)',
            'rgba(212,175,55,0.3)',
          ],
        }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <p className="mt-6 font-cinzel text-xs tracking-[0.4em] text-molten-gold/60">
        FORGED IN LEGACY
      </p>
    </div>
  );
}

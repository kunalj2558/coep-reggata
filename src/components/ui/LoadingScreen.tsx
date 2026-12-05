import { motion } from 'framer-motion';

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-obsidian">
      <div className="relative flex items-center justify-center">
        {/* Expanding water ring */}
        <motion.div
          className="absolute h-24 w-24 rounded-full border border-water-cyan/35"
          animate={{ scale: [0.9, 1.55, 0.9], opacity: [0.6, 0, 0.6] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        />
        {/* Rotating heritage brass ring */}
        <motion.div
          className="h-20 w-20 rounded-full border-2 border-molten-gold/40 border-t-molten-gold"
          animate={{ rotate: 360 }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
        />
        {/* 99 Crest */}
        <span className="absolute font-cinzel text-lg font-black tracking-wider text-champagne">
          99
        </span>
      </div>
      <motion.p
        initial={{ opacity: 0, letterSpacing: '0.2em' }}
        animate={{ opacity: 1, letterSpacing: '0.4em' }}
        transition={{ duration: 0.8 }}
        className="mt-6 font-cinzel text-xs font-bold text-molten-gold"
      >
        FORGED IN LEGACY
      </motion.p>
    </div>
  );
}

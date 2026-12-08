import { motion } from 'framer-motion';

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-obsidian px-6">
      <motion.img
        src="/regatta-99-logo.jpg"
        alt="99th Regatta - Legacy in Motion"
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
        className="regatta-logo-adaptive h-24 sm:h-28 w-auto object-contain mb-6"
      />
      <div className="relative flex items-center justify-center">
        {/* Expanding water ring */}
        <motion.div
          className="absolute h-16 w-16 rounded-full border border-water-cyan/35"
          animate={{ scale: [0.9, 1.5, 0.9], opacity: [0.6, 0, 0.6] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        />
        {/* Rotating heritage brass ring */}
        <motion.div
          className="h-12 w-12 rounded-full border-2 border-molten-gold/40 border-t-molten-gold"
          animate={{ rotate: 360 }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
        />
      </div>
      <motion.p
        initial={{ opacity: 0, letterSpacing: '0.2em' }}
        animate={{ opacity: 1, letterSpacing: '0.35em' }}
        transition={{ duration: 0.8 }}
        className="mt-5 font-cinzel text-xs font-bold text-molten-gold"
      >
        FORGED IN LEGACY
      </motion.p>
    </div>
  );
}

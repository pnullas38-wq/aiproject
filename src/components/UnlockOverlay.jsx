import { useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { playSound } from '../lib/audio';
import { useJarvis } from '../context/JarvisContext';
import { t } from '../i18n/translations';
import OrbScene from './OrbScene';

export default function UnlockOverlay({ onUnlock }) {
  const { settings, log } = useJarvis();
  const overlayRef = useRef(null);
  const ringsRef = useRef(null);

  const handleUnlock = useCallback(() => {
    if (settings.soundEnabled) playSound('unlock', settings.soundEnabled);
    log('Biometric authentication successful', 'system');

    gsap.timeline()
      .to(ringsRef.current, { scale: 2, opacity: 0, duration: 0.6, ease: 'power2.in' })
      .to(overlayRef.current, {
        opacity: 0,
        scale: 1.1,
        filter: 'blur(20px)',
        duration: 0.8,
        ease: 'power3.inOut',
        onComplete: onUnlock,
      }, '-=0.3');
  }, [onUnlock, settings.soundEnabled, log]);

  return (
    <motion.div
      ref={overlayRef}
      className="fixed inset-0 z-40 flex flex-col items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-navy/90 backdrop-blur-sm" />
      <div className="absolute inset-0 hologram-grid opacity-20" />

      <div ref={ringsRef} className="absolute flex items-center justify-center">
        <div className="w-96 h-96 rounded-full border border-cyan/20 animate-ring" />
        <div className="absolute w-80 h-80 rounded-full border border-electric/30 animate-ring-reverse" />
        <div className="absolute w-64 h-64 rounded-full border border-sky/20 animate-pulse" />
      </div>

      <motion.div
        className="relative z-10 flex flex-col items-center cursor-pointer select-none"
        onClick={handleUnlock}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <OrbScene compact />
        <motion.h2
          className="font-orbitron text-2xl blue-glow-text mt-6 tracking-wider"
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          JARVIS NEXUS
        </motion.h2>
        <p className="text-cyan/60 text-sm mt-2 font-rajdhani tracking-widest uppercase">
          {t(settings.language, 'unlock')}
        </p>
        <div className="mt-6 flex gap-1">
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.div
              key={i}
              className="w-8 h-1 rounded-full bg-cyan/40"
              animate={{ opacity: [0.3, 1, 0.3], scaleX: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.15 }}
            />
          ))}
        </div>
        <p className="text-[10px] text-slate-600 mt-4 font-orbitron tracking-[0.3em]">
          BIOMETRIC SCAN // NEURAL AUTH
        </p>
      </motion.div>
    </motion.div>
  );
}

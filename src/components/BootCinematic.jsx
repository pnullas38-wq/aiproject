import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const LINES = [
  'INITIALIZING NEURAL CORE',
  'LOADING HOLOGRAPHIC SHADERS',
  'SYNCING BIOMETRIC CHANNELS',
  'ARMING VOICE MATRIX',
  'JARVIS ONLINE',
];

export default function BootCinematic({ onComplete }) {
  const [phase, setPhase] = useState(0);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const t0 = setInterval(() => {
      setProgress((p) => Math.min(100, p + 2.2));
    }, 55);
    const t1 = setInterval(() => {
      setPhase((p) => (p < LINES.length - 1 ? p + 1 : p));
    }, 520);
    const t2 = setTimeout(() => {
      setDone(true);
      clearInterval(t0);
      clearInterval(t1);
      setTimeout(() => onComplete?.(), 900);
    }, 3200);
    return () => {
      clearInterval(t0);
      clearInterval(t1);
      clearTimeout(t2);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden bg-[#020617]"
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        >
          <motion.div
            className="absolute inset-0 opacity-40"
            style={{
              background:
                'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(59,130,246,0.35), transparent 60%), radial-gradient(ellipse 60% 40% at 80% 100%, rgba(37,99,235,0.2), transparent)',
            }}
            animate={{ opacity: [0.3, 0.55, 0.3] }}
            transition={{ duration: 3, repeat: Infinity }}
          />

          {[...Array(24)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-px bg-blue-400/30"
              style={{ left: `${(i / 24) * 100}%`, height: '100%' }}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: [0, 1, 0] }}
              transition={{ duration: 2, delay: i * 0.08, repeat: Infinity }}
            />
          ))}

          <motion.div
            className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-blue-500/5 to-transparent"
            animate={{ y: ['-100%', '200%'] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
          />

          <div className="relative z-10 flex flex-col items-center px-8 max-w-lg w-full">
            <motion.div
              className="w-28 h-28 mb-10 relative"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 120, damping: 14 }}
            >
              <motion.div
                className="absolute inset-0 rounded-full border-2 border-blue-400/60"
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              />
              <motion.div
                className="absolute inset-2 rounded-full border border-blue-300/40"
                animate={{ rotate: -360 }}
                transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
              />
              <div className="absolute inset-0 rounded-full bg-blue-500/20 blur-xl" />
              <div className="absolute inset-0 flex items-center justify-center font-orbitron text-blue-300 text-xs tracking-[0.3em]">
                AI
              </div>
            </motion.div>

            <motion.h1
              className="font-orbitron text-5xl md:text-6xl font-black blue-glow-text tracking-[0.35em] mb-2"
              initial={{ opacity: 0, y: 30, filter: 'blur(12px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.8 }}
            >
              JARVIS
            </motion.h1>
            <motion.p
              className="font-rajdhani text-blue-300/50 text-xs tracking-[0.4em] mb-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              NEXT-GEN OPERATING SYSTEM
            </motion.p>

            <div className="w-full h-1.5 rounded-full bg-blue-950 overflow-hidden mb-6 border border-blue-500/20">
              <motion.div
                className="h-full bg-gradient-to-r from-blue-600 via-blue-400 to-sky-300"
                style={{ width: `${progress}%` }}
                layout
              />
            </div>

            <div className="h-8 font-mono text-[11px] text-blue-400/80 tracking-widest">
              <AnimatePresence mode="wait">
                <motion.span
                  key={phase}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                >
                  {LINES[phase]}…
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          <motion.div
            className="absolute inset-0 bg-white pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0, 0.08, 0] }}
            transition={{ duration: 0.4, delay: 2.6 }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

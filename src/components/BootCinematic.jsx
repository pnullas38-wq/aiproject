import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { playSound } from '../lib/audio';
import { useJarvis } from '../context/JarvisContext';
import { appendLog } from '../lib/jarvisStorage';

const BOOT_STEPS = [
  { label: 'INITIALIZING LUMINA CORE', duration: 1200 },
  { label: 'CONNECTING NEURAL SYSTEMS', duration: 1000 },
  { label: 'CALIBRATING HOLOGRAPHIC HUD', duration: 900 },
  { label: 'LOADING AMBIENT INTELLIGENCE', duration: 800 },
  { label: 'SYNCHRONIZING VOICE MATRIX', duration: 700 },
  { label: 'JARVIS NEXUS ONLINE', duration: 600 },
];

export default function BootCinematic({ onComplete }) {
  const { settings } = useJarvis();
  const [progress, setProgress] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [done, setDone] = useState(false);
  const containerRef = useRef(null);
  const barRef = useRef(null);

  useEffect(() => {
    if (settings.soundEnabled) playSound('boot', settings.soundEnabled);

    gsap.from(containerRef.current, {
      opacity: 0,
      scale: 0.98,
      duration: 0.8,
      ease: 'power3.out',
    });

    let total = 0;
    let idx = 0;

    const runStep = () => {
      if (idx >= BOOT_STEPS.length) {
        setProgress(100);
        setDone(true);
        appendLog('JARVIS NEXUS ONLINE', 'system');
        gsap.to(barRef.current, {
          boxShadow: '0 0 40px rgba(34, 211, 238, 0.9)',
          duration: 0.4,
        });
        setTimeout(() => onComplete?.(), 800);
        return;
      }

      const step = BOOT_STEPS[idx];
      setStepIndex(idx);
      appendLog(step.label, 'system');

      const target = ((idx + 1) / BOOT_STEPS.length) * 100;
      gsap.to(barRef.current, {
        width: `${target}%`,
        duration: step.duration / 1000,
        ease: 'power2.inOut',
      });

      const interval = setInterval(() => {
        total += 2;
        setProgress(Math.min(target, total));
      }, step.duration / (target / 2));

      setTimeout(() => {
        clearInterval(interval);
        setProgress(target);
        idx += 1;
        runStep();
      }, step.duration);
    };

    const t = setTimeout(runStep, 400);
    return () => clearTimeout(t);
  }, [onComplete, settings.soundEnabled]);

  return (
    <motion.div
      ref={containerRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy"
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.6 }}
    >
      <div className="absolute inset-0 hologram-grid opacity-30" />
      <div className="absolute inset-0 scanline" />

      {done && (
        <motion.div
          className="absolute inset-0 bg-cyan/10 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.3, 0] }}
          transition={{ duration: 0.5 }}
        />
      )}

      <div className="relative z-10 w-full max-w-2xl px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="font-orbitron text-4xl md:text-5xl font-bold blue-glow-text tracking-wider">
            JARVIS NEXUS
          </h1>
          <p className="font-orbitron text-cyan/70 text-sm tracking-[0.4em] mt-2">
            LUMINA OS v1.0
          </p>
        </motion.div>

        <div className="premium-glass rounded-lg p-6 cinematic-shadow text-left">
          <p className="font-orbitron text-xs text-cyan mb-4 tracking-widest">
            {BOOT_STEPS[stepIndex]?.label ?? 'BOOT SEQUENCE'}
          </p>

          <div className="h-2 bg-slate-900 rounded-full overflow-hidden border border-electric/30">
            <div
              ref={barRef}
              className="h-full rounded-full transition-all"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #3b82f6, #22d3ee)',
                boxShadow: '0 0 20px rgba(34, 211, 238, 0.5)',
              }}
            />
          </div>

          <div className="flex justify-between mt-3 text-[10px] font-orbitron text-slate-500">
            <span>SYS.DIAG</span>
            <span className="text-cyan">{Math.round(progress)}%</span>
          </div>

          <div className="mt-4 space-y-1 text-[11px] text-slate-500 font-mono">
            {BOOT_STEPS.slice(0, stepIndex + 1).map((s, i) => (
              <motion.p
                key={s.label}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={i === stepIndex ? 'text-cyan' : 'text-slate-600'}
              >
                [{i === stepIndex ? '▸' : '✓'}] {s.label}
              </motion.p>
            ))}
          </div>
        </div>

        <motion.p
          className="mt-6 text-xs text-slate-600 font-orbitron tracking-widest"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          STARK INDUSTRIES PROTOCOL // ULLAS
        </motion.p>
      </div>
    </motion.div>
  );
}

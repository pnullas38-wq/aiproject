import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useJarvis } from '../context/JarvisContext';

function HUDBackground() {
  const { settings } = useJarvis();
  const intensity = settings.visualIntensity ?? 0.8;
  const isDream = settings.dreamMode;

  const particles = useMemo(() =>
    Array.from({ length: 40 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 20}s`,
      duration: `${15 + Math.random() * 25}s`,
      size: 1 + Math.random() * 2,
    })), []);

  const streams = useMemo(() =>
    Array.from({ length: 8 }, (_, i) => ({
      id: i,
      left: `${10 + i * 11}%`,
      delay: `${i * 2.5}s`,
    })), []);

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      <div
        className="absolute inset-0 transition-all duration-1000"
        style={{
          background: isDream
            ? 'radial-gradient(ellipse at 50% 0%, rgba(124,58,237,0.25) 0%, #020617 60%)'
            : 'radial-gradient(ellipse at 50% 0%, rgba(59,130,246,0.2) 0%, #020617 60%)',
        }}
      />
      <div
        className="absolute inset-0 hologram-grid opacity-40"
        style={{ opacity: 0.15 * intensity }}
      />
      <motion.div
        className="absolute inset-0"
        animate={{
          background: isDream
            ? ['linear-gradient(180deg, transparent, rgba(124,58,237,0.05), transparent)']
            : ['linear-gradient(180deg, transparent, rgba(34,211,238,0.04), transparent)'],
        }}
        transition={{ duration: 8, repeat: Infinity, repeatType: 'reverse' }}
      />

      {particles.map((p) => (
        <span
          key={p.id}
          className="particle-dot"
          style={{
            left: p.left,
            animationDuration: p.duration,
            animationDelay: p.delay,
            width: p.size,
            height: p.size,
            opacity: 0.3 * intensity,
            background: isDream ? '#a78bfa' : '#22d3ee',
            boxShadow: isDream ? '0 0 6px #a78bfa' : '0 0 6px #22d3ee',
          }}
        />
      ))}

      {streams.map((s) => (
        <div
          key={s.id}
          className="absolute top-0 w-px h-full opacity-20"
          style={{
            left: s.left,
            background: `linear-gradient(180deg, transparent, ${isDream ? '#7c3aed' : '#22d3ee'}, transparent)`,
            animation: `dataStream ${12 + s.id}s linear infinite`,
            animationDelay: s.delay,
          }}
        />
      ))}

      <div className="absolute inset-0 scanline opacity-30" />
    </div>
  );
}

export default memo(HUDBackground);

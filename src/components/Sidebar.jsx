import { memo } from 'react';
import { motion } from 'framer-motion';
import { useJarvis } from '../context/JarvisContext';
import { playSound } from '../lib/audio';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: '◈' },
  { id: 'music', label: 'Music', icon: '♫' },
  { id: 'memory', label: 'Memory', icon: '◎' },
  { id: 'notes', label: 'Notes', icon: '▤' },
  { id: 'briefing', label: 'Briefing', icon: '◐' },
  { id: 'reminders', label: 'Reminders', icon: '⏱' },
  { id: 'automation', label: 'Automation', icon: '⚡' },
  { id: 'whatsapp', label: 'WhatsApp', icon: '✦' },
  { id: 'settings', label: 'Settings', icon: '⚙' },
];

function Sidebar() {
  const { activeTab, navigate, settings, voiceState, gestureLabel } = useJarvis();

  return (
    <aside className="w-56 shrink-0 flex flex-col gap-2 p-3">
      <div className="premium-glass rounded-xl p-3 mb-2">
        <h2 className="font-orbitron text-[10px] text-cyan tracking-[0.3em]">LUMINA OS</h2>
        <p className="font-orbitron text-lg blue-glow-text mt-1">JARVIS</p>
        <p className="text-[10px] text-slate-500 mt-1">Operator: Ullas</p>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto">
        {TABS.map((tab) => (
          <motion.button
            key={tab.id}
            onClick={() => {
              navigate(tab.id);
              if (settings.soundEnabled) playSound('hover', settings.soundEnabled);
            }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm font-rajdhani transition-all ${
              activeTab === tab.id ? 'nav-tab-active text-cyan' : 'text-slate-400 hover:text-sky hover:bg-electric/10'
            }`}
            whileHover={{ x: 4 }}
          >
            <span className="text-cyan w-5 text-center">{tab.icon}</span>
            <span className="uppercase tracking-wide text-xs">{tab.label}</span>
          </motion.button>
        ))}
      </nav>

      <div className="premium-glass rounded-lg p-2 text-[10px] space-y-1">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${voiceState === 'listening' ? 'bg-cyan animate-pulse' : voiceState === 'speaking' ? 'bg-electric animate-pulse' : 'bg-slate-600'}`} />
          <span className="text-slate-400 uppercase tracking-wider">Voice: {voiceState}</span>
        </div>
        {gestureLabel && (
          <p className="text-dream truncate">Gesture: {gestureLabel}</p>
        )}
      </div>
    </aside>
  );
}

export default memo(Sidebar);

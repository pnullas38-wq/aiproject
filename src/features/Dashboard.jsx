import { memo } from 'react';
import { motion } from 'framer-motion';
import { useJarvis } from '../context/JarvisContext';
import TerminalLog from '../components/TerminalLog';
import { getMemories, getReminders, getNotes } from '../lib/jarvisStorage';

const stats = (ctx) => [
  { label: 'Voice State', value: ctx.voiceState.toUpperCase(), color: 'text-cyan' },
  { label: 'Active Module', value: ctx.activeTab.toUpperCase(), color: 'text-sky' },
  { label: 'Emotion', value: ctx.emotion.emotion.toUpperCase(), color: 'text-electric' },
  { label: 'Dream Mode', value: ctx.settings.dreamMode ? 'ON' : 'OFF', color: 'text-dream' },
];

function Dashboard() {
  const ctx = useJarvis();
  const memories = getMemories().length;
  const reminders = getReminders().filter((r) => r.triggerAt > Date.now()).length;
  const notes = getNotes().length;

  return (
    <div className="space-y-4">
      <motion.h2
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="font-orbitron text-2xl blue-glow-text tracking-wider"
      >
        Command Dashboard
      </motion.h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {stats(ctx).map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="hud-panel floating-card"
          >
            <p className="text-[10px] text-slate-500 uppercase tracking-wider">{s.label}</p>
            <p className={`font-orbitron text-lg mt-1 ${s.color}`}>{s.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-3">
        <Widget title="Memories" value={memories} />
        <Widget title="Notes" value={notes} />
        <Widget title="Reminders" value={reminders} />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="hud-panel">
          <h3 className="font-orbitron text-xs text-cyan mb-3 tracking-widest">GESTURE CONTROLS</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><span className="text-cyan">Pinch</span> — Toggle voice listening</li>
            <li><span className="text-cyan">Peace</span> — Toggle dream mode</li>
            <li><span className="text-cyan">Point</span> — Open music module</li>
            <li><span className="text-cyan">Open Palm</span> — Return to dashboard</li>
          </ul>
        </div>
        <div className="hud-panel">
          <h3 className="font-orbitron text-xs text-cyan mb-3 tracking-widest">VOICE COMMANDS</h3>
          <ul className="space-y-1 text-xs text-slate-500 font-mono">
            <li>"open dashboard" · "play [song]"</li>
            <li>"remember that..." · "weather"</li>
            <li>"activate dream mode" · "system status"</li>
            <li>"remind me to ... in 30 minutes"</li>
          </ul>
        </div>
      </div>

      <TerminalLog />
    </div>
  );
}

function Widget({ title, value }) {
  return (
    <div className="hud-panel text-center">
      <p className="text-[10px] text-slate-500 uppercase">{title}</p>
      <p className="font-orbitron text-3xl text-cyan mt-1">{value}</p>
    </div>
  );
}

export default memo(Dashboard);

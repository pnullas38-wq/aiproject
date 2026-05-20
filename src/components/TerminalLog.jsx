import { memo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getLogs } from '../lib/jarvisStorage';
import { useJarvis } from '../context/JarvisContext';

function TerminalLog({ compact = false }) {
  const { lastCommand } = useJarvis();
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const refresh = () => setLogs(getLogs().slice(0, compact ? 6 : 12));
    refresh();
    const id = setInterval(refresh, 2000);
    return () => clearInterval(id);
  }, [compact, lastCommand]);

  const typeColor = {
    info: 'text-sky-400',
    voice: 'text-cyan-400',
    nav: 'text-electric',
    system: 'text-dream',
    error: 'text-red-400',
  };

  return (
    <div className={`hud-panel scanline font-mono text-xs ${compact ? 'h-32' : 'h-48'} flex flex-col`}>
      <div className="flex items-center gap-2 mb-2 pb-2 border-b border-electric/20">
        <span className="w-2 h-2 rounded-full bg-cyan animate-pulse" />
        <span className="font-orbitron text-cyan text-[10px] tracking-widest uppercase">
          Neural Terminal
        </span>
      </div>
      <div className="flex-1 overflow-y-auto space-y-1 pr-1">
        <AnimatePresence initial={false}>
          {logs.map((log) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex gap-2"
            >
              <span className="text-slate-600 shrink-0">
                {new Date(log.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
              <span className={typeColor[log.type] ?? 'text-slate-400'}>
                {'>'} {log.message}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
        {logs.length === 0 && (
          <p className="text-slate-600">{'>'} Awaiting neural input...</p>
        )}
      </div>
    </div>
  );
}

export default memo(TerminalLog);

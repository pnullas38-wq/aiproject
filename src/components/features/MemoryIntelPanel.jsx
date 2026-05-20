import { useState, useMemo } from 'react';
import { Brain, Trash2, Search } from 'lucide-react';

export default function MemoryIntelPanel({
  dreamMode,
  memories,
  onAddMemory,
  onDeleteMemory,
  emotionLabel,
}) {
  const [q, setQ] = useState('');
  const [input, setInput] = useState('');

  const filtered = useMemo(() => {
    if (!q.trim()) return memories.slice().reverse();
    const s = q.toLowerCase();
    return memories.filter((m) => m.text.toLowerCase().includes(s)).reverse();
  }, [memories, q]);

  return (
    <div className="w-full h-full flex flex-col gap-6 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-orbitron text-xl uppercase tracking-widest opacity-60 flex items-center gap-2">
          <Brain size={22} className={dreamMode ? 'text-lumina-purple' : 'text-lumina-cyan'} />
          AI memory core
        </h2>
        <div
          className={`font-rajdhani text-xs px-3 py-1 rounded-full border ${
            dreamMode ? 'border-lumina-purple/40 text-lumina-purple' : 'border-lumina-cyan/40 text-lumina-cyan'
          }`}
        >
          Live affect: <span className="text-white font-orbitron">{emotionLabel || '—'}</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Store a fact or preference…"
            className="flex-1 bg-black/40 border border-white/15 rounded-xl px-4 py-2 font-rajdhani text-sm outline-none focus:border-white/30"
          />
          <button
            type="button"
            onClick={() => {
              const t = input.trim();
              if (!t) return;
              onAddMemory(t);
              setInput('');
            }}
            className={`px-4 py-2 rounded-xl font-orbitron text-[10px] tracking-widest border transition-all shrink-0
              ${dreamMode ? 'border-lumina-purple/50 hover:bg-lumina-purple/20' : 'border-lumina-cyan/50 hover:bg-lumina-cyan/20'}`}
          >
            COMMIT
          </button>
        </div>
        <div className="relative sm:w-56">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" size={16} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search memory…"
            className="w-full bg-black/40 border border-white/15 rounded-xl pl-9 pr-3 py-2 font-rajdhani text-sm outline-none focus:border-white/30"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-[200px]">
        {filtered.length === 0 ? (
          <p className="font-rajdhani text-white/35 text-sm">No entries. Say &quot;remember that …&quot; or type above.</p>
        ) : (
          filtered.map((m) => (
            <div
              key={m.id}
              className={`glass-panel p-4 rounded-xl flex justify-between gap-3 items-start border border-white/10`}
            >
              <div>
                <p className="font-rajdhani text-white/90 text-sm">{m.text}</p>
                <p className="font-rajdhani text-[10px] text-white/30 mt-1">
                  {new Date(m.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onDeleteMemory(m.id)}
                className="p-2 rounded-lg text-red-400/80 hover:bg-red-500/10 shrink-0"
                aria-label="Delete"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

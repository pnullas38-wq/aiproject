import { memo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getMemories, saveMemories } from '../lib/jarvisStorage';

function Memory() {
  const [memories, setMemories] = useState([]);
  const [search, setSearch] = useState('');
  const [input, setInput] = useState('');

  const refresh = () => setMemories(getMemories());

  useEffect(refresh, []);

  const filtered = memories.filter((m) =>
    m.content.toLowerCase().includes(search.toLowerCase())
  );

  const add = () => {
    if (!input.trim()) return;
    const updated = [{ id: Date.now(), content: input.trim(), createdAt: new Date().toISOString() }, ...memories];
    saveMemories(updated);
    setInput('');
    refresh();
  };

  const remove = (id) => {
    saveMemories(memories.filter((m) => m.id !== id));
    refresh();
  };

  return (
    <div className="space-y-4">
      <h2 className="font-orbitron text-2xl blue-glow-text">Neural Memory Bank</h2>

      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Store a memory..."
          className="flex-1 premium-glass rounded-lg px-4 py-2 text-sm bg-transparent outline-none"
          onKeyDown={(e) => e.key === 'Enter' && add()}
        />
        <button type="button" onClick={add} className="btn-premium">Store</button>
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Semantic search..."
        className="w-full premium-glass rounded-lg px-4 py-2 text-sm bg-transparent outline-none"
      />

      <div className="space-y-2 max-h-[50vh] overflow-y-auto">
        <AnimatePresence>
          {filtered.map((m) => (
            <motion.div
              key={m.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="hud-panel flex justify-between gap-4 group"
            >
              <div>
                <p className="text-sm text-slate-200">{m.content}</p>
                <p className="text-[10px] text-slate-600 mt-1">
                  {new Date(m.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => remove(m.id)}
                className="text-red-400/60 hover:text-red-400 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
              >
                DELETE
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
        {filtered.length === 0 && (
          <p className="text-slate-600 text-center py-8 font-orbitron text-sm">No memories indexed</p>
        )}
      </div>
    </div>
  );
}

export default memo(Memory);

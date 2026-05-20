import { useState } from 'react';
import { Bell, Plus, Trash2 } from 'lucide-react';

export default function RemindersPanel({ dreamMode, reminders, onAdd, onRemove, onRequestNotify }) {
  const [text, setText] = useState('');
  const [mins, setMins] = useState('30');

  const pending = reminders.filter((r) => !r.done).sort((a, b) => a.at - b.at);
  const done = reminders.filter((r) => r.done).slice(-5).reverse();

  const accent = dreamMode ? 'border-lumina-purple/50 text-lumina-purple' : 'border-lumina-cyan/50 text-lumina-cyan';

  function submit() {
    const t = text.trim();
    const m = parseInt(mins, 10);
    if (!t || Number.isNaN(m) || m <= 0) return;
    onAdd({ text: t, at: Date.now() + m * 60 * 1000 });
    setText('');
  }

  return (
    <div className="w-full h-full flex flex-col gap-6">
      <h2 className="font-orbitron text-xl uppercase tracking-widest opacity-60 flex items-center gap-2">
        <Bell size={22} className={dreamMode ? 'text-lumina-purple' : 'text-lumina-cyan'} />
        Smart reminders
      </h2>

      <button
        type="button"
        onClick={onRequestNotify}
        className="self-start font-rajdhani text-xs px-3 py-1.5 rounded-lg border border-white/15 text-white/50 hover:text-white/80"
      >
        Enable browser notifications
      </button>

      <div className="flex flex-wrap gap-3 items-end">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What should I remind you?"
          className="flex-1 min-w-[200px] bg-black/40 border border-white/15 rounded-xl px-4 py-2 font-rajdhani text-sm outline-none"
        />
        <div className="flex items-center gap-2">
          <span className="font-rajdhani text-xs text-white/40">in</span>
          <input
            value={mins}
            onChange={(e) => setMins(e.target.value)}
            type="number"
            min={1}
            className="w-20 bg-black/40 border border-white/15 rounded-xl px-3 py-2 font-rajdhani text-sm"
          />
          <span className="font-rajdhani text-xs text-white/40">min</span>
        </div>
        <button
          type="button"
          onClick={submit}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl border font-orbitron text-[10px] tracking-widest ${accent}`}
        >
          <Plus size={14} />
          SCHEDULE
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 min-h-0">
        <div>
          <h3 className="font-rajdhani text-[10px] uppercase text-white/40 mb-2">Upcoming</h3>
          <ul className="space-y-2 max-h-[280px] overflow-y-auto">
            {pending.length === 0 ? (
              <li className="text-white/35 text-sm font-rajdhani">No active reminders.</li>
            ) : (
              pending.map((r) => (
                <li key={r.id} className="glass-panel p-3 rounded-xl flex justify-between gap-2 items-center text-sm font-rajdhani">
                  <div>
                    <div>{r.text}</div>
                    <div className="text-[10px] text-white/30">{new Date(r.at).toLocaleString()}</div>
                  </div>
                  <button type="button" onClick={() => onRemove(r.id)} className="p-2 text-red-400/70 hover:bg-red-500/10 rounded-lg">
                    <Trash2 size={16} />
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
        <div>
          <h3 className="font-rajdhani text-[10px] uppercase text-white/40 mb-2">Recently fired</h3>
          <ul className="space-y-2 text-sm font-rajdhani text-white/40">
            {done.length === 0 ? <li>—</li> : done.map((r) => <li key={r.id}>{r.text}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

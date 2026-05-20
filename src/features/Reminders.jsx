import { memo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getReminders, saveReminders } from '../lib/jarvisStorage';
import { useJarvisReminders } from '../hooks/useJarvisReminders';

function Reminders() {
  const [reminders, setReminders] = useState([]);
  const [task, setTask] = useState('');
  const [minutes, setMinutes] = useState(30);

  const { scheduleReminder, cancelReminder } = useJarvisReminders();

  const refresh = () => setReminders(getReminders().filter((r) => r.triggerAt > Date.now()));

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 5000);
    return () => clearInterval(id);
  }, []);

  const add = () => {
    if (!task.trim()) return;
    const id = Date.now();
    const triggerAt = Date.now() + minutes * 60 * 1000;
    const reminder = { id, task: task.trim(), triggerAt, createdAt: Date.now() };
    saveReminders([...getReminders(), reminder]);
    scheduleReminder(reminder.task, reminder.triggerAt, id);
    setTask('');
    refresh();
  };

  const timeLeft = (triggerAt) => {
    const ms = triggerAt - Date.now();
    if (ms <= 0) return 'Due';
    const m = Math.floor(ms / 60000);
    const h = Math.floor(m / 60);
    return h > 0 ? `${h}h ${m % 60}m` : `${m}m`;
  };

  return (
    <div className="space-y-4">
      <h2 className="font-orbitron text-2xl blue-glow-text">Temporal Reminders</h2>

      <div className="hud-panel flex flex-wrap gap-2">
        <input
          value={task}
          onChange={(e) => setTask(e.target.value)}
          placeholder="Remind me to..."
          className="flex-1 min-w-[200px] premium-glass rounded-lg px-4 py-2 text-sm bg-transparent outline-none"
        />
        <input
          type="number"
          value={minutes}
          onChange={(e) => setMinutes(Number(e.target.value))}
          className="w-20 premium-glass rounded-lg px-2 py-2 text-sm text-center bg-transparent"
          min={1}
        />
        <span className="self-center text-xs text-slate-500">min</span>
        <button type="button" onClick={add} className="btn-premium">Schedule</button>
      </div>

      <div className="space-y-2">
        {reminders.map((r) => (
          <motion.div
            key={r.id}
            layout
            className="hud-panel flex justify-between items-center"
          >
            <div>
              <p className="text-sm">{r.task}</p>
              <p className="text-[10px] text-cyan font-orbitron mt-1">{timeLeft(r.triggerAt)} remaining</p>
            </div>
            <button
              type="button"
              onClick={() => { cancelReminder(r.id); refresh(); }}
              className="text-xs text-red-400/70 hover:text-red-400"
            >
              Cancel
            </button>
          </motion.div>
        ))}
        {reminders.length === 0 && (
          <p className="text-slate-600 text-center py-8">No active reminders</p>
        )}
      </div>
    </div>
  );
}

export default memo(Reminders);

import { useState, useEffect, useCallback } from 'react';
import { loadReminders, saveReminders } from '../lib/jarvisStorage.js';

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function useJarvisReminders({ onRing, enabled = true }) {
  const [reminders, setReminders] = useState(() => loadReminders());

  const addReminder = useCallback(({ text, at }) => {
    const entry = {
      id: uid(),
      text,
      at: typeof at === 'number' ? at : new Date(at).getTime(),
      done: false,
    };
    setReminders((prev) => {
      const next = [...prev, entry].sort((a, b) => a.at - b.at);
      saveReminders(next);
      return next;
    });
  }, []);

  const removeReminder = useCallback((id) => {
    setReminders((prev) => {
      const next = prev.filter((r) => r.id !== id);
      saveReminders(next);
      return next;
    });
  }, []);

  const clearDone = useCallback(() => {
    setReminders((prev) => {
      const next = prev.filter((r) => !r.done);
      saveReminders(next);
      return next;
    });
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;
    const tick = () => {
      const now = Date.now();
      setReminders((prev) => {
        let changed = false;
        const next = prev.map((r) => {
          if (!r.done && r.at <= now) {
            changed = true;
            onRing?.(r);
            try {
              if (Notification.permission === 'granted') {
                new Notification('JARVIS reminder', { body: r.text });
              }
            } catch {
              /* ignore */
            }
            return { ...r, done: true };
          }
          return r;
        });
        if (changed) saveReminders(next);
        return next;
      });
    };
    const id = setInterval(tick, 15000);
    tick();
    return () => clearInterval(id);
  }, [enabled, onRing]);

  return { reminders, addReminder, removeReminder, clearDone };
}

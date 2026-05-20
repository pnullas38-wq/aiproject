import { useEffect, useCallback, useRef } from 'react';
import { getReminders, saveReminders } from '../lib/jarvisStorage';
import { parseReminderCommand } from '../lib/reminderParse';
import { speak } from '../lib/speech';
import { playSound } from '../lib/audio';

export function useJarvisReminders({ onSpeak, soundEnabled = true, language = 'en-US' } = {}) {
  const timersRef = useRef(new Map());

  const scheduleReminder = useCallback((task, triggerAt, id) => {
    const reminderId = id ?? Date.now();
    const delay = Math.max(triggerAt - Date.now(), 1000);

    const timer = setTimeout(() => {
      const message = `Reminder: ${task}`;
      if (Notification.permission === 'granted') {
        new Notification('JARVIS NEXUS', { body: message, icon: '/jarvis.svg' });
      }
      onSpeak?.(message) ?? speak(message, language);
      playSound('alert', soundEnabled);

      const all = getReminders().filter((r) => r.id !== reminderId);
      saveReminders(all);
      timersRef.current.delete(reminderId);
    }, delay);

    timersRef.current.set(reminderId, timer);
    return reminderId;
  }, [onSpeak, soundEnabled, language]);

  const addReminderFromVoice = useCallback((text) => {
    const parsed = parseReminderCommand(text);
    if (!parsed) return null;

    const id = Date.now();
    const reminder = {
      id,
      task: parsed.task,
      triggerAt: parsed.triggerAt,
      createdAt: Date.now(),
    };
    const all = [...getReminders(), reminder];
    saveReminders(all);
    scheduleReminder(parsed.task, parsed.triggerAt, id);
    return reminder;
  }, [scheduleReminder]);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    const pending = getReminders().filter((r) => r.triggerAt > Date.now());
    pending.forEach((r) => scheduleReminder(r.task, r.triggerAt, r.id));

    return () => {
      timersRef.current.forEach((t) => clearTimeout(t));
      timersRef.current.clear();
    };
  }, [scheduleReminder]);

  const cancelReminder = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) clearTimeout(timer);
    timersRef.current.delete(id);
    saveReminders(getReminders().filter((r) => r.id !== id));
  }, []);

  return { addReminderFromVoice, cancelReminder, scheduleReminder };
}

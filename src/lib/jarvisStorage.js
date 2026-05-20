const PREFIX = 'jarvis_nexus_';

export const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  },
  remove(key) {
    localStorage.removeItem(PREFIX + key);
  },
};

export const KEYS = {
  MEMORIES: 'memories',
  NOTES: 'notes',
  REMINDERS: 'reminders',
  SETTINGS: 'settings',
  LOGS: 'logs',
  MUSIC: 'music_state',
};

export const defaultSettings = {
  language: 'en-US',
  dreamMode: false,
  soundEnabled: true,
  visualIntensity: 0.8,
  micEnabled: true,
  bootComplete: false,
};

export const getSettings = () => storage.get(KEYS.SETTINGS, defaultSettings);
export const saveSettings = (settings) => storage.set(KEYS.SETTINGS, { ...defaultSettings, ...settings });

export const getMemories = () => storage.get(KEYS.MEMORIES, []);
export const saveMemories = (memories) => storage.set(KEYS.MEMORIES, memories);

export const getNotes = () => storage.get(KEYS.NOTES, []);
export const saveNotes = (notes) => storage.set(KEYS.NOTES, notes);

export const getReminders = () => storage.get(KEYS.REMINDERS, []);
export const saveReminders = (reminders) => storage.set(KEYS.REMINDERS, reminders);

export const getLogs = () => storage.get(KEYS.LOGS, []);
export const appendLog = (message, type = 'info') => {
  const logs = getLogs();
  const entry = { id: Date.now(), message, type, time: new Date().toISOString() };
  const updated = [entry, ...logs].slice(0, 100);
  storage.set(KEYS.LOGS, updated);
  return entry;
};

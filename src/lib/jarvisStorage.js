const KEYS = {
  memory: 'jarvis_ai_memory_v1',
  reminders: 'jarvis_ai_reminders_v1',
  notes: 'jarvis_ai_notes_v1',
  locale: 'jarvis_ai_locale_v1',
};

export function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('localStorage save failed', e);
  }
}

export function loadMemory() {
  const v = loadJson(KEYS.memory, []);
  return Array.isArray(v) ? v : [];
}

export function saveMemory(entries) {
  saveJson(KEYS.memory, entries);
}

export function loadReminders() {
  return loadJson(KEYS.reminders, []);
}

export function saveReminders(entries) {
  saveJson(KEYS.reminders, entries);
}

export function loadNotes() {
  return loadJson(KEYS.notes, '');
}

export function saveNotes(text) {
  saveJson(KEYS.notes, text);
}

export function loadLocale() {
  const v = loadJson(KEYS.locale, 'en');
  const allowed = ['en', 'hi', 'es', 'fr', 'de', 'ja'];
  if (typeof v === 'string' && allowed.includes(v)) return v;
  return 'en';
}

export function saveLocale(locale) {
  saveJson(KEYS.locale, locale);
}

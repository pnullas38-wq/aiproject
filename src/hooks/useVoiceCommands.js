import { useEffect, useRef, useCallback } from 'react';
import { getSpeechRecognition, speak, stopSpeaking } from '../lib/speech';
import { getMemories, saveMemories, appendLog } from '../lib/jarvisStorage';
import { extractSongQuery } from '../lib/youtubePlay';
import { searchYouTube } from '../services/youtubeService';
import { fetchWeather, fetchLocation, fetchBBCHeadlines, generateBriefing } from '../services/weatherNews';
import { getWhatsAppLink, WHATSAPP_CONTACTS } from '../data/contacts';
import { t } from '../i18n/translations';
import { playSound } from '../lib/audio';

const TAB_MAP = {
  dashboard: 'dashboard',
  notes: 'notes',
  memory: 'memory',
  memories: 'memory',
  reminders: 'reminders',
  automation: 'automation',
  settings: 'settings',
  youtube: 'music',
  music: 'music',
  spotify: 'music',
  github: 'automation',
  netflix: 'automation',
  chatgpt: 'automation',
  briefing: 'briefing',
  whatsapp: 'whatsapp',
};

const LANG_MAP = {
  english: 'en-US', hindi: 'hi-IN', spanish: 'es-ES',
  french: 'fr-FR', german: 'de-DE', japanese: 'ja-JP',
};

export function useVoiceCommands({
  enabled,
  language,
  onNavigate,
  onDreamMode,
  onStopListening,
  onMusicPlay,
  onMusicPause,
  onMusicStop,
  onReminder,
  onSpeak,
  onReboot,
  soundEnabled,
  updateSettings,
  setVoiceState,
  setLastCommand,
  log,
}) {
  const recognitionRef = useRef(null);
  const restartRef = useRef(null);

  const respond = useCallback((text) => {
    setVoiceState?.('speaking');
    onSpeak?.(text) ?? speak(text, language, () => setVoiceState?.('listening'));
    playSound('response', soundEnabled);
    log?.(text, 'voice');
  }, [language, onSpeak, setVoiceState, soundEnabled, log]);

  const handleCommand = useCallback(async (raw) => {
    const text = raw.toLowerCase().trim();
    if (!text) return;
    setLastCommand?.(text);

    // Navigation
    for (const [key, tab] of Object.entries(TAB_MAP)) {
      if (text.includes(`open ${key}`) || text.includes(`go to ${key}`) || text === key) {
        onNavigate?.(tab);
        respond(`Opening ${tab}, sir.`);
        return;
      }
    }

    // Dream mode
    if (text.includes('activate dream mode') || text.includes('dream mode on')) {
      onDreamMode?.(true);
      respond(t(language, 'dreamOn'));
      return;
    }
    if (text.includes('deactivate dream mode') || text.includes('dream mode off')) {
      onDreamMode?.(false);
      respond(t(language, 'dreamOff'));
      return;
    }

    // Stop listening
    if (text.includes('stop listening')) {
      onStopListening?.();
      respond('Voice interface paused.');
      return;
    }

    // Language
    const langMatch = text.match(/language\s+(\w+)/i);
    if (langMatch) {
      const code = LANG_MAP[langMatch[1].toLowerCase()];
      if (code) {
        updateSettings?.({ language: code });
        respond(`Language set to ${langMatch[1]}.`);
        return;
      }
    }

    // Music
    if (text.includes('pause music') || text === 'pause') {
      onMusicPause?.();
      respond('Music paused.');
      return;
    }
    if (text.includes('stop music')) {
      onMusicStop?.();
      respond('Playback stopped.');
      return;
    }
    const song = extractSongQuery(text);
    if (song) {
      respond(`Searching for ${song}.`);
      const result = await searchYouTube(song);
      if (result?.videoId) {
        onMusicPlay?.(result);
        respond(`Now playing ${result.title}.`);
      } else {
        respond('Could not find that track. Try another query.');
      }
      return;
    }

    // Memory
    if (text.startsWith('remember that ') || text.startsWith('remember ')) {
      const content = text.replace(/^remember (that )?/i, '').trim();
      const memories = getMemories();
      memories.unshift({ id: Date.now(), content, createdAt: new Date().toISOString() });
      saveMemories(memories.slice(0, 200));
      respond(t(language, 'memorySaved'));
      return;
    }
    if (text.includes('what do you remember') || text.includes('show memories')) {
      const memories = getMemories();
      if (!memories.length) {
        respond(t(language, 'noMemory'));
      } else {
        respond(`I remember ${memories.length} items. Latest: ${memories[0].content}`);
      }
      return;
    }
    if (text.includes('search memory for ')) {
      const q = text.replace('search memory for ', '').trim();
      const found = getMemories().filter((m) => m.content.toLowerCase().includes(q));
      respond(found.length
        ? `Found ${found.length} memories about ${q}.`
        : t(language, 'noMemory'));
      return;
    }

    // Reminders
    if (text.includes('remind me')) {
      const reminder = onReminder?.(text);
      if (reminder) respond(t(language, 'reminderSet'));
      else respond('Could not parse reminder. Try: remind me to call John in 30 minutes.');
      return;
    }

    // Weather & news
    if (text.includes('weather') || text.includes('forecast')) {
      try {
        const loc = await fetchLocation();
        const weather = await fetchWeather(loc.lat, loc.lon);
        const temp = weather.current.temperature_2m;
        const label = weather.current.weather_code;
        respond(`Current temperature ${temp} degrees celsius. Conditions code ${label}.`);
      } catch {
        respond('Weather systems temporarily unavailable.');
      }
      return;
    }
    if (text.includes('headlines') || text.includes('news briefing') || text === 'news') {
      try {
        const [weather, headlines, loc] = await Promise.all([
          fetchLocation().then((l) => fetchWeather(l.lat, l.lon)),
          fetchBBCHeadlines(),
          fetchLocation(),
        ]);
        const briefing = generateBriefing(weather, headlines);
        onNavigate?.('briefing');
        respond(briefing);
      } catch {
        respond('News feed unavailable.');
      }
      return;
    }

    // WhatsApp / messages
    const msgMatch = text.match(/(?:message|send message to)\s+(\w+)\s+(.+)/i);
    if (msgMatch) {
      const contact = WHATSAPP_CONTACTS.find((c) => c.id === msgMatch[1].toLowerCase() || c.name.toLowerCase() === msgMatch[1].toLowerCase());
      if (contact) {
        window.open(getWhatsAppLink(contact.phone, msgMatch[2]), '_blank');
        respond(`Opening WhatsApp for ${contact.name}.`);
      } else {
        respond(`Contact ${msgMatch[1]} not found.`);
      }
      return;
    }

    // Email
    const emailMatch = text.match(/email to\s+(\S+@\S+)\s+subject\s+(.+?)\s+body\s+(.+)/i);
    if (emailMatch) {
      const [, email, subject, body] = emailMatch;
      window.open(`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
      respond('Email composer opened.');
      return;
    }

    // System
    if (text.includes('system status')) {
      respond(t(language, 'systemStatus'));
      return;
    }
    if (text.includes('clear logs')) {
      localStorage.setItem('jarvis_nexus_logs', '[]');
      respond('Terminal logs cleared.');
      return;
    }
    if (text.includes('reboot interface')) {
      onReboot?.();
      respond('Rebooting interface.');
      return;
    }

    // Default acknowledgment
    if (text.length > 3) {
      respond(`Acknowledged, Ullas. Processing: ${text.slice(0, 60)}.`);
    }
  }, [
    language, onNavigate, onDreamMode, onStopListening,
    onMusicPlay, onMusicPause, onMusicStop, onReminder,
    respond, setLastCommand, updateSettings, onReboot,
  ]);

  useEffect(() => {
    if (!enabled) {
      recognitionRef.current?.stop();
      return;
    }

    const recognition = getSpeechRecognition();
    if (!recognition) {
      log?.('Speech recognition not supported', 'error');
      return;
    }

    recognition.lang = language;
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onstart = () => setVoiceState?.('listening');
    recognition.onend = () => {
      if (enabled && restartRef.current) {
        try { recognition.start(); } catch { /* */ }
      }
    };
    recognition.onerror = (e) => {
      if (e.error !== 'aborted' && e.error !== 'no-speech') {
        appendLog(`Voice error: ${e.error}`, 'error');
      }
    };
    recognition.onresult = (event) => {
      const last = event.results[event.results.length - 1];
      if (last.isFinal) {
        handleCommand(last[0].transcript);
      }
    };

    recognitionRef.current = recognition;
    restartRef.current = true;

    try {
      recognition.start();
    } catch { /* already started */ }

    return () => {
      restartRef.current = false;
      recognition.stop();
      stopSpeaking();
    };
  }, [enabled, language, handleCommand, setVoiceState, log]);

  return { handleCommand };
}

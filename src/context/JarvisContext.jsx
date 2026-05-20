import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { getSettings, saveSettings, appendLog } from '../lib/jarvisStorage';
import { playSound } from '../lib/audio';

const JarvisContext = createContext(null);

export function JarvisProvider({ children }) {
  const [phase, setPhase] = useState('boot'); // boot | lock | hud
  const [settings, setSettingsState] = useState(getSettings);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [voiceState, setVoiceState] = useState('idle'); // idle | listening | speaking
  const [isListening, setIsListening] = useState(false);
  const [lastCommand, setLastCommand] = useState('');
  const [gestureLabel, setGestureLabel] = useState('');
  const [emotion, setEmotion] = useState({ emotion: 'neutral', confidence: 0.5 });
  const [orbIntensity, setOrbIntensity] = useState(0.5);
  const [musicState, setMusicState] = useState({ videoId: null, title: '', playing: false });
  const [micLevel, setMicLevel] = useState(0);

  const updateSettings = useCallback((patch) => {
    setSettingsState((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const log = useCallback((message, type = 'info') => {
    appendLog(message, type);
  }, []);

  const toggleDreamMode = useCallback((force) => {
    setSettingsState((prev) => {
      const dreamMode = force !== undefined ? force : !prev.dreamMode;
      saveSettings({ ...prev, dreamMode });
      log(dreamMode ? 'Dream mode activated' : 'Dream mode deactivated', 'system');
      if (prev.soundEnabled) playSound('pulse', prev.soundEnabled);
      return { ...prev, dreamMode };
    });
  }, [log]);

  const navigate = useCallback((tab) => {
    setActiveTab(tab);
    log(`Navigation: ${tab}`, 'nav');
  }, [log]);

  useEffect(() => {
    document.body.classList.toggle('dream-mode', settings.dreamMode);
  }, [settings.dreamMode]);

  const value = useMemo(() => ({
    phase, setPhase,
    settings, updateSettings,
    activeTab, setActiveTab, navigate,
    voiceState, setVoiceState,
    isListening, setIsListening,
    lastCommand, setLastCommand,
    gestureLabel, setGestureLabel,
    emotion, setEmotion,
    orbIntensity, setOrbIntensity,
    musicState, setMusicState,
    micLevel, setMicLevel,
    toggleDreamMode,
    log,
    userName: 'Ullas',
  }), [
    phase, settings, updateSettings, activeTab, navigate,
    voiceState, isListening, lastCommand, gestureLabel,
    emotion, orbIntensity, musicState, micLevel,
    toggleDreamMode, log,
  ]);

  return (
    <JarvisContext.Provider value={value}>
      {children}
    </JarvisContext.Provider>
  );
}

export const useJarvis = () => {
  const ctx = useContext(JarvisContext);
  if (!ctx) throw new Error('useJarvis must be used within JarvisProvider');
  return ctx;
};

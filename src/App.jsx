import { useState, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { JarvisProvider, useJarvis } from './context/JarvisContext';
import BootCinematic from './components/BootCinematic';
import UnlockOverlay from './components/UnlockOverlay';
import MainHUD from './components/MainHUD';
import { useVoiceCommands } from './hooks/useVoiceCommands';
import { useJarvisReminders } from './hooks/useJarvisReminders';
import { speak } from './lib/speech';
import { t } from './i18n/translations';

function AppShell() {
  const {
    phase, setPhase,
    settings, updateSettings,
    navigate, toggleDreamMode,
    setVoiceState, setIsListening, isListening,
    setLastCommand, setMusicState, log,
  } = useJarvis();

  const [voiceEnabled, setVoiceEnabled] = useState(false);

  const onSpeak = useCallback((text) => {
    speak(text, settings.language, () => setVoiceState('listening'));
  }, [settings.language, setVoiceState]);

  const { addReminderFromVoice } = useJarvisReminders({
    onSpeak,
    soundEnabled: settings.soundEnabled,
    language: settings.language,
  });

  useVoiceCommands({
    enabled: voiceEnabled && isListening && settings.micEnabled,
    language: settings.language,
    onNavigate: navigate,
    onDreamMode: toggleDreamMode,
    onStopListening: () => setIsListening(false),
    onMusicPlay: (result) => setMusicState({ videoId: result.videoId, title: result.title, playing: true }),
    onMusicPause: () => setMusicState((s) => ({ ...s, playing: false })),
    onMusicStop: () => setMusicState({ videoId: null, title: '', playing: false }),
    onReminder: addReminderFromVoice,
    onSpeak,
    onReboot: () => {
      setPhase('boot');
      setTimeout(() => setPhase('lock'), 3500);
    },
    soundEnabled: settings.soundEnabled,
    updateSettings,
    setVoiceState,
    setLastCommand,
    log,
  });

  const handleBootComplete = useCallback(() => {
    setPhase('lock');
  }, [setPhase]);

  const handleUnlock = useCallback(() => {
    setPhase('hud');
    setVoiceEnabled(true);
    setIsListening(true);
    setVoiceState('listening');
    onSpeak(t(settings.language, 'greeting'));
    log('HUD activated — all systems online', 'system');
  }, [setPhase, setIsListening, setVoiceState, onSpeak, settings.language, log]);

  return (
    <AnimatePresence mode="wait">
      {phase === 'boot' && (
        <BootCinematic key="boot" onComplete={handleBootComplete} />
      )}
      {phase === 'lock' && (
        <UnlockOverlay key="lock" onUnlock={handleUnlock} />
      )}
      {phase === 'hud' && (
        <MainHUD key="hud" />
      )}
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <JarvisProvider>
      <AppShell />
    </JarvisProvider>
  );
}

import { memo } from 'react';
import { motion } from 'framer-motion';
import { useJarvis } from '../context/JarvisContext';
import { LANGUAGES } from '../i18n/translations';

function Settings() {
  const { settings, updateSettings, toggleDreamMode, setPhase, log } = useJarvis();

  const reboot = () => {
    log('Interface reboot initiated', 'system');
    setPhase('boot');
    setTimeout(() => setPhase('lock'), 3500);
  };

  return (
    <div className="space-y-4 max-w-xl">
      <h2 className="font-orbitron text-2xl blue-glow-text">System Configuration</h2>

      <div className="hud-panel space-y-4">
        <SettingRow label="Language">
          <select
            value={settings.language}
            onChange={(e) => updateSettings({ language: e.target.value })}
            className="premium-glass rounded px-3 py-1.5 text-sm bg-transparent outline-none"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code} className="bg-navy">{l.label}</option>
            ))}
          </select>
        </SettingRow>

        <SettingRow label="Dream Mode">
          <button type="button" onClick={() => toggleDreamMode()} className="btn-premium">
            {settings.dreamMode ? 'Deactivate' : 'Activate'}
          </button>
        </SettingRow>

        <SettingRow label="UI Sounds">
          <Toggle checked={settings.soundEnabled} onChange={(v) => updateSettings({ soundEnabled: v })} />
        </SettingRow>

        <SettingRow label="Microphone">
          <Toggle checked={settings.micEnabled} onChange={(v) => updateSettings({ micEnabled: v })} />
        </SettingRow>

        <SettingRow label={`Visual Intensity (${Math.round(settings.visualIntensity * 100)}%)`}>
          <input
            type="range"
            min="0.2"
            max="1"
            step="0.1"
            value={settings.visualIntensity}
            onChange={(e) => updateSettings({ visualIntensity: parseFloat(e.target.value) })}
            className="w-full accent-cyan"
          />
        </SettingRow>

        <SettingRow label="Reboot Interface">
          <button type="button" onClick={reboot} className="btn-premium text-red-400/80 border-red-400/30">
            Reboot
          </button>
        </SettingRow>
      </div>

      <div className="hud-panel text-xs text-slate-600 font-mono">
        <p>JARVIS NEXUS Lumina OS v1.0</p>
        <p>Architecture: Local-first · React 18 · Three.js R3F</p>
        <p>Future: Wake word · Local LLM · WebXR · PWA</p>
      </div>
    </div>
  );
}

function SettingRow({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm text-slate-400 font-orbitron tracking-wide">{label}</span>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`w-12 h-6 rounded-full transition-colors ${checked ? 'bg-cyan/40' : 'bg-slate-800'}`}
    >
      <motion.span
        className="block w-5 h-5 rounded-full bg-cyan shadow"
        animate={{ x: checked ? 26 : 2 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      />
    </button>
  );
}

export default memo(Settings);

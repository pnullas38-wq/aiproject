import { memo, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useJarvis } from '../context/JarvisContext';
import { t } from '../i18n/translations';
import HUDBackground from './HUDBackground';
import Sidebar from './Sidebar';
import OrbScene from './OrbScene';
import TerminalLog from './TerminalLog';
import NeuralVisionPanel from './NeuralVisionPanel';

const Dashboard = lazy(() => import('../features/Dashboard'));
const Music = lazy(() => import('../features/Music'));
const Memory = lazy(() => import('../features/Memory'));
const Notes = lazy(() => import('../features/Notes'));
const Briefing = lazy(() => import('../features/Briefing'));
const Reminders = lazy(() => import('../features/Reminders'));
const Automation = lazy(() => import('../features/Automation'));
const WhatsApp = lazy(() => import('../features/WhatsApp'));
const Settings = lazy(() => import('../features/Settings'));

const FEATURES = {
  dashboard: Dashboard,
  music: Music,
  memory: Memory,
  notes: Notes,
  briefing: Briefing,
  reminders: Reminders,
  automation: Automation,
  whatsapp: WhatsApp,
  settings: Settings,
};

function FeatureLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <motion.div
        className="w-12 h-12 rounded-full border-2 border-cyan border-t-transparent"
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      />
    </div>
  );
}

function MainHUD() {
  const { activeTab, settings, voiceState, lastCommand, emotion } = useJarvis();
  const Feature = FEATURES[activeTab] ?? Dashboard;

  return (
    <div className="fixed inset-0 flex flex-col animate-hud-reveal">
      <HUDBackground />

      <header className="shrink-0 flex items-center justify-between px-6 py-3 border-b border-electric/10 premium-glass">
        <div>
          <h1 className="font-orbitron text-sm blue-glow-text tracking-[0.2em]">
            JARVIS NEXUS — LUMINA OS
          </h1>
          <p className="text-[10px] text-slate-500 mt-0.5">{t(settings.language, 'greeting')}</p>
        </div>
        <div className="flex items-center gap-4 text-[10px] font-orbitron">
          <StatusPill label={t(settings.language, voiceState === 'listening' ? 'listening' : voiceState === 'speaking' ? 'speaking' : 'idle')} active={voiceState !== 'idle'} />
          <StatusPill label={emotion.emotion} color={settings.dreamMode ? '#a78bfa' : '#22d3ee'} />
          {settings.dreamMode && <span className="text-dream tracking-widest">DREAM</span>}
        </div>
      </header>

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <Sidebar />

        <main className="flex-1 flex flex-col min-w-0 p-4 overflow-hidden">
          <div className="flex-1 flex gap-4 min-h-0">
            <section className="flex-1 min-w-0 overflow-y-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0)' }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35 }}
                >
                  <Suspense fallback={<FeatureLoader />}>
                    <Feature />
                  </Suspense>
                </motion.div>
              </AnimatePresence>
            </section>

            <aside className="hidden xl:flex flex-col w-72 gap-3 shrink-0">
              <div className="flex justify-center py-2 floating-card">
                <OrbScene />
              </div>
              <NeuralVisionPanel />
              <TerminalLog compact />
            </aside>
          </div>

          {lastCommand && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-[10px] text-cyan/60 font-mono mt-2 truncate"
            >
              Last: {lastCommand}
            </motion.p>
          )}
        </main>
      </div>
    </div>
  );
}

function StatusPill({ label, active, color = '#22d3ee' }) {
  return (
    <span
      className="flex items-center gap-1.5 px-2 py-1 rounded-full premium-glass uppercase tracking-wider"
      style={{ color }}
    >
      {active && <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: color }} />}
      {label}
    </span>
  );
}

export default memo(MainHUD);

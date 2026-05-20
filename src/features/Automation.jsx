import { memo } from 'react';
import { motion } from 'framer-motion';
import { WHATSAPP_CONTACTS, getWhatsAppLink } from '../data/contacts';

const QUICK_LINKS = [
  { label: 'GitHub', url: 'https://github.com', icon: '⬡' },
  { label: 'ChatGPT', url: 'https://chat.openai.com', icon: '◉' },
  { label: 'Netflix', url: 'https://netflix.com', icon: '▶' },
  { label: 'Spotify', url: 'https://open.spotify.com', icon: '♫' },
  { label: 'Gmail', url: 'https://mail.google.com', icon: '✉' },
  { label: 'YouTube', url: 'https://youtube.com', icon: '▣' },
];

function Automation() {
  return (
    <div className="space-y-4">
      <h2 className="font-orbitron text-2xl blue-glow-text">Automation Hub</h2>

      <div className="hud-panel">
        <h3 className="font-orbitron text-xs text-cyan mb-3 tracking-widest">QUICK LAUNCH</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {QUICK_LINKS.map((link, i) => (
            <motion.a
              key={link.label}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ scale: 1.03, boxShadow: '0 0 20px rgba(34,211,238,0.3)' }}
              className="premium-glass rounded-lg p-4 text-center cursor-pointer"
            >
              <span className="text-2xl text-cyan">{link.icon}</span>
              <p className="text-xs mt-2 font-orbitron tracking-wider">{link.label}</p>
            </motion.a>
          ))}
        </div>
      </div>

      <div className="hud-panel">
        <h3 className="font-orbitron text-xs text-cyan mb-3 tracking-widest">COMMUNICATION</h3>
        <div className="grid grid-cols-2 gap-2">
          {WHATSAPP_CONTACTS.map((c) => (
            <a
              key={c.id}
              href={getWhatsAppLink(c.phone)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-premium text-center"
            >
              Message {c.name}
            </a>
          ))}
        </div>
      </div>

      <div className="hud-panel text-xs text-slate-500 font-mono">
        <p>Voice: "message ullas hello" · "email to x@y.com subject ... body ..."</p>
      </div>
    </div>
  );
}

export default memo(Automation);

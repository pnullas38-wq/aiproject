import { memo, useState } from 'react';
import { motion } from 'framer-motion';
import { WHATSAPP_CONTACTS, getWhatsAppLink } from '../data/contacts';

function WhatsApp() {
  const [selected, setSelected] = useState(WHATSAPP_CONTACTS[0]);
  const [message, setMessage] = useState('');

  return (
    <div className="space-y-4">
      <h2 className="font-orbitron text-2xl blue-glow-text">Quantum Comms — WhatsApp</h2>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          {WHATSAPP_CONTACTS.map((c) => (
            <motion.button
              key={c.id}
              type="button"
              onClick={() => setSelected(c)}
              whileHover={{ x: 4 }}
              className={`w-full hud-panel flex items-center gap-3 text-left ${selected.id === c.id ? 'nav-tab-active' : ''}`}
            >
              <span className="w-10 h-10 rounded-full bg-electric/30 flex items-center justify-center font-orbitron text-cyan">
                {c.avatar}
              </span>
              <div>
                <p className="font-medium">{c.name}</p>
                <p className="text-[10px] text-slate-600">+{c.phone}</p>
              </div>
            </motion.button>
          ))}
        </div>

        <div className="hud-panel flex flex-col">
          <p className="font-orbitron text-cyan text-sm mb-3">To: {selected.name}</p>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Compose message..."
            className="flex-1 min-h-[120px] premium-glass rounded-lg p-3 text-sm bg-transparent outline-none resize-none mb-3"
          />
          <a
            href={getWhatsAppLink(selected.phone, message)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-premium text-center"
          >
            Launch WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

export default memo(WhatsApp);

import { useState } from 'react';
import { Send, MessageCircle, Mail } from 'lucide-react';
import { CONTACTS } from '../../data/contacts.js';

export default function AutomationPanel({ dreamMode }) {
  const [waName, setWaName] = useState('ullas');
  const [waMsg, setWaMsg] = useState('');
  const [emailTo, setEmailTo] = useState('');
  const [emailSub, setEmailSub] = useState('');
  const [emailBody, setEmailBody] = useState('');

  const accent = dreamMode ? 'border-lumina-purple/50 text-lumina-purple' : 'border-lumina-cyan/50 text-lumina-cyan';

  function sendWhatsApp() {
    const num = CONTACTS[waName.toLowerCase()];
    if (!num) return;
    const url = `https://wa.me/${num.replace('+', '')}?text=${encodeURIComponent(waMsg)}`;
    window.open(url, '_blank');
  }

  function sendEmail() {
    if (!emailTo.trim()) return;
    const q = `mailto:${encodeURIComponent(emailTo.trim())}?subject=${encodeURIComponent(emailSub)}&body=${encodeURIComponent(emailBody)}`;
    window.location.href = q;
  }

  return (
    <div className="w-full h-full flex flex-col gap-8 overflow-y-auto">
      <h2 className="font-orbitron text-xl uppercase tracking-widest opacity-60 flex items-center gap-2">
        <Send size={22} className={dreamMode ? 'text-lumina-purple' : 'text-lumina-cyan'} />
        WhatsApp & email automation
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-panel p-6 rounded-xl border border-white/10 space-y-4">
          <h3 className="font-orbitron text-sm flex items-center gap-2 text-white/80">
            <MessageCircle size={18} className="text-green-400" />
            WhatsApp
          </h3>
          <p className="font-rajdhani text-xs text-white/40">Opens wa.me with prefilled message (manual send in WhatsApp Web / app).</p>
          <select
            value={waName}
            onChange={(e) => setWaName(e.target.value)}
            className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 font-rajdhani text-sm"
          >
            {Object.keys(CONTACTS).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <textarea
            value={waMsg}
            onChange={(e) => setWaMsg(e.target.value)}
            placeholder="Message body…"
            className="w-full min-h-[100px] bg-black/40 border border-white/15 rounded-xl p-3 font-rajdhani text-sm"
          />
          <button
            type="button"
            onClick={sendWhatsApp}
            className={`w-full py-3 rounded-xl border font-orbitron text-[10px] tracking-widest ${accent}`}
          >
            OPEN WHATSAPP
          </button>
        </div>

        <div className="glass-panel p-6 rounded-xl border border-white/10 space-y-4">
          <h3 className="font-orbitron text-sm flex items-center gap-2 text-white/80">
            <Mail size={18} className="text-sky-400" />
            Email (mailto)
          </h3>
          <p className="font-rajdhani text-xs text-white/40">Uses your default mail client. For server-side send, wire SendGrid / Resend in a backend.</p>
          <input
            type="email"
            value={emailTo}
            onChange={(e) => setEmailTo(e.target.value)}
            placeholder="recipient@email.com"
            className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 font-rajdhani text-sm"
          />
          <input
            value={emailSub}
            onChange={(e) => setEmailSub(e.target.value)}
            placeholder="Subject"
            className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 font-rajdhani text-sm"
          />
          <textarea
            value={emailBody}
            onChange={(e) => setEmailBody(e.target.value)}
            placeholder="Body…"
            className="w-full min-h-[100px] bg-black/40 border border-white/15 rounded-xl p-3 font-rajdhani text-sm"
          />
          <button
            type="button"
            onClick={sendEmail}
            className={`w-full py-3 rounded-xl border font-orbitron text-[10px] tracking-widest ${accent}`}
          >
            COMPOSE IN MAIL APP
          </button>
        </div>
      </div>
    </div>
  );
}

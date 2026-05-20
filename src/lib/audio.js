// Web Audio API — minimal futuristic UI sounds
let ctx = null;

const getCtx = () => {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  return ctx;
};

function tone(freq, duration, type = 'sine', volume = 0.08, ramp = true) {
  try {
    const ac = getCtx();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = volume;
    if (ramp) {
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
    }
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + duration);
  } catch { /* silent */ }
}

export const sounds = {
  boot: () => { tone(80, 0.6, 'sawtooth', 0.04); tone(120, 0.4, 'sine', 0.06, false); },
  unlock: () => { tone(440, 0.15); tone(660, 0.2); tone(880, 0.25); },
  hover: () => tone(800, 0.05, 'sine', 0.03),
  pulse: () => tone(220, 0.3, 'triangle', 0.05),
  response: () => { tone(523, 0.1); tone(659, 0.15); },
  alert: () => { tone(880, 0.2); tone(1100, 0.3); },
  error: () => tone(150, 0.4, 'square', 0.04),
};

export const playSound = (name, enabled = true) => {
  if (!enabled || !sounds[name]) return;
  getCtx()?.resume?.();
  sounds[name]();
};

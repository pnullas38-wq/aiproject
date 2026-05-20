import { memo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fetchWeather, fetchLocation, fetchBBCHeadlines, weatherLabel, generateBriefing } from '../services/weatherNews';

function Briefing() {
  const [weather, setWeather] = useState(null);
  const [headlines, setHeadlines] = useState([]);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [briefing, setBriefing] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const loc = await fetchLocation();
        setLocation(loc);
        const [w, h] = await Promise.all([
          fetchWeather(loc.lat, loc.lon),
          fetchBBCHeadlines(),
        ]);
        setWeather(w);
        setHeadlines(h);
        setBriefing(generateBriefing(w, h));
      } catch {
        setBriefing('Briefing systems offline. Retry shortly.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <motion.div className="font-orbitron text-cyan animate-pulse">Loading briefing...</motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="font-orbitron text-2xl blue-glow-text">Daily Intelligence Briefing</h2>

      <div className="hud-panel neon-border">
        <p className="text-sm text-slate-300 leading-relaxed font-rajdhani">{briefing}</p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="hud-panel">
          <h3 className="font-orbitron text-xs text-cyan mb-3 tracking-widest">WEATHER — {location?.city}</h3>
          {weather && (
            <div className="space-y-2">
              <p className="font-orbitron text-4xl text-cyan">{weather.current.temperature_2m}°C</p>
              <p className="text-slate-400">{weatherLabel(weather.current.weather_code)}</p>
              <p className="text-xs text-slate-600">
                Humidity {weather.current.relative_humidity_2m}% · Wind {weather.current.wind_speed_10m} km/h
              </p>
              {weather.daily && (
                <p className="text-xs text-sky mt-2">
                  Forecast: {weather.daily.temperature_2m_min?.[0]}° — {weather.daily.temperature_2m_max?.[0]}°
                </p>
              )}
            </div>
          )}
        </div>

        <div className="hud-panel overflow-hidden">
          <h3 className="font-orbitron text-xs text-cyan mb-3 tracking-widest">BBC HEADLINES</h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {headlines.map((h, i) => (
              <motion.a
                key={i}
                href={h.link}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="block text-xs text-slate-400 hover:text-cyan transition-colors border-l-2 border-electric/30 pl-2"
              >
                {h.title}
              </motion.a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(Briefing);

import { useState, useEffect } from 'react';
import { CloudSun, Newspaper, RefreshCw, MapPin } from 'lucide-react';
import { fetchWeather, fetchNewsHeadlines, weatherCodeLabel } from '../../services/weatherNews.js';

const DEFAULT_COORDS = { lat: 19.076, lon: 72.8777 }; // Mumbai fallback

export default function WeatherNewsPanel({ dreamMode }) {
  const [weather, setWeather] = useState(null);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [coords, setCoords] = useState(DEFAULT_COORDS);

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [w, n] = await Promise.all([
        fetchWeather(coords.lat, coords.lon),
        fetchNewsHeadlines(10).catch(() => []),
      ]);
      setWeather(w);
      setNews(n);
    } catch (e) {
      setError(e?.message || 'Failed to load briefing data');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!navigator.geolocation) {
      loadAll();
      return undefined;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
      },
      () => {},
      { maximumAge: 600_000, timeout: 8000 }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coords.lat, coords.lon]);

  const accent = dreamMode ? 'text-lumina-purple' : 'text-lumina-cyan';

  return (
    <div className="w-full h-full flex flex-col gap-6 overflow-y-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-orbitron text-xl uppercase tracking-widest opacity-60 flex items-center gap-2">
          <CloudSun size={22} className={accent} />
          Weather & news
        </h2>
        <button
          type="button"
          onClick={loadAll}
          disabled={loading}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl border border-white/15 font-orbitron text-[10px] tracking-widest hover:bg-white/5 ${loading ? 'opacity-50' : ''}`}
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          REFRESH
        </button>
      </div>

      <div className="flex items-center gap-2 font-rajdhani text-[10px] text-white/40">
        <MapPin size={12} />
        Open-Meteo @ {coords.lat.toFixed(2)}, {coords.lon.toFixed(2)}
      </div>

      {error && <p className="text-red-400 text-sm font-rajdhani">{error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel p-6 rounded-xl border border-white/10">
          <h3 className={`font-orbitron text-sm mb-4 ${accent}`}>Current conditions</h3>
          {weather ? (
            <div className="font-rajdhani space-y-2 text-white/80">
              <div className="text-4xl font-orbitron text-white">{Math.round(weather.temp)}°C</div>
              <div>{weatherCodeLabel(weather.code)}</div>
              <div className="text-xs text-white/40">Humidity {weather.humidity}% · Wind {weather.wind} km/h</div>
            </div>
          ) : (
            <p className="text-white/40 text-sm">{loading ? 'Loading…' : '—'}</p>
          )}
        </div>

        <div className="glass-panel p-6 rounded-xl border border-white/10">
          <h3 className={`font-orbitron text-sm mb-4 flex items-center gap-2 ${accent}`}>
            <Newspaper size={16} />
            World headlines
          </h3>
          <ul className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
            {news.length === 0 ? (
              <li className="text-white/35 text-sm font-rajdhani">
                {loading ? 'Fetching RSS…' : 'No headlines (CORS helper may be blocked).'}
              </li>
            ) : (
              news.map((item, i) => (
                <li key={i} className="text-sm">
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noreferrer"
                    className="font-rajdhani text-white/80 hover:text-lumina-cyan underline-offset-2 hover:underline"
                  >
                    {item.title}
                  </a>
                  <div className="text-[10px] text-white/25 mt-0.5">{item.pubDate}</div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}

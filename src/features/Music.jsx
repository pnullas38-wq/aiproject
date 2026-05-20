import { memo, useState } from 'react';
import { motion } from 'framer-motion';
import { useJarvis } from '../context/JarvisContext';
import { searchYouTube } from '../services/youtubeService';
import { buildYouTubeEmbedUrl } from '../lib/youtubePlay';

function Music() {
  const { musicState, setMusicState } = useJarvis();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    const result = await searchYouTube(query);
    setLoading(false);
    if (result?.videoId) {
      setMusicState({ videoId: result.videoId, title: result.title, playing: true });
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="font-orbitron text-2xl blue-glow-text">Neural Audio Matrix</h2>

      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search tracks..."
          className="flex-1 premium-glass rounded-lg px-4 py-2 text-sm bg-transparent outline-none focus:ring-1 focus:ring-cyan"
        />
        <button type="submit" className="btn-premium" disabled={loading}>
          {loading ? '...' : 'Play'}
        </button>
      </form>

      <div className="hud-panel aspect-video relative overflow-hidden neon-border">
        {musicState.videoId ? (
          <iframe
            title={musicState.title}
            src={buildYouTubeEmbedUrl(musicState.videoId)}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Visualizer />
            <p className="text-slate-500 text-sm mt-4">Voice: "play [song name]"</p>
          </div>
        )}
      </div>

      {musicState.title && (
        <p className="text-cyan font-orbitron text-sm tracking-wide">{musicState.title}</p>
      )}

      <div className="flex gap-2">
        <button type="button" className="btn-premium" onClick={() => setMusicState((s) => ({ ...s, playing: false }))}>
          Pause
        </button>
        <button type="button" className="btn-premium" onClick={() => setMusicState({ videoId: null, title: '', playing: false })}>
          Stop
        </button>
      </div>
    </div>
  );
}

function Visualizer() {
  return (
    <div className="flex items-end gap-1 h-16">
      {Array.from({ length: 24 }).map((_, i) => (
        <motion.div
          key={i}
          className="w-1.5 bg-gradient-to-t from-electric to-cyan rounded-full"
          animate={{ height: [8, 20 + Math.random() * 40, 8] }}
          transition={{ duration: 0.6 + Math.random() * 0.4, repeat: Infinity, delay: i * 0.05 }}
        />
      ))}
    </div>
  );
}

export default memo(Music);

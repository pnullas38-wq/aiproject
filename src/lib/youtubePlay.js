const PIPED_MIRRORS = [
  'https://pipedapi.kavin.rocks',
  'https://pipedapi.adminforge.de',
  'https://pipedapi.syncpundit.io',
];

export async function resolveYoutubeVideoId(query) {
  for (const base of PIPED_MIRRORS) {
    try {
      const r = await fetch(`${base}/search?q=${encodeURIComponent(query)}&filter=videos`);
      if (!r.ok) continue;
      const data = await r.json();
      const items = data.items || [];
      const stream = items.find((i) => i.type === 'stream') || items[0];
      if (stream?.url) {
        const m = stream.url.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
        if (m) return m[1];
      }
    } catch {
      /* next mirror */
    }
  }
  return null;
}

/** Opens YouTube in a new tab and returns embed URL for in-HUD player. */
export async function playSongOnYoutube(song) {
  const q = song.trim();
  if (!q) return { embedUrl: null, opened: false };

  const vid = await resolveYoutubeVideoId(q);
  if (vid) {
    const watch = `https://www.youtube.com/watch?v=${vid}`;
    window.open(watch, '_blank', 'noopener,noreferrer');
    return {
      embedUrl: `https://www.youtube.com/embed/${vid}?autoplay=1&mute=0&playsinline=1&rel=0&modestbranding=1&enablejsapi=1`,
      opened: true,
      videoId: vid,
    };
  }

  const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
  window.open(searchUrl, '_blank', 'noopener,noreferrer');
  return {
    embedUrl: `https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(q)}&autoplay=1&mute=0&playsinline=1`,
    opened: true,
    videoId: null,
  };
}

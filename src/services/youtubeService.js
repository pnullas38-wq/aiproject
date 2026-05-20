const PIPED_INSTANCES = [
  'https://pipedapi.kavin.rocks',
  'https://api.piped.projectsegfau.lt',
  'https://pipedapi.in.projectsegfau.lt',
];

export async function searchYouTube(query) {
  for (const base of PIPED_INSTANCES) {
    try {
      const url = `${base}/search?q=${encodeURIComponent(query)}&filter=music_videos`;
      const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) continue;
      const data = await res.json();
      const items = data.items ?? data ?? [];
      const first = Array.isArray(items) ? items[0] : null;
      if (first?.url || first?.id) {
        const id = (first.url || first.id).replace(/.*v=/, '').split('/').pop();
        return {
          videoId: id,
          title: first.title ?? query,
          thumbnail: first.thumbnail ?? first.thumbnailUrl,
        };
      }
    } catch {
      continue;
    }
  }
  // Fallback: direct YouTube search embed via query (limited)
  return {
    videoId: null,
    title: query,
    searchQuery: query,
  };
}

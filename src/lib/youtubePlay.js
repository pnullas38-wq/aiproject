export function extractSongQuery(text) {
  const patterns = [
    /play (.+)/i,
    /play song (.+)/i,
    /play music (.+)/i,
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m) return m[1].trim();
  }
  return null;
}

export function buildYouTubeEmbedUrl(videoId) {
  return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
}

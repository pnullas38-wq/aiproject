/**
 * Lightweight mood readout from MediaPipe Face Mesh landmarks (468 pts).
 * Not clinical FER — tuned for fun HUD feedback.
 */
export function estimateEmotionFromLandmarks(lm) {
  if (!lm || lm.length < 468) return 'neutral';
  const d = (i, j) => Math.hypot(lm[i].x - lm[j].x, lm[i].y - lm[j].y);

  const eyeScale = d(33, 263) || 0.08;
  const mouthOpen = d(13, 14) / eyeScale;
  const mouthWide = d(61, 291) / eyeScale;
  const browInner = d(107, 336) / eyeScale;

  if (mouthOpen > 0.42) return 'surprised';
  if (mouthWide > 0.95) return 'happy';
  if (mouthWide < 0.62 && mouthOpen < 0.18) return 'sad';
  if (browInner < 0.48 && mouthOpen < 0.22) return 'angry';
  if (mouthOpen > 0.22 && mouthOpen <= 0.42) return 'excited';
  return 'neutral';
}

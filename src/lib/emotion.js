// Heuristic emotion detection from facial landmarks ratios
export const EMOTIONS = ['neutral', 'happy', 'sad', 'surprised', 'angry', 'excited'];

export function detectEmotionFromLandmarks(landmarks) {
  if (!landmarks || landmarks.length < 468) return { emotion: 'neutral', confidence: 0.5 };

  const mouthLeft = landmarks[61];
  const mouthRight = landmarks[291];
  const upperLip = landmarks[13];
  const lowerLip = landmarks[14];
  const leftBrow = landmarks[70];
  const rightBrow = landmarks[300];
  const noseTip = landmarks[1];
  const leftEye = landmarks[33];
  const rightEye = landmarks[263];

  const mouthWidth = Math.hypot(mouthRight.x - mouthLeft.x, mouthRight.y - mouthLeft.y);
  const mouthOpen = Math.abs(lowerLip.y - upperLip.y);
  const browRaise = ((leftBrow.y + rightBrow.y) / 2) - noseTip.y;
  const eyeOpen = (Math.abs(leftEye.y - landmarks[159].y) + Math.abs(rightEye.y - landmarks[386].y)) / 2;
  const smileRatio = mouthOpen / (mouthWidth + 0.001);

  let emotion = 'neutral';
  let confidence = 0.6;

  if (smileRatio > 0.35 && browRaise < -0.02) {
    emotion = 'happy';
    confidence = 0.85;
  } else if (smileRatio > 0.45) {
    emotion = 'excited';
    confidence = 0.8;
  } else if (mouthOpen > 0.08 && eyeOpen > 0.04) {
    emotion = 'surprised';
    confidence = 0.75;
  } else if (browRaise > 0.01 && smileRatio < 0.2) {
    emotion = 'angry';
    confidence = 0.7;
  } else if (smileRatio < 0.15 && browRaise > 0.005) {
    emotion = 'sad';
    confidence = 0.65;
  }

  return { emotion, confidence: Math.min(confidence, 0.95) };
}

export const emotionColors = {
  neutral: '#60a5fa',
  happy: '#22d3ee',
  sad: '#6366f1',
  surprised: '#fbbf24',
  angry: '#ef4444',
  excited: '#a78bfa',
};

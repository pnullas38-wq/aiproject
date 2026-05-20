import { useRef, useCallback } from 'react';
import { detectEmotionFromLandmarks } from '../lib/emotion';

export function useEmotionDetection({ onEmotionChange, throttleMs = 200 } = {}) {
  const lastUpdate = useRef(0);

  const processLandmarks = useCallback((landmarks) => {
    const now = Date.now();
    if (now - lastUpdate.current < throttleMs) return;
    lastUpdate.current = now;

    const result = detectEmotionFromLandmarks(landmarks);
    onEmotionChange?.(result);
    return result;
  }, [onEmotionChange, throttleMs]);

  return { processLandmarks };
}

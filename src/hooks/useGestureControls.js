import { useRef, useCallback } from 'react';

const GESTURE_DEBOUNCE = 2000;

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function detectGesture(landmarks) {
  if (!landmarks || landmarks.length < 21) return null;

  const thumb = landmarks[4];
  const index = landmarks[8];
  const middle = landmarks[12];
  const ring = landmarks[16];
  const pinky = landmarks[20];
  const wrist = landmarks[0];
  const indexMcp = landmarks[5];
  const middleMcp = landmarks[9];
  const ringMcp = landmarks[13];
  const pinkyMcp = landmarks[17];

  const pinchDist = dist(thumb, index);
  const fingersUp = [
    index.y < indexMcp.y,
    middle.y < middleMcp.y,
    ring.y < ringMcp.y,
    pinky.y < pinkyMcp.y,
  ];
  const upCount = fingersUp.filter(Boolean).length;

  // Pinch: thumb-index close
  if (pinchDist < 0.05) return 'pinch';

  // Peace: index + middle up, ring + pinky down
  if (fingersUp[0] && fingersUp[1] && !fingersUp[2] && !fingersUp[3]) return 'peace';

  // Point: only index up
  if (fingersUp[0] && !fingersUp[1] && !fingersUp[2] && !fingersUp[3]) return 'point';

  // Open palm: all fingers up
  if (upCount >= 4 && dist(wrist, middle) > 0.15) return 'palm';

  return null;
}

export function useGestureControls({ onGesture, debounceMs = GESTURE_DEBOUNCE } = {}) {
  const lastGesture = useRef(null);
  const lastTime = useRef(0);

  const processHands = useCallback((multiHandLandmarks) => {
    if (!multiHandLandmarks?.[0]) return null;

    const gesture = detectGesture(multiHandLandmarks[0]);
    if (!gesture) return null;

    const now = Date.now();
    if (gesture === lastGesture.current && now - lastTime.current < debounceMs) {
      return null;
    }

    lastGesture.current = gesture;
    lastTime.current = now;
    onGesture?.(gesture);
    return gesture;
  }, [onGesture, debounceMs]);

  return { processHands };
}

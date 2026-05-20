import { useEffect, useRef, useCallback, useState } from 'react';
import { Hand, Scan, Sparkles } from 'lucide-react';
import { estimateEmotionFromLandmarks } from './lib/emotionFromFaceMesh.js';

// CDN-hosted MediaPipe assets (Vite-friendly; avoids broken wasm paths from node_modules)
const MEDIAPIPE_HANDS_VERSION = '0.4.1646424915';
const locateHandsFile = (file) =>
  `https://cdn.jsdelivr.net/npm/@mediapipe/hands@${MEDIAPIPE_HANDS_VERSION}/${file}`;

const MEDIAPIPE_FACE_VERSION = '0.4.1633559619';
const locateFaceFile = (file) =>
  `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@${MEDIAPIPE_FACE_VERSION}/${file}`;

function dist2(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

/** Tip farther from wrist than pip → finger looks extended (works in most orientations). */
function isFingerExtended(lm, tipIdx, pipIdx) {
  const wrist = lm[0];
  const tip = lm[tipIdx];
  const pip = lm[pipIdx];
  const dTip = dist2(tip, wrist);
  const dPip = dist2(pip, wrist);
  return dTip > dPip * 1.08;
}

function detectGesture(lm) {
  const thumbTip = lm[4];
  const indexTip = lm[8];
  const pinch = dist2(thumbTip, indexTip) < 0.06;

  const indexE = isFingerExtended(lm, 8, 6);
  const middleE = isFingerExtended(lm, 12, 10);
  const ringE = isFingerExtended(lm, 16, 14);
  const pinkyE = isFingerExtended(lm, 20, 18);

  if (pinch) return 'pinch';
  if (indexE && middleE && !ringE && !pinkyE) return 'peace';
  if (indexE && !middleE && !ringE && !pinkyE) return 'point';
  /** Spread four fingers — thumb optional (clearer than requiring thumb detection). */
  if (indexE && middleE && ringE && pinkyE) return 'open_palm';
  if (!indexE && !middleE && !ringE && !pinkyE) return 'fist';

  return 'unknown';
}

/**
 * Camera + MediaPipe Hands. Fires onGesture with debouncing.
 * gesture → pinch: toggle voice | peace: dream mode | point: music tab | open_palm: dashboard | fist: (unused, stable pose)
 */
export default function HandGestureControl({ enabled, dreamMode, onGesture, onStatus, onEmotionStatus }) {
  const videoRef = useRef(null);
  const [tracking, setTracking] = useState(false);
  const [error, setError] = useState(null);
  const lastGestureAt = useRef(0);
  const lastLabel = useRef('');
  const lastEmotionAt = useRef(0);
  const lastEmotionSent = useRef(null);

  const emit = useCallback(
    (gesture) => {
      const now = Date.now();
      if (gesture === 'unknown' || gesture === 'fist') {
        lastLabel.current = '';
        return;
      }
      if (now - lastGestureAt.current < 1100 && lastLabel.current === gesture) return;
      if (now - lastGestureAt.current < 450) return;
      lastGestureAt.current = now;
      lastLabel.current = gesture;
      onGesture?.(gesture);
    },
    [onGesture]
  );

  useEffect(() => {
    if (!enabled) return undefined;

    let hands = null;
    let faceMesh = null;
    let camera = null;
    let cancelled = false;

    (async () => {
      try {
        const { Hands } = await import('@mediapipe/hands');
        const { FaceMesh } = await import('@mediapipe/face_mesh');
        const { Camera } = await import('@mediapipe/camera_utils');

        if (cancelled || !videoRef.current) return;

        hands = new Hands({
          locateFile: locateHandsFile,
        });
        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 1,
          minDetectionConfidence: 0.65,
          minTrackingConfidence: 0.6,
        });

        const prevG = { current: null };
        hands.onResults((results) => {
          if (!results.multiHandLandmarks?.length) {
            if (prevG.current !== null) {
              prevG.current = null;
              onStatus?.(null);
            }
            return;
          }
          const lm = results.multiHandLandmarks[0];
          const g = detectGesture(lm);
          if (g !== prevG.current) {
            prevG.current = g;
            onStatus?.(g);
          }
          emit(g);
        });

        faceMesh = new FaceMesh({ locateFile: locateFaceFile });
        faceMesh.setOptions({
          maxNumFaces: 1,
          refineLandmarks: true,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        const prevFace = { current: null };
        faceMesh.onResults((results) => {
          if (!results.multiFaceLandmarks?.length) {
            if (prevFace.current !== null) {
              prevFace.current = null;
              lastEmotionSent.current = null;
              onEmotionStatus?.(null);
            }
            return;
          }
          const lm = results.multiFaceLandmarks[0];
          const emotion = estimateEmotionFromLandmarks(lm);
          const now = Date.now();
          if (emotion === lastEmotionSent.current && now - lastEmotionAt.current < 350) return;
          lastEmotionAt.current = now;
          if (emotion !== lastEmotionSent.current) {
            lastEmotionSent.current = emotion;
            prevFace.current = emotion;
            onEmotionStatus?.(emotion);
          }
        });

        camera = new Camera(videoRef.current, {
          onFrame: async () => {
            if (!videoRef.current) return;
            if (hands) await hands.send({ image: videoRef.current });
            if (faceMesh) await faceMesh.send({ image: videoRef.current });
          },
          width: 480,
          height: 360,
        });

        await camera.start();
        if (!cancelled) {
          setTracking(true);
          setError(null);
        }
      } catch (e) {
        console.error('Hand gesture init failed:', e);
        if (!cancelled) {
          setError(e?.message || 'Camera or MediaPipe failed');
          setTracking(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      setTracking(false);
      try {
        camera?.stop?.();
      } catch (_) {
        /* ignore */
      }
      hands?.close?.();
      faceMesh?.close?.();
    };
  }, [enabled, emit, onStatus, onEmotionStatus]);

  if (!enabled) return null;

  return (
    <div
      className={`fixed bottom-6 right-6 z-[60] pointer-events-none flex flex-col items-end gap-2 ${
        dreamMode ? 'text-lumina-purple' : 'text-lumina-cyan'
      }`}
    >
      <div className="pointer-events-auto rounded-2xl border border-white/15 bg-white/5 backdrop-blur-md p-3 shadow-xl max-w-[220px]">
        <div className="flex items-center gap-2 font-rajdhani text-[10px] uppercase tracking-widest text-white/50 mb-2">
          {tracking ? <Scan size={14} className="animate-pulse" /> : <Hand size={14} />}
          Neural vision
        </div>
        <div className="flex items-center gap-1 font-rajdhani text-[9px] text-white/35 mb-2">
          <Sparkles size={10} />
          Hands + face affect
        </div>
        <video
          ref={videoRef}
          className="rounded-lg w-[180px] h-[135px] object-cover scale-x-[-1] bg-black/80"
          playsInline
          muted
        />
        <p className="mt-2 font-rajdhani text-[9px] text-white/40 leading-snug">
          Pinch · V-sign · Point · Open palm. Allow camera when prompted.
        </p>
        {error && <p className="mt-1 text-[9px] text-red-400">{error}</p>}
      </div>
    </div>
  );
}

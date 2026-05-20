import { useEffect, useRef, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Hand, Scan, Sparkles, User } from 'lucide-react';
import { estimateEmotionFromLandmarks } from '../lib/emotionFromFaceMesh.js';

const MEDIAPIPE_HANDS_VERSION = '0.4.1646424915';
const locateHandsFile = (file) =>
  `https://cdn.jsdelivr.net/npm/@mediapipe/hands@${MEDIAPIPE_HANDS_VERSION}/${file}`;

const MEDIAPIPE_FACE_VERSION = '0.4.1633559619';
const locateFaceFile = (file) =>
  `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@${MEDIAPIPE_FACE_VERSION}/${file}`;

const EMOTION_COLORS = {
  happy: '#34d399',
  sad: '#60a5fa',
  angry: '#f87171',
  surprised: '#fbbf24',
  excited: '#a78bfa',
  neutral: '#94a3b8',
};

function dist2(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function isFingerExtended(lm, tipIdx, pipIdx) {
  const wrist = lm[0];
  const dTip = dist2(lm[tipIdx], wrist);
  const dPip = dist2(lm[pipIdx], wrist);
  return dTip > dPip * 1.08;
}

function detectGesture(lm) {
  const pinch = dist2(lm[4], lm[8]) < 0.06;
  const indexE = isFingerExtended(lm, 8, 6);
  const middleE = isFingerExtended(lm, 12, 10);
  const ringE = isFingerExtended(lm, 16, 14);
  const pinkyE = isFingerExtended(lm, 20, 18);
  if (pinch) return 'pinch';
  if (indexE && middleE && !ringE && !pinkyE) return 'peace';
  if (indexE && !middleE && !ringE && !pinkyE) return 'point';
  if (indexE && middleE && ringE && pinkyE) return 'open_palm';
  if (!indexE && !middleE && !ringE && !pinkyE) return 'fist';
  return 'unknown';
}

function drawFaceOverlay(ctx, lm, w, h, emotion) {
  if (!lm?.length) return;
  const pts = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
  ctx.strokeStyle = EMOTION_COLORS[emotion] || '#3b82f6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  pts.forEach((idx, i) => {
    const x = lm[idx].x * w;
    const y = lm[idx].y * h;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.stroke();

  const nose = lm[1];
  ctx.fillStyle = 'rgba(59,130,246,0.9)';
  ctx.beginPath();
  ctx.arc(nose.x * w, nose.y * h, 4, 0, Math.PI * 2);
  ctx.fill();
}

export default function NeuralVisionPanel({ enabled, onGesture, onStatus, onEmotionStatus }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const faceLmRef = useRef(null);
  const [tracking, setTracking] = useState(false);
  const [error, setError] = useState(null);
  const [localEmotion, setLocalEmotion] = useState(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const lastGestureAt = useRef(0);
  const lastLabel = useRef('');

  const emit = useCallback(
    (gesture) => {
      const now = Date.now();
      if (gesture === 'unknown' || gesture === 'fist') return;
      if (now - lastGestureAt.current < 1100 && lastLabel.current === gesture) return;
      if (now - lastGestureAt.current < 450) return;
      lastGestureAt.current = now;
      lastLabel.current = gesture;
      onGesture?.(gesture);
    },
    [onGesture]
  );

  const paint = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return;
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    if (faceLmRef.current) {
      drawFaceOverlay(ctx, faceLmRef.current, w, h, localEmotion || 'neutral');
    }
  }, [localEmotion]);

  useEffect(() => {
    if (!enabled) return undefined;

    let hands = null;
    let faceMesh = null;
    let camera = null;
    let cancelled = false;
    let rafId = 0;

    const loopPaint = () => {
      paint();
      rafId = requestAnimationFrame(loopPaint);
    };
    rafId = requestAnimationFrame(loopPaint);

    (async () => {
      try {
        const { Hands } = await import('@mediapipe/hands');
        const { FaceMesh } = await import('@mediapipe/face_mesh');
        const { Camera } = await import('@mediapipe/camera_utils');

        if (cancelled || !videoRef.current) return;

        hands = new Hands({ locateFile: locateHandsFile });
        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 1,
          minDetectionConfidence: 0.6,
          minTrackingConfidence: 0.55,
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
          const g = detectGesture(results.multiHandLandmarks[0]);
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
          minDetectionConfidence: 0.4,
          minTrackingConfidence: 0.4,
        });

        let lastEmit = 0;
        faceMesh.onResults((results) => {
          if (!results.multiFaceLandmarks?.length) {
            faceLmRef.current = null;
            setFaceDetected(false);
            onEmotionStatus?.(null);
            setLocalEmotion(null);
            return;
          }
          const lm = results.multiFaceLandmarks[0];
          faceLmRef.current = lm;
          setFaceDetected(true);
          const emotion = estimateEmotionFromLandmarks(lm);
          setLocalEmotion(emotion);
          const now = Date.now();
          if (now - lastEmit > 280) {
            lastEmit = now;
            onEmotionStatus?.(emotion);
          }
        });

        let busy = false;
        camera = new Camera(videoRef.current, {
          onFrame: async () => {
            if (busy || !videoRef.current) return;
            busy = true;
            try {
              await hands.send({ image: videoRef.current });
              await faceMesh.send({ image: videoRef.current });
            } finally {
              busy = false;
            }
          },
          width: 640,
          height: 480,
        });

        await camera.start();
        if (!cancelled) {
          setTracking(true);
          setError(null);
        }
      } catch (e) {
        console.error('NeuralVisionPanel:', e);
        if (!cancelled) {
          setError('Allow camera access in browser settings.');
          setTracking(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      setTracking(false);
      try {
        camera?.stop?.();
      } catch {
        /* ignore */
      }
      hands?.close?.();
      faceMesh?.close?.();
    };
  }, [enabled, emit, onStatus, onEmotionStatus, paint]);

  if (!enabled) return null;

  const moodColor = EMOTION_COLORS[localEmotion] || '#3b82f6';

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      className="pointer-events-auto w-full"
    >
      <div className="premium-glass rounded-2xl p-4 border border-blue-500/25 shadow-[0_0_40px_rgba(37,99,235,0.15)]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {tracking ? <Scan size={16} className="text-blue-400 animate-pulse" /> : <User size={16} className="text-blue-500/50" />}
            <span className="font-orbitron text-[10px] tracking-[0.2em] text-blue-300/80">MOOD SCANNER</span>
          </div>
          <Sparkles size={14} className="text-blue-400/60" />
        </div>

        <div className="relative rounded-xl overflow-hidden bg-[#020617] aspect-[4/3] border border-blue-500/20">
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
            playsInline
            muted
            autoPlay
          />
          <canvas
            ref={canvasRef}
            width={640}
            height={480}
            className="absolute inset-0 w-full h-full object-cover scale-x-[-1] pointer-events-none"
          />
          {!faceDetected && tracking && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
              <p className="font-rajdhani text-xs text-blue-200/70 text-center px-4">Center your face in frame</p>
            </div>
          )}
          <AnimatePresence>
            {localEmotion && (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute bottom-3 left-3 right-3 flex justify-center"
              >
                <span
                  className="font-orbitron text-sm px-4 py-1.5 rounded-full border backdrop-blur-md uppercase tracking-widest"
                  style={{
                    color: moodColor,
                    borderColor: `${moodColor}66`,
                    boxShadow: `0 0 24px ${moodColor}44`,
                    background: 'rgba(2,6,23,0.75)',
                  }}
                >
                  {localEmotion}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-3 flex items-center gap-2 font-rajdhani text-[10px] text-blue-300/50">
          <Hand size={12} />
          Gestures: pinch · V · point · palm
        </div>
        {error && <p className="mt-2 text-[10px] text-red-400">{error}</p>}
      </div>
    </motion.div>
  );
}

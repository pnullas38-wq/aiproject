import { useRef, useEffect, useState, useCallback, memo } from 'react';
import { motion } from 'framer-motion';
import { Hands } from '@mediapipe/hands';
import { FaceMesh } from '@mediapipe/face_mesh';
import { Camera } from '@mediapipe/camera_utils';
import { useJarvis } from '../context/JarvisContext';
import { useEmotionDetection } from '../hooks/useEmotionDetection';
import { useGestureControls } from '../hooks/useGestureControls';
import { emotionColors } from '../lib/emotion';
import { playSound } from '../lib/audio';

function NeuralVisionPanel() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [active, setActive] = useState(false);
  const [scanLine, setScanLine] = useState(0);
  const {
    setEmotion, setGestureLabel, navigate, toggleDreamMode,
    setIsListening, isListening, settings, log,
  } = useJarvis();

  const { processLandmarks } = useEmotionDetection({
    onEmotionChange: setEmotion,
  });

  const handleGesture = useCallback((gesture) => {
    const labels = { pinch: 'Pinch — Voice Toggle', peace: 'Peace — Dream Mode', point: 'Point — Music', palm: 'Palm — Dashboard' };
    setGestureLabel(labels[gesture] ?? gesture);
    log(`Gesture: ${gesture}`, 'system');
    if (settings.soundEnabled) playSound('pulse', settings.soundEnabled);

    switch (gesture) {
      case 'pinch':
        setIsListening(!isListening);
        break;
      case 'peace':
        toggleDreamMode();
        break;
      case 'point':
        navigate('music');
        break;
      case 'palm':
        navigate('dashboard');
        break;
      default:
        break;
    }
    setTimeout(() => setGestureLabel(''), 3000);
  }, [setGestureLabel, navigate, toggleDreamMode, setIsListening, isListening, settings.soundEnabled, log]);

  const { processHands } = useGestureControls({ onGesture: handleGesture });

  useEffect(() => {
    const anim = setInterval(() => setScanLine((s) => (s + 2) % 100), 50);
    return () => clearInterval(anim);
  }, []);

  useEffect(() => {
    if (!active || !videoRef.current) return;

    let camera = null;
    let hands = null;
    let faceMesh = null;
    let cancelled = false;

    const drawOverlay = (faceLms, handLms) => {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (!canvas || !video) return;
      const ctx = canvas.getContext('2d');
      canvas.width = video.videoWidth || 320;
      canvas.height = video.videoHeight || 240;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = settings.dreamMode ? 'rgba(167,139,250,0.6)' : 'rgba(34,211,238,0.6)';
      ctx.lineWidth = 1;

      if (faceLms) {
        ctx.beginPath();
        const jaw = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
        jaw.forEach((idx, i) => {
          const p = faceLms[idx];
          if (!p) return;
          const x = p.x * canvas.width;
          const y = p.y * canvas.height;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.stroke();
      }

      if (handLms?.[0]) {
        handLms[0].forEach((p, i) => {
          if (i % 4 === 0) {
            ctx.beginPath();
            ctx.arc(p.x * canvas.width, p.y * canvas.height, 4, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(34, 211, 238, 0.8)';
            ctx.fill();
          }
        });
      }

      ctx.fillStyle = settings.dreamMode ? 'rgba(124,58,237,0.15)' : 'rgba(34,211,238,0.08)';
      ctx.fillRect(0, (scanLine / 100) * canvas.height - 2, canvas.width, 4);
    };

    const init = async () => {
      hands = new Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      });
      hands.setOptions({ maxNumHands: 1, modelComplexity: 1, minDetectionConfidence: 0.6, minTrackingConfidence: 0.5 });
      hands.onResults((results) => {
        if (cancelled) return;
        processHands(results.multiHandLandmarks);
        drawOverlay(null, results.multiHandLandmarks);
      });

      faceMesh = new FaceMesh({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
      });
      faceMesh.setOptions({ maxNumFaces: 1, refineLandmarks: true, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
      faceMesh.onResults((results) => {
        if (cancelled) return;
        if (results.multiFaceLandmarks?.[0]) {
          processLandmarks(results.multiFaceLandmarks[0]);
        }
        drawOverlay(results.multiFaceLandmarks?.[0], null);
      });

      camera = new Camera(videoRef.current, {
        onFrame: async () => {
          if (cancelled) return;
          await hands.send({ image: videoRef.current });
          await faceMesh.send({ image: videoRef.current });
        },
        width: 320,
        height: 240,
      });
      await camera.start();
      log('Neural vision online', 'system');
    };

    init().catch(() => log('Camera access denied', 'error'));

    return () => {
      cancelled = true;
      camera?.stop?.();
      hands?.close?.();
      faceMesh?.close?.();
    };
  }, [active, processLandmarks, processHands, settings.dreamMode, scanLine, log]);

  const { emotion } = useJarvis();

  return (
    <div className="hud-panel flex flex-col h-full">
      <div className="flex items-center justify-between mb-2">
        <span className="font-orbitron text-[10px] text-cyan tracking-widest">NEURAL SCANNER</span>
        <button
          type="button"
          onClick={() => setActive(!active)}
          className={`text-[10px] px-2 py-1 rounded font-orbitron ${active ? 'bg-cyan/20 text-cyan' : 'bg-slate-800 text-slate-500'}`}
        >
          {active ? 'ACTIVE' : 'START'}
        </button>
      </div>

      <div className="relative flex-1 min-h-[180px] rounded-lg overflow-hidden neon-border bg-black/50">
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover opacity-80 mirror"
          style={{ transform: 'scaleX(-1)' }}
          playsInline
          muted
        />
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ transform: 'scaleX(-1)' }}
        />
        {!active && (
          <div className="absolute inset-0 flex items-center justify-center bg-navy/80">
            <p className="text-xs text-slate-500 font-orbitron">INIT CAMERA</p>
          </div>
        )}
        <div className="absolute top-2 left-2 right-2 flex justify-between text-[10px]">
          <span
            className="px-2 py-0.5 rounded premium-glass uppercase font-orbitron"
            style={{ color: emotionColors[emotion.emotion], borderColor: emotionColors[emotion.emotion] }}
          >
            {emotion.emotion}
          </span>
          <span className="text-slate-500">{Math.round(emotion.confidence * 100)}%</span>
        </div>
      </div>

      <motion.div
        className="mt-2 grid grid-cols-3 gap-1 text-[9px] font-orbitron text-slate-500"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {['Pinch', 'Peace', 'Point', 'Palm'].map((g) => (
          <span key={g} className="text-center py-1 rounded bg-slate-900/50">{g}</span>
        ))}
      </motion.div>
    </div>
  );
}

export default memo(NeuralVisionPanel);

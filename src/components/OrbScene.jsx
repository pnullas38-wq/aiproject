import { memo, useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { useJarvis } from '../context/JarvisContext';

function EnergyRings({ dream, intensity }) {
  const ring1 = useRef();
  const ring2 = useRef();

  useFrame((_, delta) => {
    if (ring1.current) ring1.current.rotation.z += delta * 0.4;
    if (ring2.current) ring2.current.rotation.x += delta * 0.3;
  });

  const color = dream ? '#7c3aed' : '#22d3ee';

  return (
    <>
      <mesh ref={ring1} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.8, 0.02, 16, 100]} />
        <meshBasicMaterial color={color} transparent opacity={0.4 * intensity} />
      </mesh>
      <mesh ref={ring2} rotation={[Math.PI / 3, Math.PI / 4, 0]}>
        <torusGeometry args={[2.2, 0.015, 16, 100]} />
        <meshBasicMaterial color={dream ? '#a78bfa' : '#3b82f6'} transparent opacity={0.25 * intensity} />
      </mesh>
    </>
  );
}

function CoreOrb({ dream, speaking, intensity, micLevel }) {
  const meshRef = useRef();
  const pulse = speaking ? 1.4 : 1 + micLevel * 0.5;

  useFrame((state) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y = state.clock.elapsedTime * 0.35;
    meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.15;
    const scale = (0.85 + Math.sin(state.clock.elapsedTime * 2) * 0.05) * pulse * (0.9 + intensity * 0.2);
    meshRef.current.scale.setScalar(scale);
  });

  const emissive = dream ? '#7c3aed' : '#3b82f6';
  const color = dream ? '#a78bfa' : '#60a5fa';

  return (
    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.4}>
      <mesh ref={meshRef}>
        <icosahedronGeometry args={[0.9, 4]} />
        <MeshDistortMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={speaking ? 2 : 0.8 + intensity}
          distort={speaking ? 0.45 : 0.25}
          speed={speaking ? 4 : 2}
          roughness={0.1}
          metalness={0.9}
          transparent
          opacity={0.95}
        />
      </mesh>
    </Float>
  );
}

function ParticleField({ dream, count = 80 }) {
  const points = useRef();
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2.5 + Math.random() * 2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (points.current) points.current.rotation.y = state.clock.elapsedTime * 0.05;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        color={dream ? '#a78bfa' : '#22d3ee'}
        transparent
        opacity={0.7}
        sizeAttenuation
      />
    </points>
  );
}

function Scene({ dream, speaking, intensity, micLevel }) {
  return (
    <>
      <ambientLight intensity={0.2} />
      <pointLight position={[5, 5, 5]} intensity={1.5} color={dream ? '#7c3aed' : '#60a5fa'} />
      <pointLight position={[-5, -3, 2]} intensity={0.8} color="#22d3ee" />
      <CoreOrb dream={dream} speaking={speaking} intensity={intensity} micLevel={micLevel} />
      <EnergyRings dream={dream} intensity={intensity} />
      <ParticleField dream={dream} />
      <EffectComposer>
        <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.9} intensity={1.2 + intensity * 0.5} />
      </EffectComposer>
    </>
  );
}

function OrbScene({ className = '', compact = false }) {
  const { settings, voiceState, orbIntensity, micLevel } = useJarvis();
  const speaking = voiceState === 'speaking';

  return (
    <div className={`${className} ${compact ? 'h-48 w-48' : 'h-64 w-64 md:h-80 md:w-80'}`}>
      <Canvas
        camera={{ position: [0, 0, compact ? 5 : 4.5], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <Scene
          dream={settings.dreamMode}
          speaking={speaking}
          intensity={orbIntensity}
          micLevel={micLevel}
        />
      </Canvas>
    </div>
  );
}

export default memo(OrbScene);

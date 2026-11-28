import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Procedural animated river surface
function WaterSurface() {
  const meshRef = useRef<THREE.Mesh>(null);

  // Create geometry with sufficient subdivisions for wave distortion
  const geometry = useMemo(() => new THREE.PlaneGeometry(60, 40, 64, 48), []);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime() * 0.8;
    const position = geometry.attributes.position;
    if (!position) return;

    for (let i = 0; i < position.count; i++) {
      const u = position.getX(i);
      const v = position.getY(i);
      // Gentle sinusoidal river ripple
      const z =
        Math.sin(u * 0.3 + t) * 0.22 +
        Math.cos(v * 0.4 + t * 0.7) * 0.18 +
        Math.sin((u + v) * 0.2 + t * 0.5) * 0.12;
      position.setZ(i, z);
    }
    position.needsUpdate = true;
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      rotation={[-Math.PI / 2.3, 0, 0]}
      position={[0, -2.5, -4]}
    >
      <meshStandardMaterial
        color="#080e14"
        roughness={0.15}
        metalness={0.85}
        flatShading={false}
      />
    </mesh>
  );
}

// Floating golden embers rising from the Mashaal torches
function FloatingEmbers({ count = 80 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  const [positions, speeds] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 35; // x
      pos[i * 3 + 1] = Math.random() * 15 - 3; // y
      pos[i * 3 + 2] = (Math.random() - 0.5) * 20 - 5; // z
      spd[i] = 0.5 + Math.random() * 1.2;
    }
    return [pos, spd];
  }, [count]);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    const posAttr = pointsRef.current.geometry.attributes.position;
    if (!posAttr) return;

    for (let i = 0; i < count; i++) {
      const spd = speeds[i] ?? 1.0;
      let y = posAttr.getY(i) + spd * delta * 1.5;
      if (y > 12) {
        y = -3;
        posAttr.setX(i, (Math.random() - 0.5) * 35);
      }
      posAttr.setY(i, y);
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.16}
        color="#D4AF37"
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// Rowing scull silhouette gliding across the river
function RowingBoatSilhouette() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    // Glide from left to right in a loop
    const x = ((t * 2.2) % 45) - 22;
    groupRef.current.position.x = x;
    // Gentle bobbing on waves
    groupRef.current.position.y = -1.9 + Math.sin(t * 2.5) * 0.08;
    groupRef.current.rotation.z = Math.sin(t * 2.5) * 0.02;
  });

  return (
    <group ref={groupRef} position={[-15, -1.9, -6]}>
      {/* Sleek Racing Scull Hull */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.15, 0.22, 5.5, 16]} />
        <meshStandardMaterial color="#050608" roughness={0.9} />
      </mesh>

      {/* Rower 1 silhouette */}
      <mesh position={[0.6, 0.45, 0]}>
        <sphereGeometry args={[0.22, 12, 12]} />
        <meshStandardMaterial color="#040507" />
      </mesh>
      {/* Rower 2 silhouette */}
      <mesh position={[-0.8, 0.45, 0]}>
        <sphereGeometry args={[0.22, 12, 12]} />
        <meshStandardMaterial color="#040507" />
      </mesh>

      {/* Oars */}
      <mesh position={[0.6, 0.2, 1.2]} rotation={[0.4, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 2.8, 8]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.6} />
      </mesh>
      <mesh position={[0.6, 0.2, -1.2]} rotation={[-0.4, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 2.8, 8]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.6} />
      </mesh>
    </group>
  );
}

export default function MulaRiverCanvas() {
  const [hasWebGL, setHasWebGL] = useState(true);
  const [isLowPerformance, setIsLowPerformance] = useState(false);

  useEffect(() => {
    // Detect mobile or low performance device
    if (typeof window !== 'undefined') {
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      const isSlowHardware = navigator.hardwareConcurrency ? navigator.hardwareConcurrency <= 4 : false;
      if (isMobile || isSlowHardware) {
        setIsLowPerformance(true);
      }
    }
  }, []);

  // Graceful fallback for devices that disable WebGL or have low performance
  if (!hasWebGL || isLowPerformance) {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Cinematic static gradient and animated CSS river lights */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#060709] via-[#09111c] to-[#060709] opacity-95" />
        <div className="absolute bottom-0 left-0 right-0 h-96 bg-[radial-gradient(ellipse_70%_40%_at_50%_100%,rgba(212,175,55,0.12),transparent_70%)] animate-pulse" />
        {/* Floating CSS embers */}
        <div className="absolute inset-0 bg-[radial-gradient(#D4AF37_1px,transparent_1px)] [background-size:48px_48px] opacity-20" />
      </div>
    );
  }

  return (
    <div className="absolute inset-0 pointer-events-none z-0">
      <Canvas
        camera={{ position: [0, 1.5, 9], fov: 50 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
        }}
        onError={() => setHasWebGL(false)}
      >
        {/* Atmospheric lighting */}
        <ambientLight intensity={0.25} />
        <directionalLight position={[0, 8, 4]} intensity={0.9} color="#F0D98A" />
        <pointLight position={[0, -1, 0]} intensity={2.5} distance={15} color="#FF6B35" />
        <fog attach="fog" args={['#060709', 10, 32]} />

        {/* 3D Elements */}
        <WaterSurface />
        <FloatingEmbers count={70} />
        <RowingBoatSilhouette />
      </Canvas>
    </div>
  );
}

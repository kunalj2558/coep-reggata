import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useTheme } from '@/context/ThemeContext';

// Procedural animated river surface
// Light theme: Rich deep river blue (#0284c7 / #0369a1)
// Dark theme: Luminous moonlit silver-white (#ffffff)
function WaterSurface({ isLight }: { isLight: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [waterTex, setWaterTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load(
      '/textures/mula-water.avif',
      (tex) => {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(6, 4);
        tex.colorSpace = THREE.SRGBColorSpace;
        setWaterTex(tex);
      },
      undefined,
      () => {
        // Fallback to procedural material if texture fails
      }
    );
  }, []);

  // Create geometry with subdivisions for dynamic wave distortion
  const geometry = useMemo(() => new THREE.PlaneGeometry(60, 40, 64, 48), []);

  useFrame(({ clock }, delta) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime() * 0.85;
    const position = geometry.attributes.position;
    if (!position) return;

    // Real-time flowing river ripple texture
    if (waterTex) {
      waterTex.offset.x = (waterTex.offset.x + delta * 0.045) % 1;
      waterTex.offset.y = Math.sin(t * 0.3) * 0.04;
    }

    for (let i = 0; i < position.count; i++) {
      const u = position.getX(i);
      const v = position.getY(i);
      // Sinusoidal river ripples creating natural undulating water waves
      const z =
        Math.sin(u * 0.32 + t) * 0.24 +
        Math.cos(v * 0.42 + t * 0.72) * 0.18 +
        Math.sin((u + v) * 0.2 + t * 0.5) * 0.12;
      position.setZ(i, z);
    }
    position.needsUpdate = true;
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      rotation={[-Math.PI / 2.35, 0, 0]}
      position={[0, -4.3, -4]}
    >
      <meshStandardMaterial
        key={waterTex ? 'textured' : 'plain'}
        map={waterTex || undefined}
        bumpMap={waterTex || undefined}
        bumpScale={waterTex ? 0.09 : 0}
        color={waterTex ? (isLight ? '#e0f2fe' : '#64748b') : isLight ? '#0284c7' : '#cbd5e1'}
        emissive={isLight ? '#0369a1' : '#1e293b'}
        emissiveIntensity={waterTex ? (isLight ? 0.15 : 0.2) : isLight ? 0.35 : 0.22}
        roughness={isLight ? 0.18 : 0.24}
        metalness={isLight ? 0.45 : 0.25}
        flatShading={false}
      />
    </mesh>
  );
}

// Floating embers / water sparkles rising from the river
function FloatingEmbers({ count = 80, isLight }: { count?: number; isLight: boolean }) {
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
        color={isLight ? '#d97706' : '#D4AF37'}
        transparent
        opacity={0.85}
        blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
      />
    </points>
  );
}

// Rowing scull silhouette gliding across the river
function RowingBoatSilhouette({ isLight }: { isLight: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    // Glide from left to right in a loop
    const x = ((t * 2.2) % 45) - 22;
    groupRef.current.position.x = x;
    // Gentle bobbing on waves
    groupRef.current.position.y = -3.35 + Math.sin(t * 2.5) * 0.08;
    groupRef.current.rotation.z = Math.sin(t * 2.5) * 0.02;
  });

  return (
    <group ref={groupRef} position={[-15, -3.35, -6]}>
      {/* Sleek Racing Scull Hull */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.15, 0.22, 5.5, 16]} />
        <meshStandardMaterial
          color={isLight ? '#0f172a' : '#0a0a0a'}
          roughness={0.7}
        />
      </mesh>

      {/* Rowers */}
      <mesh position={[0.6, 0.45, 0]}>
        <sphereGeometry args={[0.22, 12, 12]} />
        <meshStandardMaterial color={isLight ? '#0f172a' : '#050608'} />
      </mesh>
      <mesh position={[-0.8, 0.45, 0]}>
        <sphereGeometry args={[0.22, 12, 12]} />
        <meshStandardMaterial color={isLight ? '#0f172a' : '#050608'} />
      </mesh>

      {/* Oars */}
      <mesh position={[0.6, 0.2, 1.2]} rotation={[0.4, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 2.8, 8]} />
        <meshStandardMaterial
          color={isLight ? '#b45309' : '#D4AF37'}
          metalness={0.6}
        />
      </mesh>
      <mesh position={[0.6, 0.2, -1.2]} rotation={[-0.4, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 2.8, 8]} />
        <meshStandardMaterial
          color={isLight ? '#b45309' : '#D4AF37'}
          metalness={0.6}
        />
      </mesh>

      {/* Stern Mashaal Flame Torch */}
      <group position={[2.6, 0.35, 0]}>
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.5, 8]} />
          <meshStandardMaterial color="#78350f" metalness={0.2} roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <coneGeometry args={[0.09, 0.22, 8]} />
          <meshBasicMaterial color="#FF4500" />
        </mesh>
        <pointLight position={[0, 0.35, 0]} intensity={1.6} distance={6} color="#FF6B35" />
      </group>
    </group>
  );
}

// Floating Diya lamps drifting down the Mula river (traditional COEP Regatta dusk tradition)
function FloatingRiverDiyas({ isLight }: { isLight: boolean }) {
  const diyas = useMemo(() => {
    return Array.from({ length: 8 }).map((_, i) => ({
      baseX: -14 + i * 3.8 + (Math.random() - 0.5) * 1.5,
      baseZ: -2.5 - Math.random() * 4.5,
      speed: 0.35 + (i % 3) * 0.12,
      phase: i * 0.8,
    }));
  }, []);

  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, i) => {
      const d = diyas[i];
      if (d) {
        child.position.x = ((d.baseX + t * d.speed + 22) % 44) - 22;
        child.position.y = -3.45 + Math.sin(t * 2 + d.phase) * 0.05;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {diyas.map((d, i) => (
        <group key={i} position={[d.baseX, -3.45, d.baseZ]}>
          {/* Clay Diya Base */}
          <mesh>
            <cylinderGeometry args={[0.1, 0.05, 0.05, 8]} />
            <meshStandardMaterial color="#92400e" roughness={0.9} />
          </mesh>
          {/* Flame */}
          <mesh position={[0, 0.05, 0]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshBasicMaterial color={isLight ? '#f59e0b' : '#fbbf24'} />
          </mesh>
          <pointLight
            position={[0, 0.08, 0]}
            intensity={isLight ? 0.5 : 0.8}
            distance={3.5}
            color="#f59e0b"
          />
        </group>
      ))}
    </group>
  );
}

// Interactive torch reflection tracking the user's cursor across the river waves
function InteractiveTorchReflection({ isLight }: { isLight: boolean }) {
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame(({ pointer }) => {
    if (!lightRef.current) return;
    // Smooth lerp tracking cursor across the 3D water surface
    lightRef.current.position.x += (pointer.x * 14 - lightRef.current.position.x) * 0.08;
    lightRef.current.position.y += (pointer.y * 4 - 2.5 - lightRef.current.position.y) * 0.08;
  });

  return (
    <pointLight
      ref={lightRef}
      position={[0, -2.5, 3]}
      intensity={isLight ? 2.8 : 3.4}
      distance={18}
      color={isLight ? '#38bdf8' : '#F0D98A'}
    />
  );
}

export default function MulaRiverCanvas() {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const containerRef = useRef<HTMLDivElement>(null);
  const [hasWebGL, setHasWebGL] = useState(true);
  const [isLowPerformance, setIsLowPerformance] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.02 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const checkDimensions = () => {
        setIsPortrait(window.innerWidth < 640 || window.innerHeight > window.innerWidth);
      };
      checkDimensions();
      window.addEventListener('resize', checkDimensions);

      // Only mark low performance if hardware is strictly constrained (e.g. <= 2 low cores)
      const isExtremelySlow = navigator.hardwareConcurrency ? navigator.hardwareConcurrency <= 2 : false;
      if (isExtremelySlow) {
        setIsLowPerformance(true);
      }

      return () => window.removeEventListener('resize', checkDimensions);
    }
  }, []);

  // Graceful fallback only for devices that fail WebGL or have extreme hardware constraints
  if (!hasWebGL || isLowPerformance) {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {isLight ? (
          <>
            <div className="absolute inset-0 bg-gradient-to-b from-[#faf8f5] via-[#e0f2fe] to-[#0284c7] opacity-90" />
            <div className="absolute bottom-0 left-0 right-0 h-[55%] bg-[radial-gradient(ellipse_80%_50%_at_50%_100%,rgba(2,132,199,0.5),transparent_75%)] animate-pulse" />
          </>
        ) : (
          <>
            <div className="absolute inset-0 bg-gradient-to-b from-[#060709] via-[#1a1c23] to-[#ffffff] opacity-95" />
            <div className="absolute bottom-0 left-0 right-0 h-[55%] bg-[radial-gradient(ellipse_80%_50%_at_50%_100%,rgba(255,255,255,0.8),transparent_75%)] animate-pulse" />
          </>
        )}
        <div className="absolute inset-0 bg-[radial-gradient(#D4AF37_1px,transparent_1px)] [background-size:36px_36px] sm:[background-size:48px_48px] opacity-20" />
      </div>
    );
  }

  return (
    <div ref={containerRef} className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Underlying water base gradient ensuring full coverage across all mobile/desktop aspect ratios */}
      <div
        className={`absolute bottom-0 left-0 right-0 h-[24%] transition-colors duration-500 pointer-events-none ${
          isLight
            ? 'bg-gradient-to-t from-[#0284c7] via-[#0284c7]/65 to-transparent'
            : 'bg-gradient-to-t from-[#cbd5e1]/80 via-[#cbd5e1]/40 to-transparent'
        }`}
      />

      <Canvas
        frameloop={inView ? 'always' : 'demand'}
        dpr={[1, 1.5]}
        camera={{
          position: isPortrait ? [0, 2.0, 11] : [0, 1.5, 9],
          fov: isPortrait ? 58 : 50,
        }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
        }}
        onError={() => setHasWebGL(false)}
      >
        {/* Atmospheric lighting tailored to theme */}
        <ambientLight intensity={isLight ? 0.9 : 0.8} />
        <directionalLight
          position={[0, 8, 4]}
          intensity={isLight ? 1.3 : 1.1}
          color={isLight ? '#e0f2fe' : '#ffffff'}
        />
        <pointLight
          position={[0, -1, 0]}
          intensity={isLight ? 2.2 : 1.6}
          distance={15}
          color={isLight ? '#38bdf8' : '#ffffff'}
        />
        <fog
          attach="fog"
          args={[isLight ? '#FAF6EE' : '#0B0E14', 12, 35]}
        />

        {/* 3D Elements */}
        <InteractiveTorchReflection isLight={isLight} />
        <WaterSurface isLight={isLight} />
        <FloatingEmbers count={isPortrait ? 40 : 70} isLight={isLight} />
        <RowingBoatSilhouette isLight={isLight} />
        <FloatingRiverDiyas isLight={isLight} />
      </Canvas>
    </div>
  );
}

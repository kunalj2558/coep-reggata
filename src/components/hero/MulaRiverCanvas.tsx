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

// Soft circular glow texture for floating embers (eliminates square WebGL point pixels)
function useCircleGlowTexture() {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, 'rgba(255, 240, 190, 1)');
      grad.addColorStop(0.35, 'rgba(245, 158, 11, 0.85)');
      grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
    }
    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }, []);
}

// Floating embers / water sparkles rising from the river
function FloatingEmbers({ count = 60, isLight }: { count?: number; isLight: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);
  const glowTex = useCircleGlowTexture();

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
      let y = posAttr.getY(i) + spd * delta * 1.3;
      if (y > 12) {
        y = -3.5;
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
        size={0.22}
        map={glowTex}
        color={isLight ? '#d97706' : '#F3E2A3'}
        transparent
        depthWrite={false}
        opacity={isLight ? 0.65 : 0.85}
        blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
      />
    </points>
  );
}

// Articulated Human Rower + Synchronized Oar Stroke
function ArticulatedRower({
  xPos,
  side,
  phaseOffset = 0,
  isLight,
}: {
  xPos: number;
  side: 1 | -1;
  phaseOffset?: number;
  isLight: boolean;
}) {
  const torsoRef = useRef<THREE.Group>(null);
  const oarRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 2.4 + phaseOffset;
    // Realistic rowing stroke cycle: torso leans back on drive, forward on recovery
    const stroke = Math.sin(t);
    const dip = Math.cos(t);

    if (torsoRef.current) {
      torsoRef.current.rotation.z = stroke * 0.24 - 0.08;
      torsoRef.current.position.x = -stroke * 0.08;
    }
    if (oarRef.current) {
      // Sweep oar fore-and-aft and dip blade into water on drive
      oarRef.current.rotation.y = stroke * 0.42 * side;
      oarRef.current.rotation.x = (0.28 + dip * 0.14) * side;
    }
  });

  const jerseyColor = isLight ? '#13293D' : '#1E293B';
  const skinColor = '#8D5524';

  return (
    <group position={[xPos, 0.12, 0]}>
      {/* Sliding seat */}
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[0.24, 0.04, 0.24]} />
        <meshStandardMaterial color="#1f2937" roughness={0.6} />
      </mesh>

      {/* Outrigger V-bracket */}
      <mesh position={[0.1, 0.1, side * 0.32]} rotation={[0, side * 0.35, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.56, 6]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[-0.1, 0.1, side * 0.32]} rotation={[0, -side * 0.35, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.56, 6]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Articulated Torso, Head & Arms */}
      <group ref={torsoRef} position={[0, 0.08, 0]}>
        {/* Torso */}
        <mesh position={[0, 0.22, 0]}>
          <capsuleGeometry args={[0.11, 0.24, 6, 12]} />
          <meshStandardMaterial color={jerseyColor} roughness={0.75} />
        </mesh>
        {/* Neck & Head */}
        <mesh position={[0, 0.48, 0]}>
          <sphereGeometry args={[0.095, 14, 14]} />
          <meshStandardMaterial color={skinColor} roughness={0.6} />
        </mesh>
        {/* Hair / Cap */}
        <mesh position={[-0.01, 0.52, 0]}>
          <sphereGeometry args={[0.098, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color="#111827" roughness={0.8} />
        </mesh>
        {/* Reaching Arms */}
        <mesh position={[0.14, 0.28, side * 0.1]} rotation={[0, 0, -0.9]}>
          <capsuleGeometry args={[0.035, 0.26, 4, 8]} />
          <meshStandardMaterial color={skinColor} roughness={0.65} />
        </mesh>
        <mesh position={[0.14, 0.28, -side * 0.06]} rotation={[0, 0, -0.9]}>
          <capsuleGeometry args={[0.035, 0.26, 4, 8]} />
          <meshStandardMaterial color={skinColor} roughness={0.65} />
        </mesh>
      </group>

      {/* Animated Oar pivoted at Oarlock */}
      <group ref={oarRef} position={[0, 0.14, side * 0.56]}>
        {/* Oar Shaft */}
        <mesh position={[0, 0, side * 0.85]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.024, 2.35, 8]} />
          <meshStandardMaterial color="#6B3A1E" roughness={0.45} metalness={0.15} />
        </mesh>
        {/* Painted Rowing Blade */}
        <mesh position={[0, 0, side * 2.02]} rotation={[0.15, 0, 0]}>
          <boxGeometry args={[0.018, 0.14, 0.44]} />
          <meshStandardMaterial color="#8B2630" roughness={0.35} />
        </mesh>
        {/* Cream Tip Stripe on Blade */}
        <mesh position={[0, 0, side * 2.2]} rotation={[0.15, 0, 0]}>
          <boxGeometry args={[0.02, 0.142, 0.09]} />
          <meshStandardMaterial color="#FAF6EE" roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

// Sculpted Realistic Racing Scull gliding across the Mula River
function RowingBoatSilhouette({ isLight }: { isLight: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  // Sculpted tapered hull using LatheGeometry
  const hullGeometry = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const halfLen = 3.6;
    const segments = 24;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments; // 0 (stern) -> 1 (bow)
      const y = (t - 0.5) * 2 * halfLen;
      // Smooth hydrodynamic teardrop / shell profile
      const radius = Math.sin(Math.pow(t, 0.92) * Math.PI) * 0.26;
      pts.push(new THREE.Vector2(Math.max(0.005, radius), y));
    }
    return new THREE.LatheGeometry(pts, 20);
  }, []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    // Glide smoothly from left to right
    const x = ((t * 1.9) % 42) - 21;
    groupRef.current.position.x = x;
    // Gentle buoyancy bobbing & pitch
    groupRef.current.position.y = -3.32 + Math.sin(t * 2.4) * 0.06;
    groupRef.current.rotation.z = Math.sin(t * 2.4) * 0.018;
  });

  return (
    <group ref={groupRef} position={[-15, -3.32, -6]} rotation={[0.14, 0, 0]}>
      {/* Sculpted Tapered Mahogany / Carbon Shell Hull */}
      <mesh geometry={hullGeometry} rotation={[0, 0, -Math.PI / 2]} scale={[0.72, 1, 1.05]}>
        <meshStandardMaterial
          color={isLight ? '#4A2511' : '#1E1B18'}
          roughness={0.28}
          metalness={0.25}
        />
      </mesh>

      {/* Recessed Cockpit Deck Trim */}
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[3.2, 0.04, 0.34]} />
        <meshStandardMaterial color="#78350F" roughness={0.35} metalness={0.15} />
      </mesh>

      {/* Brass Waterline Pinstripe */}
      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[5.4, 0.022, 0.44]} />
        <meshStandardMaterial color="#C9A050" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Bow Ball (Safety Tip) */}
      <mesh position={[3.62, 0.02, 0]}>
        <sphereGeometry args={[0.055, 10, 10]} />
        <meshStandardMaterial color="#FAF6EE" roughness={0.3} />
      </mesh>

      {/* Stern Fin / Skeg */}
      <mesh position={[-2.9, -0.18, 0]}>
        <boxGeometry args={[0.35, 0.2, 0.02]} />
        <meshStandardMaterial color="#C9A050" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Subtle Water Wake Trail behind Stern */}
      <mesh position={[-4.5, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.38, 2.2, 4]} />
        <meshBasicMaterial
          color="#FAF6EE"
          transparent
          opacity={isLight ? 0.25 : 0.15}
        />
      </mesh>

      {/* Two Articulated Human Rowers with Synchronized Oars */}
      <ArticulatedRower xPos={0.75} side={1} phaseOffset={0} isLight={isLight} />
      <ArticulatedRower xPos={-0.65} side={-1} phaseOffset={0.15} isLight={isLight} />

      {/* Stern Brass Mashaal Torch (Layered Glow instead of flat cone) */}
      <group position={[-3.0, 0.26, 0]}>
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.028, 0.42, 8]} />
          <meshStandardMaterial color="#9A6E1C" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.23, 0]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshBasicMaterial color="#FF6B35" />
        </mesh>
        <mesh position={[0, 0.27, 0]}>
          <sphereGeometry args={[0.032, 8, 8]} />
          <meshBasicMaterial color="#FEF08A" />
        </mesh>
        <pointLight position={[0, 0.3, 0]} intensity={1.8} distance={7} color="#FF7849" />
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

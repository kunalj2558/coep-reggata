import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useTheme } from '@/context/ThemeContext';

// Physically-inspired Gerstner + per-pixel capillary ripple water shader
const WATER_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying float vWaveHeight;
  varying vec2 vUv;

  vec3 gerstnerWave(
    vec2 pos,
    vec2 dir,
    float steepness,
    float wavelength,
    float speedMul,
    float time,
    inout vec3 tangent,
    inout vec3 binormal
  ) {
    float k = 6.28318530718 / wavelength;
    float c = sqrt(9.81 / k) * speedMul;
    vec2 d = normalize(dir);
    float f = k * (dot(d, pos) - c * time);
    float a = steepness / k;

    float cosF = cos(f);
    float sinF = sin(f);

    tangent += vec3(
      -d.x * d.x * (steepness * sinF),
      -d.x * d.y * (steepness * sinF),
      d.x * (steepness * cosF)
    );
    binormal += vec3(
      -d.x * d.y * (steepness * sinF),
      -d.y * d.y * (steepness * sinF),
      d.y * (steepness * cosF)
    );

    return vec3(
      d.x * (a * cosF),
      d.y * (a * cosF),
      a * sinF
    );
  }

  void main() {
    vUv = uv;
    vec3 p = position;
    vec2 xy = p.xy;

    vec3 tangent = vec3(1.0, 0.0, 0.0);
    vec3 binormal = vec3(0.0, 1.0, 0.0);
    vec3 disp = vec3(0.0);

    // 5 gentle multi-directional Gerstner wave trains for calm, realistic river swells
    disp += gerstnerWave(xy, vec2(0.92, 0.38),  0.080, 9.5, 0.55, uTime, tangent, binormal);
    disp += gerstnerWave(xy, vec2(0.75, -0.66), 0.065, 5.8, 0.62, uTime, tangent, binormal);
    disp += gerstnerWave(xy, vec2(0.35, 0.93),  0.055, 3.6, 0.70, uTime, tangent, binormal);
    disp += gerstnerWave(xy, vec2(-0.58, 0.81), 0.045, 2.2, 0.78, uTime, tangent, binormal);
    disp += gerstnerWave(xy, vec2(0.98, -0.18), 0.035, 1.3, 0.85, uTime, tangent, binormal);

    p += disp;
    vWaveHeight = disp.z;

    vec3 localNormal = normalize(cross(tangent, binormal));
    vec4 worldPosition = modelMatrix * vec4(p, 1.0);
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * localNormal);

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const WATER_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uIsLight;
  uniform vec3 uDeepColor;
  uniform vec3 uMidColor;
  uniform vec3 uSubsurfaceColor;
  uniform vec3 uReflectColor;
  uniform vec3 uSkyColor;
  uniform vec3 uSunColor;
  uniform vec3 uFoamColor;
  uniform vec3 uSunDir;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying float vWaveHeight;
  varying vec2 vUv;

  // Fast 2D hash & smooth value noise for organic per-pixel capillary ripples
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  // Multi-octave directional capillary wave height evaluated per pixel
  float capillaryHeight(vec2 p, float t) {
    float h = 0.0;
    // Rotated octaves moving at different wind speeds to eliminate repetition
    mat2 rot1 = mat2(0.80, 0.60, -0.60, 0.80);
    mat2 rot2 = mat2(0.45, -0.89, 0.89, 0.45);

    vec2 p1 = p * 0.85 + vec2(t * 0.22, t * 0.10);
    h += vnoise(p1) * 0.50;

    vec2 p2 = (rot1 * p) * 1.95 + vec2(-t * 0.30, t * 0.18);
    h += vnoise(p2) * 0.28;

    vec2 p3 = (rot2 * p) * 4.30 + vec2(t * 0.42, -t * 0.24);
    h += vnoise(p3) * 0.14;

    vec2 p4 = (rot1 * p) * 9.20 + vec2(-t * 0.58, t * 0.36);
    h += vnoise(p4) * 0.08;

    return h;
  }

  void main() {
    vec2 xz = vWorldPos.xz;
    float eps = 0.045;

    // Finite-difference per-pixel micro-normal from capillary wave field
    float hC = capillaryHeight(xz, uTime);
    float hX = capillaryHeight(xz + vec2(eps, 0.0), uTime);
    float hZ = capillaryHeight(xz + vec2(0.0, eps), uTime);
    vec2 grad = vec2(hX - hC, hZ - hC) / eps;

    // Distance-attenuated ripple strength to avoid horizon aliasing
    float dist = length(cameraPosition - vWorldPos);
    float rippleStrength = mix(0.20, 0.06, clamp(dist / 28.0, 0.0, 1.0));

    vec3 N = normalize(vWorldNormal + vec3(-grad.x * rippleStrength, 0.0, -grad.y * rippleStrength));
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uSunDir);

    // Schlick Fresnel reflectance
    float NdotV = max(dot(N, V), 0.0);
    float fresnel = 0.03 + 0.97 * pow(1.0 - NdotV, 4.5);

    // Rich blue wave trough-to-crest base color + subsurface light scattering
    float crestFactor = smoothstep(-0.18, 0.22, vWaveHeight + (hC - 0.5) * 0.16);
    vec3 waterBody = mix(uDeepColor, uMidColor, crestFactor);

    float sss = pow(clamp(dot(V, -L) * 0.5 + 0.5, 0.0, 1.0), 2.2) * smoothstep(-0.04, 0.24, vWaveHeight);
    waterBody = mix(waterBody, uSubsurfaceColor, clamp(sss * 0.58, 0.0, 0.65));

    // Sky-blue Fresnel reflection (keeps rich blue visibility instead of washing out to cream)
    vec3 col = mix(waterBody, uReflectColor, fresnel * (uIsLight > 0.5 ? 0.38 : 0.46));

    // Dual-lobe specular highlights (sharp sun/moon glints + broad surface sheen)
    vec3 H = normalize(L + V);
    float NdotH = max(dot(N, H), 0.0);
    float specSharp = pow(NdotH, 190.0) * (uIsLight > 0.5 ? 1.15 : 1.05);
    float specBroad = pow(NdotH, 24.0) * (uIsLight > 0.5 ? 0.18 : 0.16);
    col += uSunColor * (specSharp + specBroad);

    // Subtle organic crest foam on gentle peaks
    float foamNoise = vnoise(xz * 3.8 + vec2(uTime * 0.3, -uTime * 0.2));
    float foamMask = smoothstep(0.14, 0.32, vWaveHeight + (hC - 0.5) * 0.18) * smoothstep(0.55, 0.86, foamNoise);
    col = mix(col, uFoamColor, foamMask * (uIsLight > 0.5 ? 0.32 : 0.24));

    // Atmospheric distance fog only at the far horizon + smooth horizon edge fade
    float fogFactor = smoothstep(20.0, 42.0, dist);
    col = mix(col, uSkyColor, fogFactor * 0.85);

    float edgeAlpha = smoothstep(0.99, 0.80, vUv.y);
    gl_FragColor = vec4(col, edgeAlpha);
  }
`;

// Procedural animated river surface using Gerstner + per-pixel capillary wave shaders
// Light theme: Rich Mula River cerulean & sunlit subsurface teal
// Dark theme: Moonlit midnight indigo & silver-blue specular glints
function WaterSurface({ isLight }: { isLight: boolean }) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => new THREE.PlaneGeometry(72, 52, 180, 130), []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIsLight: { value: isLight ? 1.0 : 0.0 },
      uDeepColor: { value: new THREE.Color(isLight ? '#162c36' : '#081018') },
      uMidColor: { value: new THREE.Color(isLight ? '#244752' : '#112230') },
      uSubsurfaceColor: { value: new THREE.Color(isLight ? '#3f7078' : '#1f3b4d') },
      uReflectColor: { value: new THREE.Color(isLight ? '#cbd5e1' : '#475569') },
      uSkyColor: { value: new THREE.Color(isLight ? '#FAF6EE' : '#0B0E14') },
      uSunColor: { value: new THREE.Color(isLight ? '#fff8eb' : '#e2e8f0') },
      uFoamColor: { value: new THREE.Color(isLight ? '#f1f5f9' : '#94a3b8') },
      uSunDir: { value: new THREE.Vector3(0.22, 0.48, -0.85).normalize() },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    const mat = materialRef.current;
    if (!mat) return;
    mat.uniforms.uIsLight.value = isLight ? 1.0 : 0.0;
    mat.uniforms.uDeepColor.value.set(isLight ? '#162c36' : '#081018');
    mat.uniforms.uMidColor.value.set(isLight ? '#244752' : '#112230');
    mat.uniforms.uSubsurfaceColor.value.set(isLight ? '#3f7078' : '#1f3b4d');
    mat.uniforms.uReflectColor.value.set(isLight ? '#cbd5e1' : '#475569');
    mat.uniforms.uSkyColor.value.set(isLight ? '#FAF6EE' : '#0B0E14');
    mat.uniforms.uSunColor.value.set(isLight ? '#fff8eb' : '#e2e8f0');
    mat.uniforms.uFoamColor.value.set(isLight ? '#f1f5f9' : '#94a3b8');
  }, [isLight]);

  useFrame(({ clock }) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = clock.getElapsedTime() * 0.42;
    }
  });

  return (
    <mesh
      geometry={geometry}
      rotation={[-Math.PI / 2.35, 0, 0]}
      position={[0, -4.3, -4]}
    >
      <shaderMaterial
        ref={materialRef}
        vertexShader={WATER_VERTEX_SHADER}
        fragmentShader={WATER_FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite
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

// High-contrast COEP hull nameplate texture
function useCoepHullTagTexture() {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Rich heritage oxblood & brass hull plaque
      ctx.fillStyle = '#6E1D26';
      ctx.fillRect(0, 0, 1024, 256);
      ctx.strokeStyle = '#D4AF37';
      ctx.lineWidth = 10;
      ctx.strokeRect(10, 10, 1004, 236);

      // Bold COEP lettering + Boat Club subtitle
      ctx.fillStyle = '#FAF6EE';
      ctx.font = 'bold 126px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('COEP', 512, 108);

      ctx.fillStyle = '#F3E2A3';
      ctx.font = 'bold 38px Georgia, serif';
      ctx.fillText('BOAT CLUB • 99TH REGATTA', 512, 198);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

// Soft feathered water wake texture (replaces solid white polygon cone)
function useWakeTrailTexture() {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 256, 128);
      // Soft V-shaped rippling wake fading smoothly to transparent
      const grad = ctx.createLinearGradient(256, 64, 0, 64);
      grad.addColorStop(0, 'rgba(241, 245, 249, 0.45)');
      grad.addColorStop(0.45, 'rgba(226, 232, 240, 0.18)');
      grad.addColorStop(1, 'rgba(226, 232, 240, 0)');
      ctx.fillStyle = grad;

      ctx.beginPath();
      ctx.moveTo(256, 60);
      ctx.lineTo(0, 14);
      ctx.lineTo(0, 32);
      ctx.lineTo(256, 64);
      ctx.lineTo(0, 96);
      ctx.lineTo(0, 114);
      ctx.lineTo(256, 68);
      ctx.closePath();
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

// Articulated Human Sculler with TWO oars (port & starboard) gripping both handles
function ArticulatedRower({
  xPos,
  phaseOffset = 0,
  isLight,
}: {
  xPos: number;
  phaseOffset?: number;
  isLight: boolean;
}) {
  const torsoRef = useRef<THREE.Group>(null);
  const leftOarRef = useRef<THREE.Group>(null);
  const rightOarRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 1.45 + phaseOffset;
    // Realistic sculling stroke: lean toward stern (-x) at catch, drive back toward bow (+x)
    const stroke = Math.sin(t);
    const dip = Math.cos(t);

    if (torsoRef.current) {
      torsoRef.current.rotation.z = -stroke * 0.24 - 0.06;
      torsoRef.current.position.x = stroke * 0.07;
    }
    // Port (+1) & Starboard (-1) synchronized sculling oars
    if (leftOarRef.current) {
      leftOarRef.current.rotation.y = stroke * 0.44;
      leftOarRef.current.rotation.x = 0.24 + dip * 0.12;
    }
    if (rightOarRef.current) {
      rightOarRef.current.rotation.y = -stroke * 0.44;
      rightOarRef.current.rotation.x = -(0.24 + dip * 0.12);
    }
  });

  const jerseyColor = isLight ? '#13293D' : '#1E293B';
  const accentColor = '#8B2630';
  const skinColor = '#8D5524';

  return (
    <group position={[xPos, 0.14, 0]}>
      {/* Sliding Seat & Tracks */}
      <mesh position={[0, 0.01, 0]}>
        <boxGeometry args={[0.22, 0.035, 0.22]} />
        <meshStandardMaterial color="#1f2937" roughness={0.6} />
      </mesh>

      {/* Bent Knees / Legs braced toward Stern (-x) */}
      <mesh position={[-0.18, 0.09, 0.06]} rotation={[0, 0, 0.65]}>
        <capsuleGeometry args={[0.042, 0.22, 4, 8]} />
        <meshStandardMaterial color="#111827" roughness={0.7} />
      </mesh>
      <mesh position={[-0.18, 0.09, -0.06]} rotation={[0, 0, 0.65]}>
        <capsuleGeometry args={[0.042, 0.22, 4, 8]} />
        <meshStandardMaterial color="#111827" roughness={0.7} />
      </mesh>

      {/* Dual Outrigger V-Brackets (Port +Z and Starboard -Z) */}
      {[1, -1].map((side) => (
        <group key={side}>
          <mesh position={[0.1, 0.09, side * 0.34]} rotation={[0, side * 0.32, 0]}>
            <cylinderGeometry args={[0.013, 0.013, 0.56, 6]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[-0.1, 0.09, side * 0.34]} rotation={[0, -side * 0.32, 0]}>
            <cylinderGeometry args={[0.013, 0.013, 0.56, 6]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
          </mesh>
          {/* Oarlock Swivel */}
          <mesh position={[0, 0.13, side * 0.58]}>
            <boxGeometry args={[0.04, 0.05, 0.04]} />
            <meshStandardMaterial color="#C9A050" metalness={0.8} roughness={0.25} />
          </mesh>
        </group>
      ))}

      {/* Articulated Torso, Head & Both Arms Gripping Each Oar Handle */}
      <group ref={torsoRef} position={[0, 0.07, 0]}>
        {/* Singlet Torso */}
        <mesh position={[0, 0.21, 0]}>
          <capsuleGeometry args={[0.105, 0.22, 6, 12]} />
          <meshStandardMaterial color={jerseyColor} roughness={0.75} />
        </mesh>
        {/* COEP Oxblood Chest Stripe */}
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.108, 0.108, 0.07, 12]} />
          <meshStandardMaterial color={accentColor} roughness={0.65} />
        </mesh>
        {/* Head */}
        <mesh position={[0, 0.46, 0]}>
          <sphereGeometry args={[0.088, 14, 14]} />
          <meshStandardMaterial color={skinColor} roughness={0.6} />
        </mesh>
        {/* Hair / Regatta Cap */}
        <mesh position={[0.01, 0.5, 0]}>
          <sphereGeometry args={[0.091, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color="#111827" roughness={0.8} />
        </mesh>
        {/* Left & Right Arms reaching toward Stern (-x) to grip the two sculling handles */}
        {[1, -1].map((side) => (
          <group key={side}>
            <mesh position={[-0.14, 0.25, side * 0.14]} rotation={[side * 0.18, 0, 1.05]}>
              <capsuleGeometry args={[0.032, 0.26, 4, 8]} />
              <meshStandardMaterial color={skinColor} roughness={0.65} />
            </mesh>
            {/* Hand */}
            <mesh position={[-0.25, 0.19, side * 0.16]}>
              <sphereGeometry args={[0.032, 8, 8]} />
              <meshStandardMaterial color={skinColor} roughness={0.6} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Port (+Z) & Starboard (-Z) Sculling Oars with Inner Handles & Spoon Blades */}
      {[
        { side: 1 as const, ref: leftOarRef },
        { side: -1 as const, ref: rightOarRef },
      ].map(({ side, ref }) => (
        <group key={side} ref={ref} position={[0, 0.13, side * 0.58]}>
          {/* Inner Inboard Shaft + Rubber Handle Grip */}
          <mesh position={[0, 0, -side * 0.22]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.02, 0.44, 8]} />
            <meshStandardMaterial color="#1f2937" roughness={0.7} />
          </mesh>
          {/* Outboard Mahogany Oar Shaft */}
          <mesh position={[0, 0, side * 0.85]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.019, 0.022, 1.75, 8]} />
            <meshStandardMaterial color="#6B3A1E" roughness={0.45} metalness={0.15} />
          </mesh>
          {/* COEP Oxblood Rowing Blade */}
          <mesh position={[0, 0, side * 1.78]} rotation={[0.15, 0, 0]}>
            <boxGeometry args={[0.018, 0.13, 0.42]} />
            <meshStandardMaterial color="#8B2630" roughness={0.35} />
          </mesh>
          {/* Cream Tip Stripe on Blade */}
          <mesh position={[0, 0, side * 1.95]} rotation={[0.15, 0, 0]}>
            <boxGeometry args={[0.02, 0.132, 0.085]} />
            <meshStandardMaterial color="#FAF6EE" roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// Sculpted COEP Double Scull (2x) gliding & riding the Mula River waves
function RowingBoatSilhouette({ isLight }: { isLight: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const coepTagTex = useCoepHullTagTexture();
  const wakeTex = useWakeTrailTexture();

  // Sculpted tapered racing shell hull using LatheGeometry
  const hullGeometry = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const halfLen = 4.25;
    const segments = 32;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments; // 0 (stern) -> 1 (bow)
      const y = (t - 0.5) * 2 * halfLen;
      const radius = Math.sin(Math.pow(t, 0.9) * Math.PI) * 0.27;
      pts.push(new THREE.Vector2(Math.max(0.005, radius), y));
    }
    return new THREE.LatheGeometry(pts, 24);
  }, []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    // Calm, steady rowing pace aligned with wave direction (+x)
    const x = ((t * 0.9) % 34) - 17;
    groupRef.current.position.x = x;

    // Sample primary Gerstner wave height & slope at boat position so hull sits in the water
    const wavePhase = (6.28318 / 9.5) * x - 1.35 * (t * 0.42);
    const waveY = Math.sin(wavePhase) * 0.09 + Math.sin(wavePhase * 1.7 + 1.1) * 0.04;
    const wavePitch = Math.cos(wavePhase) * 0.028;

    groupRef.current.position.y = -4.02 + waveY;
    groupRef.current.rotation.z = wavePitch;
    groupRef.current.rotation.x = 0.16 + Math.sin(t * 0.8) * 0.012;
  });

  return (
    <group ref={groupRef} position={[-13, -4.02, -4.6]} rotation={[0.16, 0, 0]} scale={[1.18, 1.18, 1.18]}>
      {/* Sculpted Tapered Mahogany / Carbon Racing Shell Hull */}
      <mesh geometry={hullGeometry} rotation={[0, 0, -Math.PI / 2]} scale={[0.72, 1, 1.12]}>
        <meshStandardMaterial
          color={isLight ? '#4A2210' : '#1E1B18'}
          roughness={0.26}
          metalness={0.22}
        />
      </mesh>

      {/* Open Cockpit Well & Teak Gunwale Rails */}
      <mesh position={[0, 0.155, 0]}>
        <boxGeometry args={[3.6, 0.035, 0.3]} />
        <meshStandardMaterial color="#111827" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.175, 0.16]}>
        <boxGeometry args={[3.65, 0.032, 0.032]} />
        <meshStandardMaterial color="#92400E" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.175, -0.16]}>
        <boxGeometry args={[3.65, 0.032, 0.032]} />
        <meshStandardMaterial color="#92400E" roughness={0.35} />
      </mesh>

      {/* Cream & Brass Waterline Pinstripe */}
      <mesh position={[0, 0.075, 0]}>
        <boxGeometry args={[6.8, 0.026, 0.48]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.8} roughness={0.25} />
      </mesh>

      {/* Large Prominent COEP • BOAT CLUB Hull Tags (Port & Starboard) */}
      <mesh position={[1.55, 0.08, 0.27]}>
        <planeGeometry args={[2.15, 0.42]} />
        <meshStandardMaterial map={coepTagTex} roughness={0.32} />
      </mesh>
      <mesh position={[1.55, 0.08, -0.27]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[2.15, 0.42]} />
        <meshStandardMaterial map={coepTagTex} roughness={0.32} />
      </mesh>

      {/* Bow Ball (White Safety Tip) */}
      <mesh position={[4.28, 0.02, 0]}>
        <sphereGeometry args={[0.06, 10, 10]} />
        <meshStandardMaterial color="#FAF6EE" roughness={0.3} />
      </mesh>

      {/* Stern Fin / Skeg */}
      <mesh position={[-3.45, -0.18, 0]}>
        <boxGeometry args={[0.4, 0.22, 0.02]} />
        <meshStandardMaterial color="#C9A050" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Feathered Semi-Transparent Water Wake Trail behind Stern */}
      <mesh position={[-5.45, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.1, 1.1]} />
        <meshBasicMaterial
          map={wakeTex}
          transparent
          depthWrite={false}
          opacity={isLight ? 0.65 : 0.42}
        />
      </mesh>

      {/* Two Articulated Human Scullers - each gripping TWO oars */}
      <ArticulatedRower xPos={0.85} phaseOffset={0} isLight={isLight} />
      <ArticulatedRower xPos={-0.75} phaseOffset={0.08} isLight={isLight} />

      {/* Stern Brass Mashaal Torch (Layered Glow instead of flat cone) */}
      <group position={[-3.55, 0.24, 0]}>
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
      color={isLight ? '#fef3c7' : '#F0D98A'}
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
            ? 'bg-gradient-to-t from-[#162c36] via-[#244752]/65 to-transparent'
            : 'bg-gradient-to-t from-[#081018]/90 via-[#112230]/45 to-transparent'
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
          intensity={isLight ? 2.0 : 1.6}
          distance={15}
          color={isLight ? '#f8fafc' : '#ffffff'}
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

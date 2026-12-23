import { useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import formationsData from '@/data/flameFormations.json';

interface FireOnWaterCanvasProps {
  scrollProgress: number; // 0..1
  inView: boolean;
}

const COUNT = formationsData.count;
const PUNT_PTS = formationsData.formations[0]?.points ?? [];
const ARROW_PTS = formationsData.formations[1]?.points ?? [];
const NINETY_NINE_PTS = formationsData.formations[2]?.points ?? [];

function FlameInstancedField({ scrollProgress }: { scrollProgress: number }) {
  const flameRef = useRef<THREE.InstancedMesh>(null);
  const reflectRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const smoothProgress = useRef(scrollProgress);

  const phases = useMemo(
    () => Float32Array.from({ length: COUNT }, (_, i) => (i * 1.618) % (Math.PI * 2)),
    []
  );

  // Warm flame color gradient (#FF8A2A -> #FFD27D)
  useEffect(() => {
    const color = new THREE.Color();
    for (let i = 0; i < COUNT; i++) {
      const t = (i % 5) / 4;
      color.setHSL(0.06 + t * 0.045, 1.0, 0.56 + t * 0.14);
      flameRef.current?.setColorAt(i, color);
      color.multiplyScalar(0.55);
      reflectRef.current?.setColorAt(i, color);
    }
    if (flameRef.current?.instanceColor) flameRef.current.instanceColor.needsUpdate = true;
    if (reflectRef.current?.instanceColor) reflectRef.current.instanceColor.needsUpdate = true;
  }, []);

  useFrame(({ clock, camera }, delta) => {
    const flameMesh = flameRef.current;
    const reflectMesh = reflectRef.current;
    if (!flameMesh || !reflectMesh) return;

    const t = clock.getElapsedTime();
    // Smoothly damp scroll progress
    smoothProgress.current = THREE.MathUtils.lerp(
      smoothProgress.current,
      scrollProgress,
      Math.min(1, delta * 5.5)
    );
    const p = smoothProgress.current;

    // Slight atmospheric camera drift
    camera.position.x = Math.sin(t * 0.18) * 0.35;
    camera.position.y = 1.65 + Math.cos(t * 0.14) * 0.1;
    camera.lookAt(0, 0.75, 0);

    for (let i = 0; i < COUNT; i++) {
      const a = PUNT_PTS[i] ?? [0, 0.5, 0];
      const b = ARROW_PTS[i] ?? [0, 0.5, 0];
      const c = NINETY_NINE_PTS[i] ?? [0, 0.5, 0];

      let x = 0;
      let y = 0;
      let z = 0;
      if (p < 0.5) {
        const k = THREE.MathUtils.smoothstep(p * 2, 0, 1);
        x = THREE.MathUtils.lerp(a[0], b[0], k);
        y = THREE.MathUtils.lerp(a[1], b[1], k);
        z = THREE.MathUtils.lerp(a[2], b[2], k);
      } else {
        const k = THREE.MathUtils.smoothstep((p - 0.5) * 2, 0, 1);
        x = THREE.MathUtils.lerp(b[0], c[0], k);
        y = THREE.MathUtils.lerp(b[1], c[1], k);
        z = THREE.MathUtils.lerp(b[2], c[2], k);
      }

      const phase = phases[i] ?? 0;
      const flicker = 0.88 + 0.24 * Math.sin(t * 6.0 + phase);
      const bob = Math.sin(t * 1.5 + phase) * 0.025;

      // Upper flame instance
      dummy.position.set(x, y + bob, z);
      dummy.scale.set(0.055 * flicker, 0.085 * flicker, 0.055 * flicker);
      dummy.updateMatrix();
      flameMesh.setMatrixAt(i, dummy.matrix);

      // Mirrored water reflection below y = 0 with subtle horizontal wave ripple
      const rippleX = Math.sin(t * 2.2 + y * 3.0 + phase) * 0.045;
      dummy.position.set(x + rippleX, -y * 0.85 - 0.05, z);
      dummy.scale.set(0.065 * flicker, 0.14 * flicker, 0.05 * flicker);
      dummy.updateMatrix();
      reflectMesh.setMatrixAt(i, dummy.matrix);
    }

    flameMesh.instanceMatrix.needsUpdate = true;
    reflectMesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh ref={flameRef} args={[undefined, undefined, COUNT]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial
          toneMapped={false}
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>

      <instancedMesh ref={reflectRef} args={[undefined, undefined, COUNT]}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshBasicMaterial
          toneMapped={false}
          transparent
          opacity={0.32}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>
    </>
  );
}

function DarkReflectiveWater() {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    []
  );

  useFrame(({ clock }) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = clock.getElapsedTime();
    }
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <planeGeometry args={[28, 16, 1, 1]} />
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        transparent
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform float uTime;
          varying vec2 vUv;
          void main() {
            float wave = sin(vUv.x * 38.0 + uTime * 1.3) * 0.5 + sin(vUv.y * 55.0 - uTime * 1.8) * 0.5;
            vec3 night = vec3(0.027, 0.035, 0.059); // #07090F
            vec3 river = vec3(0.063, 0.145, 0.176); // #10252D
            vec3 col = mix(night, river, 0.35 + 0.15 * wave);
            float distFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.55, vUv.y);
            gl_FragColor = vec4(col, 0.85 * distFade);
          }
        `}
      />
    </mesh>
  );
}

export default function FireOnWaterCanvas({ scrollProgress, inView }: FireOnWaterCanvasProps) {
  return (
    <Canvas
      frameloop={inView ? 'always' : 'demand'}
      dpr={[1, 1.5]}
      camera={{ position: [0, 1.65, 6.2], fov: 44 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      className="h-full w-full"
    >
      <color attach="background" args={['#07090F']} />
      <DarkReflectiveWater />
      <FlameInstancedField scrollProgress={scrollProgress} />
    </Canvas>
  );
}

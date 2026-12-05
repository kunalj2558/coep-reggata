import React, { useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

export type BoatCameraPreset = 'iso' | 'side' | 'bow' | 'top';

const CAMERA_POSITIONS: Record<BoatCameraPreset, [number, number, number]> = {
  iso: [0, 2.2, 7.5],
  side: [0, 0.6, 8.8],
  bow: [8.5, 1.4, 0.5],
  top: [0, 8.2, 0.8],
};

interface InteractiveBoat3DProps {
  boatId: string;
  activeComponent: number;
  onSelectComponent: (idx: number) => void;
  cameraPreset?: BoatCameraPreset;
}

function CameraController({ preset }: { preset: BoatCameraPreset }) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(...CAMERA_POSITIONS[preset]));
  const transitioning = useRef(false);

  useEffect(() => {
    targetPos.current.set(...CAMERA_POSITIONS[preset]);
    transitioning.current = true;
  }, [preset]);

  useFrame(() => {
    if (!transitioning.current) return;
    camera.position.lerp(targetPos.current, 0.09);
    camera.lookAt(0, 0, 0);
    if (camera.position.distanceTo(targetPos.current) < 0.05) {
      transitioning.current = false;
    }
  });

  return null;
}

function BoatModelMesh({ boatId, activeComponent, onSelectComponent }: InteractiveBoat3DProps) {
  const groupRef = useRef<THREE.Group>(null);

  // Gentle floating oscillation
  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.position.y = Math.sin(t * 1.5) * 0.08;
    groupRef.current.rotation.y += 0.003;
  });

  const isKayak = boatId.includes('kayak');
  const isMashaal = boatId.includes('mashaal');

  return (
    <group ref={groupRef}>
      {/* ===== HULL ===== */}
      <mesh
        rotation={[0, 0, Math.PI / 2]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectComponent(0);
        }}
      >
        <cylinderGeometry args={[isMashaal ? 0.45 : isKayak ? 0.35 : 0.22, isMashaal ? 0.55 : isKayak ? 0.4 : 0.28, isMashaal ? 7.5 : 8.5, 24]} />
        <meshStandardMaterial
          color={activeComponent === 0 ? '#F0D98A' : isMashaal ? '#141824' : '#080d16'}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      {/* Bow and Stern Cones */}
      <mesh position={[4.5, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[isMashaal ? 0.45 : 0.22, 1.4, 24]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[-4.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <coneGeometry args={[isMashaal ? 0.45 : 0.22, 1.4, 24]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Gilded Center Racing Stripe */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.23, 0.29, 8.4, 16]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.9} roughness={0.25} wireframe />
      </mesh>

      {/* ===== COCKPIT & SEAT TRACK (Component 1) ===== */}
      <group
        position={[0, 0.15, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectComponent(1);
        }}
      >
        <mesh>
          <boxGeometry args={[1.8, 0.12, 0.35]} />
          <meshStandardMaterial
            color={activeComponent === 1 ? '#D4AF37' : '#2a2f3d'}
            metalness={0.7}
            roughness={0.3}
          />
        </mesh>
        {/* Sliding Seat */}
        <mesh position={[0, 0.1, 0]}>
          <boxGeometry args={[0.45, 0.08, 0.32]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.8} />
        </mesh>
      </group>

      {/* ===== OUTRIGGERS (Component 2) ===== */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          onSelectComponent(2);
        }}
      >
        {/* Starboard Outrigger Arm */}
        <mesh position={[0.4, 0.2, 1.1]} rotation={[0.2, 0, 0.3]}>
          <cylinderGeometry args={[0.03, 0.03, 1.8, 12]} />
          <meshStandardMaterial
            color={activeComponent === 2 ? '#FFD700' : '#D4AF37'}
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>
        {/* Port Outrigger Arm */}
        <mesh position={[0.4, 0.2, -1.1]} rotation={[-0.2, 0, 0.3]}>
          <cylinderGeometry args={[0.03, 0.03, 1.8, 12]} />
          <meshStandardMaterial
            color={activeComponent === 2 ? '#FFD700' : '#D4AF37'}
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>
      </group>

      {/* ===== OARS (Component 3) ===== */}
      <group>
        {/* Starboard Oar with Red & Gold Spoon */}
        <group position={[0.4, 0.35, 1.9]} rotation={[0.2, 0.4, -0.15]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 3.8, 12]} />
            <meshStandardMaterial color="#1a1f2c" metalness={0.7} />
          </mesh>
          {/* Spoon Blade */}
          <mesh position={[0, 0, 2.0]} rotation={[0, 0, 0.3]}>
            <boxGeometry args={[0.18, 0.02, 0.65]} />
            <meshStandardMaterial color="#FF4500" roughness={0.4} />
          </mesh>
        </group>

        {/* Port Oar with Red & Gold Spoon */}
        <group position={[0.4, 0.35, -1.9]} rotation={[-0.2, -0.4, -0.15]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 3.8, 12]} />
            <meshStandardMaterial color="#1a1f2c" metalness={0.7} />
          </mesh>
          {/* Spoon Blade */}
          <mesh position={[0, 0, -2.0]} rotation={[0, 0, -0.3]}>
            <boxGeometry args={[0.18, 0.02, 0.65]} />
            <meshStandardMaterial color="#FF4500" roughness={0.4} />
          </mesh>
        </group>
      </group>

      {/* Mashaal Torches for Mashaal Craft */}
      {isMashaal && (
        <group>
          {[-2, -1, 0, 1, 2].map((x, i) => (
            <group key={i} position={[x * 1.1, 0.6, (i % 2 === 0 ? 0.2 : -0.2)]}>
              <mesh>
                <cylinderGeometry args={[0.04, 0.04, 0.9, 12]} />
                <meshStandardMaterial color="#8b5a2b" />
              </mesh>
              {/* Flame Beacon */}
              <mesh position={[0, 0.55, 0]}>
                <sphereGeometry args={[0.14, 16, 16]} />
                <meshStandardMaterial emissive="#FF4500" emissiveIntensity={2.5} color="#FFD700" />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* ===== INTERACTIVE 3D HOTSPOT BEACONS ===== */}
      {[
        { pos: [0, 0.6, 0], idx: 0, label: 'Hull' },
        { pos: [0.8, 0.75, 0.4], idx: 1, label: 'Cockpit' },
        { pos: [0.4, 0.8, 1.2], idx: 2, label: 'Outriggers' },
      ].map((spot) => (
        <group
          key={spot.idx}
          position={spot.pos as [number, number, number]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectComponent(spot.idx);
          }}
        >
          <mesh>
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshStandardMaterial
              emissive={activeComponent === spot.idx ? '#FFD700' : '#D4AF37'}
              emissiveIntensity={activeComponent === spot.idx ? 2.5 : 1.2}
              color="#D4AF37"
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function InteractiveBoat3D({
  boatId,
  activeComponent,
  onSelectComponent,
  cameraPreset = 'iso',
}: InteractiveBoat3DProps) {
  return (
    <div className="relative w-full h-[320px] sm:h-[400px] cursor-grab active:cursor-grabbing select-none">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 2.2, 7.5], fov: 46 }}
        gl={{ alpha: true, antialias: true }}
      >
        <CameraController preset={cameraPreset} />
        {/* Studio Lighting */}
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 8, 5]} intensity={1.5} color="#ffffff" />
        <pointLight position={[-4, 3, -3]} intensity={1.8} color="#D4AF37" />
        <pointLight position={[0, -2, 4]} intensity={1.2} color="#38bdf8" />

        {/* 3D Boat Model */}
        <BoatModelMesh
          boatId={boatId}
          activeComponent={activeComponent}
          onSelectComponent={onSelectComponent}
        />

        {/* Orbital Camera Controls */}
        <OrbitControls
          enablePan={false}
          minDistance={3.8}
          maxDistance={11}
          maxPolarAngle={Math.PI / 1.7}
          autoRotate={false}
        />
      </Canvas>

      {/* Orbit Interaction Overlay Hint */}
      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-molten-gold/30 bg-river-abyss/85 px-4 py-1 backdrop-blur-md">
        <span className="font-mono text-[9px] uppercase tracking-widest text-champagne">
          Drag to Rotate 360° • Pinch / Scroll to Zoom
        </span>
      </div>
    </div>
  );
}

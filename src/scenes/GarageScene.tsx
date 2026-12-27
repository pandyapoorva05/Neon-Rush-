import { useMemo, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CarModel } from '../cars/CarModel';
import { CarConfig } from '../config/cars';
import { getCyberGridTexture } from '../utils/textures';
import { PostFX } from './PostFX';

interface GarageSceneProps {
  car: CarConfig;
  colorIndex: number;
  isUnlocked?: boolean;
}

export function GarageScene({ car, colorIndex, isUnlocked = true }: GarageSceneProps) {
  const turntableRef = useRef<THREE.Group | null>(null);
  const outerRingRef = useRef<THREE.Mesh | null>(null);
  const colorVariant = car.colors[colorIndex] ?? car.colors[0];
  const gridTex = useMemo(() => getCyberGridTexture('#1e2230', '#C9FF00'), []);

  const turntableRadius = Math.max(3.35, car.collisionProfile.halfL + 0.95);
  const minDist = Math.max(4.4, car.collisionProfile.halfL * 1.55 + 1.2);
  const maxDist = Math.max(9.6, car.collisionProfile.halfL * 3.1 + 1.8);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (turntableRef.current) {
      turntableRef.current.rotation.y += dt * (isUnlocked ? 0.24 : 0.14);
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z -= dt * 0.28;
    }
  });

  return (
    <>
      <color attach="background" args={['#090a0f']} />
      <fog attach="fog" args={['#090a0f', 14, 38]} />

      {/* Clean Industrial Studio Lighting */}
      <ambientLight intensity={isUnlocked ? 0.95 : 0.72} color="#dbe3f0" />
      <directionalLight
        position={[6, 11, 7]}
        intensity={isUnlocked ? 2.1 : 1.5}
        color="#f8fafc"
      />
      <directionalLight
        position={[-7, 5, -6]}
        intensity={isUnlocked ? 1.1 : 0.85}
        color={colorVariant.accent}
      />
      <spotLight
        position={[0, 10, 3]}
        angle={0.55}
        penumbra={0.7}
        intensity={isUnlocked ? 2.4 : 1.6}
        color="#f8fafc"
      />
      <pointLight position={[-4.5, 2.2, -3]} intensity={1.8} color={colorVariant.accent} distance={18} />
      <pointLight position={[4.5, 1.8, 3]} intensity={1.5} color="#00F5FF" distance={18} />

      {/* Subtle Studio Grid Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[68, 68]} />
        <meshBasicMaterial map={gridTex} transparent opacity={0.32} />
      </mesh>

      {/* Studio Overhead Light Ring */}
      <mesh position={[0, 5.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[turntableRadius + 0.6, 0.045, 10, 64]} />
        <meshBasicMaterial color={isUnlocked ? '#f8fafc' : '#334155'} transparent opacity={isUnlocked ? 0.45 : 0.25} />
      </mesh>

      {/* Turntable + Vehicle */}
      <group ref={turntableRef}>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[turntableRadius, turntableRadius + 0.25, 0.14, 64]} />
          <meshStandardMaterial color="#101218" metalness={0.68} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.135, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[turntableRadius - 0.14, turntableRadius - 0.03, 64]} />
          <meshBasicMaterial
            color={isUnlocked ? '#C9FF00' : '#334155'}
            transparent
            opacity={isUnlocked ? 0.85 : 0.4}
          />
        </mesh>
        <mesh ref={outerRingRef} position={[0, 0.125, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[turntableRadius + 0.12, turntableRadius + 0.22, 32]} />
          <meshBasicMaterial color="#64748b" transparent opacity={0.28} wireframe />
        </mesh>
        <group position={[0, 0.13, 0]}>
          <CarModel
            chassis={car.chassis}
            colorVariant={colorVariant}
            wheelSpeed={isUnlocked ? 1.8 : 0.6}
            showHeadlightCones={isUnlocked}
            showUnderglow
          />
        </group>
      </group>

      <OrbitControls
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={minDist}
        maxDistance={maxDist}
        minPolarAngle={Math.PI / 7}
        maxPolarAngle={Math.PI / 2.18}
      />

      <PostFX boostFactor={isUnlocked ? 0.24 : 0} />
    </>
  );
}

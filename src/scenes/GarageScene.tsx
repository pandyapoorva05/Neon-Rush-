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
}

export function GarageScene({ car, colorIndex }: GarageSceneProps) {
  const turntableRef = useRef<THREE.Group | null>(null);
  const outerRingRef = useRef<THREE.Mesh | null>(null);
  const colorVariant = car.colors[colorIndex] ?? car.colors[0];
  const gridTex = useMemo(() => getCyberGridTexture('#A855F7', '#00F5FF'), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (turntableRef.current) {
      turntableRef.current.rotation.y += dt * 0.28;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z -= dt * 0.35;
    }
  });

  return (
    <>
      <color attach="background" args={['#080811']} />
      <fog attach="fog" args={['#080811', 12, 34]} />

      <ambientLight intensity={0.85} color="#cbd5e1" />
      <directionalLight position={[5, 10, 6]} intensity={1.7} color="#f8fafc" />
      <spotLight
        position={[0, 9, 2]}
        angle={0.55}
        penumbra={0.6}
        intensity={2.8}
        color={colorVariant.accent}
      />
      <pointLight position={[-4, 3, -3]} intensity={1.8} color="#A855F7" distance={18} />
      <pointLight position={[4, 3, 3]} intensity={1.8} color="#00F5FF" distance={18} />

      {/* Cyber Grid Showroom Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshBasicMaterial map={gridTex} />
      </mesh>

      {/* Overhead Showroom Ring */}
      <mesh position={[0, 5.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.2, 0.06, 10, 48]} />
        <meshBasicMaterial color={colorVariant.accent} />
      </mesh>

      {/* Turntable + Active Car */}
      <group ref={turntableRef}>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[3.35, 3.6, 0.14, 64]} />
          <meshStandardMaterial color="#0f1020" metalness={0.8} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.135, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.15, 3.3, 64]} />
          <meshBasicMaterial color={colorVariant.accent} />
        </mesh>
        <mesh ref={outerRingRef} position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.45, 3.58, 24]} />
          <meshBasicMaterial color="#A855F7" transparent opacity={0.65} wireframe />
        </mesh>
        <group position={[0, 0.13, 0]}>
          <CarModel
            chassis={car.chassis}
            colorVariant={colorVariant}
            wheelSpeed={2.2}
            showHeadlightCones
            showUnderglow
          />
        </group>
      </group>

      <OrbitControls
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={4.1}
        maxDistance={9.2}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.15}
      />

      <PostFX boostFactor={0.14} />
    </>
  );
}

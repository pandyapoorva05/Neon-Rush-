import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CarChassisType, CarColorVariant } from '../config/cars';

interface CarModelProps {
  chassis: CarChassisType;
  colorVariant: CarColorVariant;
  isBoosting?: boolean;
  isBraking?: boolean;
  headlightBoost?: boolean;
  showHeadlightCones?: boolean;
  wheelSpeed?: number; // fallback visual rotation speed
  speedRef?: React.MutableRefObject<number>;
  pausedRef?: React.MutableRefObject<boolean>;
  showUnderglow?: boolean;
}

const WHEEL_POSITIONS: [number, number, number][] = [
  [-0.9, 0.34, -1.36],
  [0.9, 0.34, -1.36],
  [-0.92, 0.36, 1.32],
  [0.92, 0.36, 1.32],
];

export function CarModel({
  chassis,
  colorVariant,
  isBoosting = false,
  isBraking = false,
  headlightBoost = false,
  showHeadlightCones = false,
  wheelSpeed = 0,
  speedRef,
  pausedRef,
  showUnderglow = true,
}: CarModelProps) {
  const wheelRefs = useRef<(THREE.Group | null)[]>([]);
  const flameLeftRef = useRef<THREE.Mesh | null>(null);
  const flameRightRef = useRef<THREE.Mesh | null>(null);

  const materials = useMemo(() => {
    const body = new THREE.MeshStandardMaterial({
      color: colorVariant.body,
      metalness: 0.86,
      roughness: 0.16,
    });
    const darkTrim = new THREE.MeshStandardMaterial({
      color: '#0b0d16',
      metalness: 0.55,
      roughness: 0.45,
    });
    const glass = new THREE.MeshStandardMaterial({
      color: '#070e20',
      metalness: 0.94,
      roughness: 0.06,
      emissive: '#00F5FF',
      emissiveIntensity: 0.14,
    });
    const accentGlow = new THREE.MeshStandardMaterial({
      color: colorVariant.accent,
      emissive: colorVariant.accent,
      emissiveIntensity: 2.3,
      roughness: 0.18,
    });
    const headlight = new THREE.MeshStandardMaterial({
      color: '#e0fcff',
      emissive: '#00F5FF',
      emissiveIntensity: 3.2,
    });
    const taillight = new THREE.MeshStandardMaterial({
      color: '#FF00A8',
      emissive: '#FF00A8',
      emissiveIntensity: 2.2,
    });
    const underglowMat = new THREE.MeshBasicMaterial({
      color: '#A855F7',
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { body, darkTrim, glass, accentGlow, headlight, taillight, underglowMat };
  }, [colorVariant]);

  useEffect(() => {
    materials.taillight.emissiveIntensity = isBraking ? 4.5 : 2.2;
  }, [isBraking, materials]);

  useEffect(() => {
    materials.headlight.emissiveIntensity = headlightBoost ? 6.5 : 3.2;
    materials.underglowMat.opacity = headlightBoost ? 0.72 : 0.45;
  }, [headlightBoost, materials]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  useFrame((_, delta) => {
    if (pausedRef?.current) return;
    const dt = Math.min(delta, 0.05);
    const activeWheelSpeed = speedRef ? speedRef.current * 0.65 : wheelSpeed;
    if (activeWheelSpeed !== 0) {
      for (const w of wheelRefs.current) {
        if (w) w.rotation.x -= activeWheelSpeed * dt;
      }
    }

    const flicker = 0.85 + Math.random() * 0.35;
    const flameScaleZ = isBoosting ? 1.8 * flicker : 0.28 * flicker;
    const flameScaleXY = isBoosting ? 1.15 : 0.5;
    if (flameLeftRef.current) {
      flameLeftRef.current.scale.set(flameScaleXY, flameScaleXY, flameScaleZ);
    }
    if (flameRightRef.current) {
      flameRightRef.current.scale.set(flameScaleXY, flameScaleXY, flameScaleZ);
    }
  });

  return (
    <group>
      {/* Underglow Aura */}
      {showUnderglow && (
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={materials.underglowMat}>
          <planeGeometry args={[2.5, 4.9]} />
        </mesh>
      )}

      {/* Lower Skid Chassis + Cyberpunk Cyan/Purple Neon Outline Trim */}
      <mesh position={[0, 0.28, 0]} material={materials.darkTrim} castShadow>
        <boxGeometry args={[1.82, 0.2, 4.25]} />
      </mesh>
      <mesh position={[-0.93, 0.25, 0]}>
        <boxGeometry args={[0.04, 0.04, 4.28]} />
        <meshBasicMaterial color="#00F5FF" />
      </mesh>
      <mesh position={[0.93, 0.25, 0]}>
        <boxGeometry args={[0.04, 0.04, 4.28]} />
        <meshBasicMaterial color="#00F5FF" />
      </mesh>
      <mesh position={[0, 0.25, -2.14]}>
        <boxGeometry args={[1.88, 0.04, 0.05]} />
        <meshBasicMaterial color="#A855F7" />
      </mesh>
      <mesh position={[0, 0.25, 2.14]}>
        <boxGeometry args={[1.88, 0.04, 0.05]} />
        <meshBasicMaterial color="#A855F7" />
      </mesh>

      {/* Silhouette-specific Bodywork */}
      {chassis === 'vortex' && (
        <group>
          {/* Sleek Wedge Main Hull */}
          <mesh position={[0, 0.52, 0.08]} material={materials.body} castShadow>
            <boxGeometry args={[1.84, 0.36, 4.05]} />
          </mesh>
          {/* Sloped Nose */}
          <mesh position={[0, 0.43, -1.72]} rotation={[0.18, 0, 0]} material={materials.body}>
            <boxGeometry args={[1.76, 0.24, 0.92]} />
          </mesh>
          {/* Aero Canopy */}
          <mesh position={[0, 0.8, 0.15]} material={materials.glass}>
            <boxGeometry args={[1.34, 0.32, 1.95]} />
          </mesh>
          {/* Side Neon Blades */}
          <mesh position={[-0.94, 0.44, 0.05]} material={materials.accentGlow}>
            <boxGeometry args={[0.05, 0.06, 3.2]} />
          </mesh>
          <mesh position={[0.94, 0.44, 0.05]} material={materials.accentGlow}>
            <boxGeometry args={[0.05, 0.06, 3.2]} />
          </mesh>
          {/* Twin Rear Vertical Fins */}
          <mesh position={[-0.68, 0.86, 1.65]} material={materials.body}>
            <boxGeometry args={[0.08, 0.38, 0.85]} />
          </mesh>
          <mesh position={[0.68, 0.86, 1.65]} material={materials.body}>
            <boxGeometry args={[0.08, 0.38, 0.85]} />
          </mesh>
          {/* Rear Spoiler */}
          <mesh position={[0, 1.02, 1.92]} material={materials.darkTrim}>
            <boxGeometry args={[1.75, 0.06, 0.34]} />
          </mesh>
        </group>
      )}

      {chassis === 'phantom' && (
        <group>
          {/* Widebody Muscle Hull */}
          <mesh position={[0, 0.56, 0]} material={materials.body} castShadow>
            <boxGeometry args={[1.96, 0.44, 4.28]} />
          </mesh>
          {/* Flared Rear Fenders */}
          <mesh position={[-0.98, 0.52, 1.15]} material={materials.body}>
            <boxGeometry args={[0.18, 0.38, 1.45]} />
          </mesh>
          <mesh position={[0.98, 0.52, 1.15]} material={materials.body}>
            <boxGeometry args={[0.18, 0.38, 1.45]} />
          </mesh>
          {/* Power Hood Intake */}
          <mesh position={[0, 0.8, -0.9]} material={materials.darkTrim}>
            <boxGeometry args={[0.85, 0.12, 1.25]} />
          </mesh>
          <mesh position={[0, 0.86, -0.9]} material={materials.accentGlow}>
            <boxGeometry args={[0.72, 0.03, 0.12]} />
          </mesh>
          {/* Fastback Cabin */}
          <mesh position={[0, 0.88, 0.32]} material={materials.glass}>
            <boxGeometry args={[1.48, 0.34, 2.05]} />
          </mesh>
          {/* Ducktail Spoiler */}
          <mesh position={[0, 0.92, 2.02]} rotation={[-0.25, 0, 0]} material={materials.body}>
            <boxGeometry args={[1.92, 0.18, 0.28]} />
          </mesh>
          {/* Side Accent Stripes */}
          <mesh position={[-1.0, 0.46, 0]} material={materials.accentGlow}>
            <boxGeometry args={[0.04, 0.08, 3.6]} />
          </mesh>
          <mesh position={[1.0, 0.46, 0]} material={materials.accentGlow}>
            <boxGeometry args={[0.04, 0.08, 3.6]} />
          </mesh>
        </group>
      )}

      {chassis === 'hyperion' && (
        <group>
          {/* Low Mag-Lev Aero Body */}
          <mesh position={[0, 0.48, 0]} material={materials.body} castShadow>
            <boxGeometry args={[1.86, 0.3, 4.35]} />
          </mesh>
          {/* Bubble Tear-Drop Canopy */}
          <mesh position={[0, 0.76, -0.05]} material={materials.glass}>
            <boxGeometry args={[1.28, 0.34, 2.35]} />
          </mesh>
          {/* Halo Neon Arch */}
          <mesh position={[0, 0.95, 0.15]} material={materials.accentGlow}>
            <boxGeometry args={[1.34, 0.04, 0.08]} />
          </mesh>
          {/* Illuminated Wheel Arches */}
          <mesh position={[-0.95, 0.5, -1.35]} material={materials.accentGlow}>
            <boxGeometry args={[0.05, 0.1, 0.85]} />
          </mesh>
          <mesh position={[0.95, 0.5, -1.35]} material={materials.accentGlow}>
            <boxGeometry args={[0.05, 0.1, 0.85]} />
          </mesh>
          <mesh position={[-0.95, 0.5, 1.32]} material={materials.accentGlow}>
            <boxGeometry args={[0.05, 0.1, 0.85]} />
          </mesh>
          <mesh position={[0.95, 0.5, 1.32]} material={materials.accentGlow}>
            <boxGeometry args={[0.05, 0.1, 0.85]} />
          </mesh>
          {/* Split Front Canards */}
          <mesh position={[0, 0.34, -2.14]} material={materials.accentGlow}>
            <boxGeometry args={[1.92, 0.04, 0.22]} />
          </mesh>
        </group>
      )}

      {chassis === 'titan' && (
        <group>
          {/* Armored Prototype Chassis */}
          <mesh position={[0, 0.54, 0.04]} material={materials.body} castShadow>
            <boxGeometry args={[1.98, 0.4, 4.32]} />
          </mesh>
          {/* Cockpit Bubble + Dorsal Fin */}
          <mesh position={[0, 0.86, -0.05]} material={materials.glass}>
            <boxGeometry args={[1.2, 0.34, 1.85]} />
          </mesh>
          <mesh position={[0, 1.05, 0.85]} material={materials.body}>
            <boxGeometry args={[0.1, 0.32, 1.65]} />
          </mesh>
          <mesh position={[0, 1.22, 0.85]} material={materials.accentGlow}>
            <boxGeometry args={[0.12, 0.04, 1.55]} />
          </mesh>
          {/* Heavy Side Aero Pods */}
          <mesh position={[-1.02, 0.48, 0.15]} material={materials.darkTrim}>
            <boxGeometry args={[0.2, 0.28, 2.7]} />
          </mesh>
          <mesh position={[1.02, 0.48, 0.15]} material={materials.darkTrim}>
            <boxGeometry args={[0.2, 0.28, 2.7]} />
          </mesh>
          <mesh position={[-1.13, 0.48, 0.15]} material={materials.accentGlow}>
            <boxGeometry args={[0.03, 0.07, 2.5]} />
          </mesh>
          <mesh position={[1.13, 0.48, 0.15]} material={materials.accentGlow}>
            <boxGeometry args={[0.03, 0.07, 2.5]} />
          </mesh>
          {/* Massive GT Wing */}
          <mesh position={[-0.72, 0.92, 1.88]} material={materials.darkTrim}>
            <boxGeometry args={[0.08, 0.48, 0.24]} />
          </mesh>
          <mesh position={[0.72, 0.92, 1.88]} material={materials.darkTrim}>
            <boxGeometry args={[0.08, 0.48, 0.24]} />
          </mesh>
          <mesh position={[0, 1.18, 1.92]} material={materials.body}>
            <boxGeometry args={[2.08, 0.07, 0.42]} />
          </mesh>
          <mesh position={[0, 1.22, 2.08]} material={materials.accentGlow}>
            <boxGeometry args={[2.1, 0.03, 0.06]} />
          </mesh>
        </group>
      )}

      {/* Front Headlight Bar + Volumetric Cones (Showcase / Launch) */}
      <mesh position={[-0.64, 0.46, -2.14]} material={materials.headlight}>
        <boxGeometry args={[0.46, 0.09, 0.06]} />
      </mesh>
      <mesh position={[0.64, 0.46, -2.14]} material={materials.headlight}>
        <boxGeometry args={[0.46, 0.09, 0.06]} />
      </mesh>
      {(showHeadlightCones || headlightBoost) && (
        <>
          <mesh position={[-0.64, 0.36, -3.75]} rotation={[-Math.PI / 2 - 0.06, 0, 0]}>
            <coneGeometry args={[0.68, 3.2, 16, 1, true]} />
            <meshBasicMaterial
              color="#00F5FF"
              transparent
              opacity={headlightBoost ? 0.24 : 0.11}
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
          <mesh position={[0.64, 0.36, -3.75]} rotation={[-Math.PI / 2 - 0.06, 0, 0]}>
            <coneGeometry args={[0.68, 3.2, 16, 1, true]} />
            <meshBasicMaterial
              color="#00F5FF"
              transparent
              opacity={headlightBoost ? 0.24 : 0.11}
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </>
      )}

      {/* Rear Taillight Strip */}
      <mesh position={[0, 0.58, 2.15]} material={materials.taillight}>
        <boxGeometry args={[1.64, 0.09, 0.06]} />
      </mesh>

      {/* Exhaust Nozzles + Nitro Flames */}
      {[-0.44, 0.44].map((exX, idx) => (
        <group key={exX} position={[exX, 0.36, 2.16]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.darkTrim}>
            <cylinderGeometry args={[0.11, 0.13, 0.18, 12]} />
          </mesh>
          <mesh
            ref={idx === 0 ? flameLeftRef : flameRightRef}
            position={[0, 0, 0.36]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <coneGeometry args={[0.12, 0.9, 10]} />
            <meshBasicMaterial
              color={isBoosting ? '#00d4ff' : '#9d00ff'}
              transparent
              opacity={isBoosting ? 0.9 : 0.45}
            />
          </mesh>
        </group>
      ))}

      {/* 4 Wheels with Illuminated Neon Rims & Cyan Core Hubs */}
      {WHEEL_POSITIONS.map((pos, idx) => (
        <group
          key={idx}
          position={pos}
          ref={(el) => {
            wheelRefs.current[idx] = el;
          }}
        >
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.darkTrim}>
            <cylinderGeometry args={[0.35, 0.35, 0.28, 18]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.accentGlow}>
            <torusGeometry args={[0.23, 0.032, 8, 18]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.09, 0.09, 0.3, 12]} />
            <meshBasicMaterial color="#00F5FF" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

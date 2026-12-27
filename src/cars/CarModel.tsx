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
  lockedSilhouette?: boolean;
  wheelSpeed?: number;
  speedRef?: React.MutableRefObject<number>;
  pausedRef?: React.MutableRefObject<boolean>;
  showUnderglow?: boolean;
}

interface ChassisLayout {
  chassisW: number;
  chassisL: number;
  headlightY: number;
  headlightZ: number;
  taillightY: number;
  taillightZ: number;
  exhaustZ: number;
  exhaustX: number;
  exhaustY: number;
  wheelRadius: number;
  wheelWidth: number;
  wheels: [number, number, number][];
}

function getChassisLayout(chassis: CarChassisType): ChassisLayout {
  switch (chassis) {
    case 'hatchback':
      return {
        chassisW: 1.68,
        chassisL: 3.55,
        headlightY: 0.48,
        headlightZ: -1.78,
        taillightY: 0.62,
        taillightZ: 1.78,
        exhaustZ: 1.79,
        exhaustX: 0.42,
        exhaustY: 0.3,
        wheelRadius: 0.31,
        wheelWidth: 0.24,
        wheels: [
          [-0.84, 0.31, -1.12],
          [0.84, 0.31, -1.12],
          [-0.84, 0.31, 1.08],
          [0.84, 0.31, 1.08],
        ],
      };
    case 'sedan':
      return {
        chassisW: 1.76,
        chassisL: 4.1,
        headlightY: 0.48,
        headlightZ: -2.06,
        taillightY: 0.62,
        taillightZ: 2.06,
        exhaustZ: 2.07,
        exhaustX: 0.44,
        exhaustY: 0.3,
        wheelRadius: 0.33,
        wheelWidth: 0.25,
        wheels: [
          [-0.88, 0.33, -1.3],
          [0.88, 0.33, -1.3],
          [-0.88, 0.33, 1.28],
          [0.88, 0.33, 1.28],
        ],
      };
    case 'crossover':
      return {
        chassisW: 1.84,
        chassisL: 4.05,
        headlightY: 0.58,
        headlightZ: -2.03,
        taillightY: 0.72,
        taillightZ: 2.03,
        exhaustZ: 2.04,
        exhaustX: 0.46,
        exhaustY: 0.34,
        wheelRadius: 0.36,
        wheelWidth: 0.26,
        wheels: [
          [-0.92, 0.36, -1.26],
          [0.92, 0.36, -1.26],
          [-0.92, 0.36, 1.24],
          [0.92, 0.36, 1.24],
        ],
      };
    case 'wagon':
      return {
        chassisW: 1.8,
        chassisL: 4.35,
        headlightY: 0.49,
        headlightZ: -2.18,
        taillightY: 0.65,
        taillightZ: 2.18,
        exhaustZ: 2.19,
        exhaustX: 0.48,
        exhaustY: 0.31,
        wheelRadius: 0.34,
        wheelWidth: 0.26,
        wheels: [
          [-0.9, 0.34, -1.38],
          [0.9, 0.34, -1.38],
          [-0.9, 0.34, 1.36],
          [0.9, 0.34, 1.36],
        ],
      };
    case 'pickup':
      return {
        chassisW: 1.92,
        chassisL: 4.6,
        headlightY: 0.66,
        headlightZ: -2.31,
        taillightY: 0.76,
        taillightZ: 2.31,
        exhaustZ: 2.32,
        exhaustX: 0.52,
        exhaustY: 0.38,
        wheelRadius: 0.4,
        wheelWidth: 0.3,
        wheels: [
          [-0.96, 0.4, -1.45],
          [0.96, 0.4, -1.45],
          [-0.96, 0.4, 1.45],
          [0.96, 0.4, 1.45],
        ],
      };
    case 'van':
      return {
        chassisW: 1.92,
        chassisL: 4.65,
        headlightY: 0.58,
        headlightZ: -2.33,
        taillightY: 0.72,
        taillightZ: 2.33,
        exhaustZ: 2.34,
        exhaustX: 0.48,
        exhaustY: 0.34,
        wheelRadius: 0.37,
        wheelWidth: 0.28,
        wheels: [
          [-0.96, 0.37, -1.46],
          [0.96, 0.37, -1.46],
          [-0.96, 0.37, 1.44],
          [0.96, 0.37, 1.44],
        ],
      };
    case 'suv':
      return {
        chassisW: 1.96,
        chassisL: 4.5,
        headlightY: 0.68,
        headlightZ: -2.26,
        taillightY: 0.82,
        taillightZ: 2.26,
        exhaustZ: 2.27,
        exhaustX: 0.52,
        exhaustY: 0.38,
        wheelRadius: 0.42,
        wheelWidth: 0.32,
        wheels: [
          [-0.98, 0.42, -1.42],
          [0.98, 0.42, -1.42],
          [-0.98, 0.42, 1.4],
          [0.98, 0.42, 1.4],
        ],
      };
    case 'cargo-truck':
      return {
        chassisW: 2.04,
        chassisL: 5.5,
        headlightY: 0.64,
        headlightZ: -2.76,
        taillightY: 0.68,
        taillightZ: 2.76,
        exhaustZ: 2.77,
        exhaustX: 0.56,
        exhaustY: 0.42,
        wheelRadius: 0.43,
        wheelWidth: 0.32,
        wheels: [
          [-1.02, 0.43, -1.85],
          [1.02, 0.43, -1.85],
          [-1.02, 0.43, 0.95],
          [1.02, 0.43, 0.95],
          [-1.02, 0.43, 1.95],
          [1.02, 0.43, 1.95],
        ],
      };
    case 'city-bus':
      return {
        chassisW: 2.1,
        chassisL: 6.7,
        headlightY: 0.62,
        headlightZ: -3.36,
        taillightY: 0.78,
        taillightZ: 3.36,
        exhaustZ: 3.37,
        exhaustX: 0.58,
        exhaustY: 0.38,
        wheelRadius: 0.44,
        wheelWidth: 0.32,
        wheels: [
          [-1.04, 0.44, -2.05],
          [1.04, 0.44, -2.05],
          [-1.04, 0.44, 1.85],
          [1.04, 0.44, 1.85],
        ],
      };
    case 'coach-bus':
      return {
        chassisW: 2.12,
        chassisL: 7.0,
        headlightY: 0.64,
        headlightZ: -3.51,
        taillightY: 0.84,
        taillightZ: 3.51,
        exhaustZ: 3.52,
        exhaustX: 0.6,
        exhaustY: 0.38,
        wheelRadius: 0.45,
        wheelWidth: 0.33,
        wheels: [
          [-1.05, 0.45, -2.15],
          [1.05, 0.45, -2.15],
          [-1.05, 0.45, 1.3],
          [1.05, 0.45, 1.3],
          [-1.05, 0.45, 2.3],
          [1.05, 0.45, 2.3],
        ],
      };
    case 'tractor':
      return {
        chassisW: 2.12,
        chassisL: 5.8,
        headlightY: 0.68,
        headlightZ: -2.91,
        taillightY: 0.58,
        taillightZ: 2.91,
        exhaustZ: 2.92,
        exhaustX: 0.52,
        exhaustY: 0.42,
        wheelRadius: 0.46,
        wheelWidth: 0.34,
        wheels: [
          [-1.04, 0.46, -1.95],
          [1.04, 0.46, -1.95],
          [-1.04, 0.46, 0.95],
          [1.04, 0.46, 0.95],
          [-1.04, 0.46, 2.02],
          [1.04, 0.46, 2.02],
        ],
      };
    case 'colossus':
      return {
        chassisW: 2.24,
        chassisL: 6.4,
        headlightY: 0.78,
        headlightZ: -3.21,
        taillightY: 0.85,
        taillightZ: 3.21,
        exhaustZ: 3.22,
        exhaustX: 0.64,
        exhaustY: 0.48,
        wheelRadius: 0.5,
        wheelWidth: 0.38,
        wheels: [
          [-1.12, 0.5, -2.05],
          [1.12, 0.5, -2.05],
          [-1.12, 0.5, 0.35],
          [1.12, 0.5, 0.35],
          [-1.12, 0.5, 2.05],
          [1.12, 0.5, 2.05],
        ],
      };
    default:
      // Performance, Supercar, X-Class sports silhouettes
      return {
        chassisW: chassis === 'prototype' || chassis === 'supercar' ? 1.94 : 1.84,
        chassisL: chassis === 'prototype' ? 4.55 : 4.3,
        headlightY: 0.45,
        headlightZ: chassis === 'prototype' ? -2.28 : -2.15,
        taillightY: 0.57,
        taillightZ: chassis === 'prototype' ? 2.28 : 2.15,
        exhaustZ: chassis === 'prototype' ? 2.29 : 2.16,
        exhaustX: 0.45,
        exhaustY: 0.34,
        wheelRadius: 0.35,
        wheelWidth: 0.28,
        wheels: [
          [-0.92, 0.35, -1.36],
          [0.92, 0.35, -1.36],
          [-0.94, 0.36, 1.32],
          [0.94, 0.36, 1.32],
        ],
      };
  }
}

export function CarModel({
  chassis,
  colorVariant,
  isBoosting = false,
  isBraking = false,
  headlightBoost = false,
  showHeadlightCones = false,
  lockedSilhouette = false,
  wheelSpeed = 0,
  speedRef,
  pausedRef,
  showUnderglow = true,
}: CarModelProps) {
  const wheelRefs = useRef<(THREE.Group | null)[]>([]);
  const flameLeftRef = useRef<THREE.Mesh | null>(null);
  const flameRightRef = useRef<THREE.Mesh | null>(null);

  const layout = useMemo(() => getChassisLayout(chassis), [chassis]);

  const materials = useMemo(() => {
    const body = new THREE.MeshStandardMaterial({
      color: lockedSilhouette ? '#1b2740' : colorVariant.body,
      emissive: lockedSilhouette ? colorVariant.body : colorVariant.body,
      emissiveIntensity: lockedSilhouette ? 0.25 : 0.52,
      metalness: 0.34,
      roughness: 0.24,
    });
    const darkTrim = new THREE.MeshStandardMaterial({
      color: lockedSilhouette ? '#111626' : '#121833',
      emissive: lockedSilhouette ? colorVariant.accent : colorVariant.underglow,
      emissiveIntensity: lockedSilhouette ? 0.1 : 0.24,
      metalness: 0.45,
      roughness: 0.38,
    });
    const steel = new THREE.MeshStandardMaterial({
      color: lockedSilhouette ? '#222b44' : '#26345c',
      emissive: lockedSilhouette ? colorVariant.accent : colorVariant.accent,
      emissiveIntensity: lockedSilhouette ? 0.12 : 0.28,
      metalness: 0.55,
      roughness: 0.28,
    });
    const glass = new THREE.MeshStandardMaterial({
      color: '#071226',
      metalness: 0.85,
      roughness: 0.08,
      emissive: lockedSilhouette ? colorVariant.accent : colorVariant.accent,
      emissiveIntensity: lockedSilhouette ? 0.15 : 0.35,
    });
    const accentGlow = new THREE.MeshStandardMaterial({
      color: colorVariant.accent,
      emissive: colorVariant.accent,
      emissiveIntensity: lockedSilhouette ? 1.0 : 3.0,
      roughness: 0.15,
    });
    const headlight = new THREE.MeshStandardMaterial({
      color: '#e0fcff',
      emissive: '#00F5FF',
      emissiveIntensity: lockedSilhouette ? 1.2 : 3.6,
    });
    const taillight = new THREE.MeshStandardMaterial({
      color: '#FF00A8',
      emissive: '#FF00A8',
      emissiveIntensity: lockedSilhouette ? 1.0 : 2.8,
    });
    const underglowMat = new THREE.MeshBasicMaterial({
      color: colorVariant.underglow,
      transparent: true,
      opacity: lockedSilhouette ? 0.28 : 0.6,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { body, darkTrim, steel, glass, accentGlow, headlight, taillight, underglowMat };
  }, [colorVariant, lockedSilhouette]);

  useEffect(() => {
    if (lockedSilhouette) return;
    materials.taillight.emissiveIntensity = isBraking ? 4.8 : 2.6;
  }, [isBraking, lockedSilhouette, materials]);

  useEffect(() => {
    if (lockedSilhouette) return;
    materials.headlight.emissiveIntensity = headlightBoost ? 6.4 : 3.4;
    materials.underglowMat.opacity = headlightBoost ? 0.8 : 0.56;
  }, [headlightBoost, lockedSilhouette, materials]);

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
    const flameScaleZ = isBoosting ? 1.75 * flicker : 0.22 * flicker;
    const flameScaleXY = isBoosting ? 1.08 : 0.42;
    if (flameLeftRef.current) {
      flameLeftRef.current.scale.set(flameScaleXY, flameScaleXY, flameScaleZ);
    }
    if (flameRightRef.current) {
      flameRightRef.current.scale.set(flameScaleXY, flameScaleXY, flameScaleZ);
    }
  });

  const isHeavyCategory =
    chassis === 'city-bus' ||
    chassis === 'coach-bus' ||
    chassis === 'tractor' ||
    chassis === 'colossus' ||
    chassis === 'cargo-truck';

  const isSportsOrExotic =
    chassis === 'coupe' ||
    chassis === 'muscle' ||
    chassis === 'drift' ||
    chassis === 'phantom' ||
    chassis === 'supercar' ||
    chassis === 'vortex' ||
    chassis === 'prototype';

  return (
    <group>
      {/* Wide Neon Ground Underglow */}
      {showUnderglow && !lockedSilhouette && (
        <mesh
          position={[0, 0.03, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={materials.underglowMat}
        >
          <planeGeometry args={[layout.chassisW + 0.9, layout.chassisL + 0.95]} />
        </mesh>
      )}

      {/* Lower Chassis Rail */}
      <mesh position={[0, 0.27, 0]} material={materials.darkTrim} castShadow>
        <boxGeometry args={[layout.chassisW - 0.08, 0.18, layout.chassisL]} />
      </mesh>

      {/* Full-Perimeter Neon Body Trim for ALL Vehicles */}
      {!lockedSilhouette && (
        <>
          <mesh position={[-(layout.chassisW / 2 + 0.015), 0.28, 0]} material={materials.accentGlow}>
            <boxGeometry args={[0.045, 0.055, layout.chassisL * 0.94]} />
          </mesh>
          <mesh position={[layout.chassisW / 2 + 0.015, 0.28, 0]} material={materials.accentGlow}>
            <boxGeometry args={[0.045, 0.055, layout.chassisL * 0.94]} />
          </mesh>
          <mesh position={[0, 0.28, -layout.chassisL / 2 - 0.015]} material={materials.accentGlow}>
            <boxGeometry args={[layout.chassisW * 0.96, 0.055, 0.045]} />
          </mesh>
          <mesh position={[0, 0.28, layout.chassisL / 2 + 0.015]} material={materials.accentGlow}>
            <boxGeometry args={[layout.chassisW * 0.96, 0.055, 0.045]} />
          </mesh>
          {isSportsOrExotic && (
            <>
              <mesh position={[-(layout.chassisW / 2 + 0.015), 0.5, 0]} material={materials.accentGlow}>
                <boxGeometry args={[0.03, 0.035, layout.chassisL * 0.72]} />
              </mesh>
              <mesh position={[layout.chassisW / 2 + 0.015, 0.5, 0]} material={materials.accentGlow}>
                <boxGeometry args={[0.03, 0.035, layout.chassisL * 0.72]} />
              </mesh>
            </>
          )}
        </>
      )}

      {/* ================================================================ */}
      {/* TIER 01: STREET CLASS                                            */}
      {/* ================================================================ */}

      {chassis === 'hatchback' && (
        <group>
          <mesh position={[0, 0.54, 0.04]} material={materials.body} castShadow>
            <boxGeometry args={[1.68, 0.42, 3.5]} />
          </mesh>
          <mesh position={[0, 0.46, -1.52]} rotation={[0.16, 0, 0]} material={materials.body}>
            <boxGeometry args={[1.62, 0.26, 0.68]} />
          </mesh>
          <mesh position={[0, 0.96, 0.34]} material={materials.body} castShadow>
            <boxGeometry args={[1.44, 0.48, 2.02]} />
          </mesh>
          <mesh position={[0, 0.94, -0.58]} rotation={[0.45, 0, 0]} material={materials.glass}>
            <boxGeometry args={[1.38, 0.52, 0.08]} />
          </mesh>
          <mesh position={[0, 0.95, 0.36]} material={materials.glass}>
            <boxGeometry args={[1.46, 0.34, 1.48]} />
          </mesh>
          <mesh position={[0, 1.22, 1.28]} material={materials.darkTrim}>
            <boxGeometry args={[1.42, 0.06, 0.22]} />
          </mesh>
        </group>
      )}

      {chassis === 'sedan' && (
        <group>
          <mesh position={[0, 0.52, 0]} material={materials.body} castShadow>
            <boxGeometry args={[1.76, 0.38, 4.08]} />
          </mesh>
          <mesh position={[0, 0.48, -1.45]} rotation={[0.1, 0, 0]} material={materials.body}>
            <boxGeometry args={[1.7, 0.28, 1.15]} />
          </mesh>
          <mesh position={[0, 0.92, 0.12]} material={materials.body} castShadow>
            <boxGeometry args={[1.46, 0.44, 1.98]} />
          </mesh>
          <mesh position={[0, 0.9, -0.78]} rotation={[0.52, 0, 0]} material={materials.glass}>
            <boxGeometry args={[1.4, 0.52, 0.08]} />
          </mesh>
          <mesh position={[0, 0.92, 0.16]} material={materials.glass}>
            <boxGeometry args={[1.48, 0.32, 1.5]} />
          </mesh>
          <mesh position={[0, 0.45, -2.07]} material={materials.darkTrim}>
            <boxGeometry args={[1.1, 0.14, 0.06]} />
          </mesh>
        </group>
      )}

      {chassis === 'crossover' && (
        <group>
          <mesh position={[0, 0.62, 0]} material={materials.body} castShadow>
            <boxGeometry args={[1.84, 0.48, 4.02]} />
          </mesh>
          <mesh position={[0, 0.34, 0]} material={materials.darkTrim}>
            <boxGeometry args={[1.9, 0.16, 4.06]} />
          </mesh>
          <mesh position={[0, 1.1, 0.26]} material={materials.body} castShadow>
            <boxGeometry args={[1.56, 0.5, 2.24]} />
          </mesh>
          <mesh position={[0, 1.08, 0.28]} material={materials.glass}>
            <boxGeometry args={[1.58, 0.34, 1.9]} />
          </mesh>
          {/* Roof rails */}
          <mesh position={[-0.68, 1.38, 0.32]} material={materials.steel}>
            <boxGeometry args={[0.06, 0.06, 1.85]} />
          </mesh>
          <mesh position={[0.68, 1.38, 0.32]} material={materials.steel}>
            <boxGeometry args={[0.06, 0.06, 1.85]} />
          </mesh>
        </group>
      )}

      {chassis === 'wagon' && (
        <group>
          <mesh position={[0, 0.53, 0]} material={materials.body} castShadow>
            <boxGeometry args={[1.8, 0.4, 4.32]} />
          </mesh>
          <mesh position={[0, 0.94, 0.42]} material={materials.body} castShadow>
            <boxGeometry args={[1.52, 0.46, 2.68]} />
          </mesh>
          <mesh position={[0, 0.93, 0.44]} material={materials.glass}>
            <boxGeometry args={[1.54, 0.34, 2.2]} />
          </mesh>
          <mesh position={[0, 0.44, -2.17]} material={materials.accentGlow}>
            <boxGeometry args={[1.64, 0.04, 0.06]} />
          </mesh>
          <mesh position={[0, 1.19, 1.66]} material={materials.darkTrim}>
            <boxGeometry args={[1.52, 0.06, 0.28]} />
          </mesh>
        </group>
      )}

      {/* ================================================================ */}
      {/* TIER 02: UTILITY CLASS                                           */}
      {/* ================================================================ */}

      {chassis === 'pickup' && (
        <group>
          {/* Lower frame */}
          <mesh position={[0, 0.62, 0]} material={materials.body} castShadow>
            <boxGeometry args={[1.92, 0.46, 4.56]} />
          </mesh>
          {/* Crew Cab */}
          <mesh position={[0, 1.14, -0.58]} material={materials.body} castShadow>
            <boxGeometry args={[1.76, 0.62, 1.82]} />
          </mesh>
          <mesh position={[0, 1.12, -0.58]} material={materials.glass}>
            <boxGeometry args={[1.78, 0.4, 1.38]} />
          </mesh>
          {/* Open Cargo Bed Walls */}
          <mesh position={[0, 0.92, 1.3]} material={materials.body}>
            <boxGeometry args={[1.88, 0.34, 1.92]} />
          </mesh>
          <mesh position={[0, 1.02, 1.28]} material={materials.darkTrim}>
            <boxGeometry args={[1.56, 0.24, 1.74]} />
          </mesh>
          {/* Heavy Bed Rollbar */}
          <mesh position={[-0.78, 1.34, 0.48]} material={materials.steel}>
            <boxGeometry args={[0.1, 0.56, 0.14]} />
          </mesh>
          <mesh position={[0.78, 1.34, 0.48]} material={materials.steel}>
            <boxGeometry args={[0.1, 0.56, 0.14]} />
          </mesh>
          <mesh position={[0, 1.58, 0.48]} material={materials.steel}>
            <boxGeometry args={[1.66, 0.1, 0.14]} />
          </mesh>
        </group>
      )}

      {chassis === 'van' && (
        <group>
          {/* Full High-Roof Cargo Van Box */}
          <mesh position={[0, 0.98, 0.16]} material={materials.body} castShadow>
            <boxGeometry args={[1.9, 1.28, 4.22]} />
          </mesh>
          {/* Sloped Front Nose */}
          <mesh position={[0, 0.72, -1.96]} rotation={[0.22, 0, 0]} material={materials.body}>
            <boxGeometry args={[1.86, 0.72, 0.72]} />
          </mesh>
          {/* Wrap Windshield */}
          <mesh position={[0, 1.22, -1.78]} rotation={[0.35, 0, 0]} material={materials.glass}>
            <boxGeometry args={[1.7, 0.56, 0.14]} />
          </mesh>
          {/* Side Panel Indent */}
          <mesh position={[-0.96, 1.15, 0.55]} material={materials.darkTrim}>
            <boxGeometry args={[0.04, 0.44, 2.5]} />
          </mesh>
          <mesh position={[0.96, 1.15, 0.55]} material={materials.darkTrim}>
            <boxGeometry args={[0.04, 0.44, 2.5]} />
          </mesh>
          {/* Roof Utility Rack */}
          <mesh position={[0, 1.66, 0.35]} material={materials.steel}>
            <boxGeometry args={[1.56, 0.08, 3.1]} />
          </mesh>
        </group>
      )}

      {chassis === 'suv' && (
        <group>
          <mesh position={[0, 0.68, 0]} material={materials.body} castShadow>
            <boxGeometry args={[1.96, 0.52, 4.46]} />
          </mesh>
          {/* Armor Cladding */}
          <mesh position={[0, 0.42, 0]} material={materials.darkTrim}>
            <boxGeometry args={[2.04, 0.22, 4.5]} />
          </mesh>
          <mesh position={[0, 1.22, 0.28]} material={materials.body} castShadow>
            <boxGeometry args={[1.76, 0.6, 2.84]} />
          </mesh>
          <mesh position={[0, 1.22, 0.28]} material={materials.glass}>
            <boxGeometry args={[1.78, 0.38, 2.42]} />
          </mesh>
          {/* Front Brush Guard & Roof Lightbar */}
          <mesh position={[0, 0.66, -2.28]} material={materials.steel}>
            <boxGeometry args={[1.45, 0.32, 0.12]} />
          </mesh>
          <mesh position={[0, 1.56, -0.68]} material={materials.accentGlow}>
            <boxGeometry args={[1.22, 0.08, 0.14]} />
          </mesh>
        </group>
      )}

      {chassis === 'cargo-truck' && (
        <group>
          {/* Cab-Over Forward Cab */}
          <mesh position={[0, 1.15, -1.96]} material={materials.body} castShadow>
            <boxGeometry args={[1.98, 1.48, 1.48]} />
          </mesh>
          <mesh position={[0, 1.42, -2.66]} material={materials.glass}>
            <boxGeometry args={[1.82, 0.64, 0.1]} />
          </mesh>
          <mesh position={[0, 0.58, -2.72]} material={materials.darkTrim}>
            <boxGeometry args={[1.88, 0.36, 0.12]} />
          </mesh>
          {/* Industrial Cargo Box Container */}
          <mesh position={[0, 1.46, 0.85]} material={materials.steel} castShadow>
            <boxGeometry args={[2.08, 1.98, 3.85]} />
          </mesh>
          {/* Acid-Green / Accent Logistics Stripe */}
          <mesh position={[-1.05, 1.46, 0.85]} material={materials.accentGlow}>
            <boxGeometry args={[0.04, 0.16, 3.6]} />
          </mesh>
          <mesh position={[1.05, 1.46, 0.85]} material={materials.accentGlow}>
            <boxGeometry args={[0.04, 0.16, 3.6]} />
          </mesh>
          {/* Roof Wind Deflector */}
          <mesh position={[0, 2.06, -1.78]} rotation={[-0.4, 0, 0]} material={materials.body}>
            <boxGeometry args={[1.84, 0.52, 0.85]} />
          </mesh>
        </group>
      )}

      {/* ================================================================ */}
      {/* TIER 03: HEAVY CLASS                                             */}
      {/* ================================================================ */}

      {chassis === 'city-bus' && (
        <group>
          {/* Full Transit Bus Monocoque */}
          <mesh position={[0, 1.44, 0]} material={materials.body} castShadow>
            <boxGeometry args={[2.12, 2.18, 6.66]} />
          </mesh>
          {/* Lower Dark Transit Skirt */}
          <mesh position={[0, 0.64, 0]} material={materials.darkTrim}>
            <boxGeometry args={[2.14, 0.56, 6.68]} />
          </mesh>
          {/* Panoramic Side Window Band */}
          <mesh position={[0, 1.68, 0.1]} material={materials.glass}>
            <boxGeometry args={[2.15, 0.84, 5.95]} />
          </mesh>
          {/* Front Panoramic Windshield */}
          <mesh position={[0, 1.62, -3.32]} material={materials.glass}>
            <boxGeometry args={[1.94, 1.12, 0.1]} />
          </mesh>
          {/* Destination Route Display Strip */}
          <mesh position={[0, 2.34, -3.33]} material={materials.accentGlow}>
            <boxGeometry args={[1.45, 0.16, 0.08]} />
          </mesh>
          {/* Roof HVAC Pods */}
          <mesh position={[0, 2.6, -0.6]} material={materials.steel}>
            <boxGeometry args={[1.4, 0.2, 1.65]} />
          </mesh>
          <mesh position={[0, 2.6, 1.65]} material={materials.steel}>
            <boxGeometry args={[1.35, 0.18, 1.35]} />
          </mesh>
        </group>
      )}

      {chassis === 'coach-bus' && (
        <group>
          {/* Luxury Lower Luggage Deck */}
          <mesh position={[0, 0.84, 0]} material={materials.darkTrim} castShadow>
            <boxGeometry args={[2.14, 0.96, 6.96]} />
          </mesh>
          {/* Elevated Tourer Cabin */}
          <mesh position={[0, 2.02, 0]} material={materials.body} castShadow>
            <boxGeometry args={[2.12, 1.48, 6.92]} />
          </mesh>
          {/* Tinted Continuous Upper Windows */}
          <mesh position={[0, 2.08, 0.08]} material={materials.glass}>
            <boxGeometry args={[2.15, 0.86, 6.45]} />
          </mesh>
          {/* Dual Front Coach Windshields */}
          <mesh position={[0, 2.04, -3.45]} rotation={[0.1, 0, 0]} material={materials.glass}>
            <boxGeometry args={[1.98, 1.24, 0.12]} />
          </mesh>
          {/* Coach Trim Accent Bar */}
          <mesh position={[0, 1.34, 0]} material={materials.accentGlow}>
            <boxGeometry args={[2.16, 0.08, 6.8]} />
          </mesh>
        </group>
      )}

      {chassis === 'tractor' && (
        <group>
          {/* Long Heavy Nose Hood */}
          <mesh position={[0, 1.02, -1.92]} material={materials.body} castShadow>
            <boxGeometry args={[1.82, 0.96, 1.88]} />
          </mesh>
          <mesh position={[0, 0.98, -2.86]} material={materials.steel}>
            <boxGeometry args={[1.48, 0.82, 0.12]} />
          </mesh>
          {/* Sleeper Cab */}
          <mesh position={[0, 1.56, -0.18]} material={materials.body} castShadow>
            <boxGeometry args={[2.08, 1.88, 1.98]} />
          </mesh>
          <mesh position={[0, 1.72, -1.16]} material={materials.glass}>
            <boxGeometry args={[1.82, 0.56, 0.1]} />
          </mesh>
          {/* Aero Sleeper Roof */}
          <mesh position={[0, 2.66, 0.05]} rotation={[-0.22, 0, 0]} material={materials.body}>
            <boxGeometry args={[1.96, 0.48, 1.5]} />
          </mesh>
          {/* Twin Vertical Exhaust Stacks */}
          <mesh position={[-1.08, 1.88, 0.72]} material={materials.steel}>
            <cylinderGeometry args={[0.1, 0.1, 2.35, 12]} />
          </mesh>
          <mesh position={[1.08, 1.88, 0.72]} material={materials.steel}>
            <cylinderGeometry args={[0.1, 0.1, 2.35, 12]} />
          </mesh>
          {/* Rear Fifth-Wheel Chassis Frame & Tanks */}
          <mesh position={[0, 0.56, 1.76]} material={materials.darkTrim}>
            <boxGeometry args={[1.45, 0.34, 2.15]} />
          </mesh>
          <mesh position={[-0.95, 0.54, 0.4]} rotation={[Math.PI / 2, 0, 0]} material={materials.steel}>
            <cylinderGeometry args={[0.26, 0.26, 1.1, 14]} />
          </mesh>
          <mesh position={[0.95, 0.54, 0.4]} rotation={[Math.PI / 2, 0, 0]} material={materials.steel}>
            <cylinderGeometry args={[0.26, 0.26, 1.1, 14]} />
          </mesh>
        </group>
      )}

      {chassis === 'colossus' && (
        <group>
          {/* Armored Monolith Lower Hull */}
          <mesh position={[0, 0.96, 0]} material={materials.body} castShadow>
            <boxGeometry args={[2.22, 0.92, 6.32]} />
          </mesh>
          {/* Heavy Sloped Ram Nose */}
          <mesh position={[0, 0.72, -3.05]} rotation={[0.4, 0, 0]} material={materials.steel}>
            <boxGeometry args={[2.16, 0.62, 0.58]} />
          </mesh>
          {/* Armored Cockpit Bridge */}
          <mesh position={[0, 1.84, -0.78]} material={materials.body} castShadow>
            <boxGeometry args={[2.06, 0.96, 2.55]} />
          </mesh>
          <mesh position={[0, 1.86, -2.02]} material={materials.glass}>
            <boxGeometry args={[1.82, 0.44, 0.14]} />
          </mesh>
          {/* Heavy Equipment Cargo Module */}
          <mesh position={[0, 1.78, 1.72]} material={materials.steel} castShadow>
            <boxGeometry args={[2.16, 1.15, 2.48]} />
          </mesh>
          {/* Tactical Roof Light Bar */}
          <mesh position={[0, 2.38, -1.65]} material={materials.accentGlow}>
            <boxGeometry args={[1.64, 0.1, 0.18]} />
          </mesh>
        </group>
      )}

      {/* ================================================================ */}
      {/* TIER 04: PERFORMANCE CLASS                                       */}
      {/* ================================================================ */}

      {chassis === 'coupe' && (
        <group>
          <mesh position={[0, 0.48, 0.04]} material={materials.body} castShadow>
            <boxGeometry args={[1.82, 0.34, 4.2]} />
          </mesh>
          <mesh position={[0, 0.42, -1.68]} rotation={[0.14, 0, 0]} material={materials.body}>
            <boxGeometry args={[1.76, 0.24, 0.92]} />
          </mesh>
          <mesh position={[0, 0.8, 0.14]} material={materials.glass}>
            <boxGeometry args={[1.42, 0.36, 1.82]} />
          </mesh>
          <mesh position={[0, 0.78, 1.88]} material={materials.darkTrim}>
            <boxGeometry args={[1.64, 0.06, 0.26]} />
          </mesh>
        </group>
      )}

      {chassis === 'muscle' && (
        <group>
          {/* Broad Muscular Body */}
          <mesh position={[0, 0.52, 0]} material={materials.body} castShadow>
            <boxGeometry args={[1.9, 0.42, 4.3]} />
          </mesh>
          {/* Hood Supercharger Intake Scoop */}
          <mesh position={[0, 0.79, -1.16]} material={materials.steel}>
            <boxGeometry args={[0.62, 0.16, 0.96]} />
          </mesh>
          {/* Chopped Fastback Roof */}
          <mesh position={[0, 0.86, 0.28]} material={materials.body} castShadow>
            <boxGeometry args={[1.56, 0.34, 1.85]} />
          </mesh>
          <mesh position={[0, 0.85, 0.24]} material={materials.glass}>
            <boxGeometry args={[1.58, 0.24, 1.56]} />
          </mesh>
          {/* Ducktail Lip Spoiler */}
          <mesh position={[0, 0.8, 2.02]} rotation={[-0.35, 0, 0]} material={materials.darkTrim}>
            <boxGeometry args={[1.82, 0.18, 0.22]} />
          </mesh>
        </group>
      )}

      {chassis === 'drift' && (
        <group>
          <mesh position={[0, 0.46, 0]} material={materials.body} castShadow>
            <boxGeometry args={[1.92, 0.32, 4.24]} />
          </mesh>
          {/* Widebody Fender Flares */}
          <mesh position={[-0.98, 0.44, -1.25]} material={materials.darkTrim}>
            <boxGeometry args={[0.14, 0.28, 0.92]} />
          </mesh>
          <mesh position={[0.98, 0.44, -1.25]} material={materials.darkTrim}>
            <boxGeometry args={[0.14, 0.28, 0.92]} />
          </mesh>
          <mesh position={[-0.98, 0.44, 1.25]} material={materials.darkTrim}>
            <boxGeometry args={[0.14, 0.28, 0.92]} />
          </mesh>
          <mesh position={[0.98, 0.44, 1.25]} material={materials.darkTrim}>
            <boxGeometry args={[0.14, 0.28, 0.92]} />
          </mesh>
          <mesh position={[0, 0.78, 0.12]} material={materials.glass}>
            <boxGeometry args={[1.44, 0.34, 1.76]} />
          </mesh>
          {/* High-Mount Chassis Wing */}
          <mesh position={[-0.64, 0.82, 1.92]} material={materials.steel}>
            <boxGeometry args={[0.07, 0.42, 0.22]} />
          </mesh>
          <mesh position={[0.64, 0.82, 1.92]} material={materials.steel}>
            <boxGeometry args={[0.07, 0.42, 0.22]} />
          </mesh>
          <mesh position={[0, 1.06, 1.96]} material={materials.darkTrim}>
            <boxGeometry args={[1.92, 0.06, 0.36]} />
          </mesh>
        </group>
      )}

      {chassis === 'phantom' && (
        <group>
          <mesh position={[0, 0.5, 0]} material={materials.body} castShadow>
            <boxGeometry args={[1.9, 0.34, 4.3]} />
          </mesh>
          <mesh position={[0, 0.42, -1.82]} rotation={[0.15, 0, 0]} material={materials.body}>
            <boxGeometry args={[1.82, 0.22, 0.78]} />
          </mesh>
          <mesh position={[0, 0.8, 0.1]} material={materials.glass}>
            <boxGeometry args={[1.44, 0.32, 1.88]} />
          </mesh>
          {/* Active Split Rear Wing */}
          <mesh position={[0, 0.82, 1.96]} material={materials.darkTrim}>
            <boxGeometry args={[1.86, 0.06, 0.34]} />
          </mesh>
          <mesh position={[0, 0.86, 2.02]} material={materials.accentGlow}>
            <boxGeometry args={[1.7, 0.03, 0.06]} />
          </mesh>
        </group>
      )}

      {/* ================================================================ */}
      {/* TIER 05: SUPERCAR CLASS                                          */}
      {/* ================================================================ */}

      {chassis === 'supercar' && (
        <group>
          <mesh position={[0, 0.44, 0.04]} material={materials.body} castShadow>
            <boxGeometry args={[1.96, 0.3, 4.34]} />
          </mesh>
          {/* Sharp Carbon Front Splitter */}
          <mesh position={[0, 0.22, -2.08]} material={materials.darkTrim}>
            <boxGeometry args={[1.98, 0.08, 0.52]} />
          </mesh>
          <mesh position={[0, 0.38, -1.78]} rotation={[0.2, 0, 0]} material={materials.body}>
            <boxGeometry args={[1.84, 0.22, 0.92]} />
          </mesh>
          {/* Low Teardrop Canopy */}
          <mesh position={[0, 0.74, -0.04]} material={materials.glass}>
            <boxGeometry args={[1.38, 0.32, 1.9]} />
          </mesh>
          {/* Sculpted Side Intakes */}
          <mesh position={[-1.0, 0.48, 0.38]} material={materials.darkTrim}>
            <boxGeometry args={[0.14, 0.28, 1.4]} />
          </mesh>
          <mesh position={[1.0, 0.48, 0.38]} material={materials.darkTrim}>
            <boxGeometry args={[0.14, 0.28, 1.4]} />
          </mesh>
          {/* Carbon Swan-Neck Rear Wing */}
          <mesh position={[-0.58, 0.78, 1.88]} material={materials.steel}>
            <boxGeometry args={[0.06, 0.4, 0.2]} />
          </mesh>
          <mesh position={[0.58, 0.78, 1.88]} material={materials.steel}>
            <boxGeometry args={[0.06, 0.4, 0.2]} />
          </mesh>
          <mesh position={[0, 1.0, 1.94]} material={materials.darkTrim}>
            <boxGeometry args={[2.0, 0.06, 0.4]} />
          </mesh>
        </group>
      )}

      {/* ================================================================ */}
      {/* TIER 06: X-CLASS PROTOTYPES                                      */}
      {/* ================================================================ */}

      {chassis === 'vortex' && (
        <group>
          <mesh position={[0, 0.48, 0.06]} material={materials.body} castShadow>
            <boxGeometry args={[1.92, 0.32, 4.24]} />
          </mesh>
          <mesh position={[0, 0.4, -1.76]} rotation={[0.2, 0, 0]} material={materials.body}>
            <boxGeometry args={[1.8, 0.22, 0.94]} />
          </mesh>
          <mesh position={[0, 0.78, 0.1]} material={materials.glass}>
            <boxGeometry args={[1.34, 0.32, 1.96]} />
          </mesh>
          <mesh position={[-0.72, 0.84, 1.68]} material={materials.body}>
            <boxGeometry args={[0.08, 0.4, 0.88]} />
          </mesh>
          <mesh position={[0.72, 0.84, 1.68]} material={materials.body}>
            <boxGeometry args={[0.08, 0.4, 0.88]} />
          </mesh>
          <mesh position={[0, 1.04, 1.92]} material={materials.darkTrim}>
            <boxGeometry args={[1.84, 0.06, 0.38]} />
          </mesh>
          <mesh position={[0, 1.08, 2.02]} material={materials.accentGlow}>
            <boxGeometry args={[1.86, 0.03, 0.05]} />
          </mesh>
        </group>
      )}

      {chassis === 'prototype' && (
        <group>
          {/* Low-slung Experimental LMP-style Carbon Body */}
          <mesh position={[0, 0.44, 0.06]} material={materials.body} castShadow>
            <boxGeometry args={[2.0, 0.28, 4.5]} />
          </mesh>
          {/* Wide Front Aero Splitter & Wheel Pod Fenders */}
          <mesh position={[0, 0.24, -2.14]} material={materials.darkTrim}>
            <boxGeometry args={[2.02, 0.07, 0.54]} />
          </mesh>
          <mesh position={[-0.78, 0.54, -1.32]} material={materials.body}>
            <boxGeometry args={[0.46, 0.26, 1.56]} />
          </mesh>
          <mesh position={[0.78, 0.54, -1.32]} material={materials.body}>
            <boxGeometry args={[0.46, 0.26, 1.56]} />
          </mesh>
          {/* Jet Fighter Teardrop Canopy */}
          <mesh position={[0, 0.76, -0.1]} material={materials.glass}>
            <boxGeometry args={[1.18, 0.36, 1.96]} />
          </mesh>
          {/* Central Dorsal Shark Fin */}
          <mesh position={[0, 0.9, 1.15]} material={materials.darkTrim}>
            <boxGeometry args={[0.07, 0.46, 1.65]} />
          </mesh>
          {/* Full-Width Prototype Active Wing */}
          <mesh position={[-0.78, 0.88, 1.98]} material={materials.darkTrim}>
            <boxGeometry args={[0.08, 0.52, 0.28]} />
          </mesh>
          <mesh position={[0.78, 0.88, 1.98]} material={materials.darkTrim}>
            <boxGeometry args={[0.08, 0.52, 0.28]} />
          </mesh>
          <mesh position={[0, 1.14, 2.02]} material={materials.body}>
            <boxGeometry args={[2.08, 0.07, 0.44]} />
          </mesh>
          <mesh position={[0, 1.18, 2.16]} material={materials.accentGlow}>
            <boxGeometry args={[2.1, 0.03, 0.06]} />
          </mesh>
        </group>
      )}

      {/* Front Headlight Bar + Volumetric Cones */}
      <mesh position={[-layout.chassisW * 0.32, layout.headlightY, layout.headlightZ]} material={materials.headlight}>
        <boxGeometry args={[0.42, 0.09, 0.06]} />
      </mesh>
      <mesh position={[layout.chassisW * 0.32, layout.headlightY, layout.headlightZ]} material={materials.headlight}>
        <boxGeometry args={[0.42, 0.09, 0.06]} />
      </mesh>
      {(showHeadlightCones || headlightBoost) && !lockedSilhouette && (
        <>
          <mesh
            position={[-layout.chassisW * 0.32, layout.headlightY - 0.1, layout.headlightZ - 1.6]}
            rotation={[-Math.PI / 2 - 0.06, 0, 0]}
          >
            <coneGeometry args={[0.68, 3.2, 16, 1, true]} />
            <meshBasicMaterial
              color="#d8f6ff"
              transparent
              opacity={headlightBoost ? 0.2 : 0.09}
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
          <mesh
            position={[layout.chassisW * 0.32, layout.headlightY - 0.1, layout.headlightZ - 1.6]}
            rotation={[-Math.PI / 2 - 0.06, 0, 0]}
          >
            <coneGeometry args={[0.68, 3.2, 16, 1, true]} />
            <meshBasicMaterial
              color="#d8f6ff"
              transparent
              opacity={headlightBoost ? 0.2 : 0.09}
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </>
      )}

      {/* Rear Taillight Strip */}
      <mesh position={[0, layout.taillightY, layout.taillightZ]} material={materials.taillight}>
        <boxGeometry args={[layout.chassisW * 0.84, 0.09, 0.06]} />
      </mesh>

      {/* Exhaust Nozzles + Boost Flames (cleanly concealed in locked silhouette mode) */}
      {!lockedSilhouette &&
        [-layout.exhaustX, layout.exhaustX].map((exX, idx) => (
          <group key={exX} position={[exX, layout.exhaustY, layout.exhaustZ]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.darkTrim}>
              <cylinderGeometry args={[0.1, 0.12, 0.18, 12]} />
            </mesh>
            {!isHeavyCategory && (
              <mesh
                ref={idx === 0 ? flameLeftRef : flameRightRef}
                position={[0, 0, 0.34]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <coneGeometry args={[0.11, 0.82, 10]} />
                <meshBasicMaterial
                  color={isBoosting ? '#C9FF00' : colorVariant.accent}
                  transparent
                  opacity={isBoosting ? 0.85 : 0.32}
                />
              </mesh>
            )}
          </group>
        ))}

      {/* Dynamic 4-wheel or 6-wheel assembly */}
      {layout.wheels.map((pos, idx) => (
        <group
          key={idx}
          position={pos}
          ref={(el) => {
            wheelRefs.current[idx] = el;
          }}
        >
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.darkTrim}>
            <cylinderGeometry args={[layout.wheelRadius, layout.wheelRadius, layout.wheelWidth, 18]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.steel}>
            <cylinderGeometry
              args={[layout.wheelRadius * 0.62, layout.wheelRadius * 0.62, layout.wheelWidth + 0.02, 14]}
            />
          </mesh>
          {!lockedSilhouette && (
            <>
              <mesh rotation={[0, 0, Math.PI / 2]} material={materials.accentGlow}>
                <torusGeometry args={[layout.wheelRadius * 0.66, 0.034, 8, 20]} />
              </mesh>
              <mesh rotation={[0, 0, Math.PI / 2]} material={materials.headlight}>
                <cylinderGeometry
                  args={[layout.wheelRadius * 0.26, layout.wheelRadius * 0.26, layout.wheelWidth + 0.04, 12]}
                />
              </mesh>
            </>
          )}
        </group>
      ))}
    </group>
  );
}

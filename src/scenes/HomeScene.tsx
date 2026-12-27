import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CarModel } from '../cars/CarModel';
import { getCarById } from '../config/cars';
import { QUALITY_CONFIGS } from '../config/theme';
import { useProfileStore } from '../store/useProfileStore';
import { useSettingsStore } from '../store/useSettingsStore';
import {
  getBuildingWindowTexture,
  getCyberGridTexture,
  getParticleSpriteTexture,
} from '../utils/textures';
import { PostFX } from './PostFX';

interface HomeSceneProps {
  isLaunching?: boolean;
}

export function HomeScene({ isLaunching = false }: HomeSceneProps) {
  const { camera, size } = useThree();
  const selectedCarId = useProfileStore((s) => s.selectedCarId);
  const selectedColorByCar = useProfileStore((s) => s.selectedColorByCar);
  const resolvedQuality = useSettingsStore((s) => s.resolvedQuality);
  const qualityCfg = QUALITY_CONFIGS[resolvedQuality];

  const car = useMemo(() => getCarById(selectedCarId), [selectedCarId]);
  const colorVariant = car.colors[selectedColorByCar[car.id] ?? 0] ?? car.colors[0];

  const platformRef = useRef<THREE.Group | null>(null);
  const outerRingRef = useRef<THREE.Mesh | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  const beamLeftRef = useRef<THREE.Mesh | null>(null);
  const beamRightRef = useRef<THREE.Mesh | null>(null);

  const pointerTargetX = useRef(0);
  const pointerTargetY = useRef(0);
  const lastMouseMoveRef = useRef(0);
  const autoAngleRef = useRef(-0.62);
  const launchZoomRef = useRef(0);

  const gridTex = useMemo(() => getCyberGridTexture('#A855F7', '#00F5FF'), []);
  const buildingTex = useMemo(() => getBuildingWindowTexture('#A855F7', '#00F5FF'), []);
  const particleTex = useMemo(() => getParticleSpriteTexture(), []);

  // Distant skyscraper silhouettes in wide arc
  const skyline = useMemo(() => {
    const towers: { x: number; z: number; w: number; h: number; d: number }[] = [];
    for (let i = 0; i < 20; i++) {
      const t = (i / 19) * 2 - 1; // -1..1
      const angle = t * 1.15;
      const radius = 25 + (i % 3) * 6;
      towers.push({
        x: Math.sin(angle) * radius,
        z: -Math.cos(angle) * radius - 4,
        w: 3.8 + (i % 4) * 1.2,
        h: 10 + ((i * 7) % 18),
        d: 3.8 + (i % 3),
      });
    }
    return towers;
  }, []);

  const particleCount = Math.round(90 * qualityCfg.particleMultiplier);
  const particlePositions = useMemo(() => {
    const arr = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 22;
      arr[i * 3 + 1] = 0.4 + Math.random() * 8;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 18 - 3;
    }
    return arr;
  }, [particleCount]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointerTargetX.current = nx;
      pointerTargetY.current = ny;
      lastMouseMoveRef.current = performance.now();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const isDesktopSplit = size.width >= 1024;
  const platformX = isDesktopSplit ? 1.55 : 0;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const idleTime = performance.now() - lastMouseMoveRef.current;

    // Scroll cyber grid smoothly (accelerates during game-launch sequence)
    const gridSpeed = isLaunching ? 2.6 : 0.28;
    gridTex.offset.y -= dt * gridSpeed;

    // Interactive cursor rotation + slow idle auto-rotation
    if (platformRef.current) {
      if (isLaunching) {
        autoAngleRef.current += (-0.25 - autoAngleRef.current) * (1 - Math.exp(-4 * dt));
      } else if (idleTime > 2000) {
        autoAngleRef.current += dt * 0.22;
      } else {
        const target = -0.62 + pointerTargetX.current * 0.8;
        autoAngleRef.current += (target - autoAngleRef.current) * (1 - Math.exp(-4.5 * dt));
      }
      platformRef.current.rotation.y = autoAngleRef.current;
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z -= dt * (isLaunching ? 2.2 : 0.35);
    }

    // Parallax camera & cinematic launch dolly
    launchZoomRef.current += ((isLaunching ? 1 : 0) - launchZoomRef.current) * (1 - Math.exp(-4 * dt));
    const zoom = launchZoomRef.current;
    const parallaxX = isLaunching ? 0 : pointerTargetX.current * 0.25;
    const parallaxY = isLaunching ? 0 : pointerTargetY.current * -0.12;

    const extraLength = Math.max(0, car.collisionProfile.halfL - 2.2);
    const baseCamX = (isDesktopSplit ? 0.25 : 0) + parallaxX;
    const baseCamY = (isDesktopSplit ? 1.52 : 1.68) + extraLength * 0.34 + parallaxY - zoom * 0.22;
    const baseCamZ = (isDesktopSplit ? 5.15 : 5.75) + extraLength * 1.45 - zoom * 1.45;

    camera.position.x += (baseCamX - camera.position.x) * (1 - Math.exp(-6 * dt));
    camera.position.y += (baseCamY - camera.position.y) * (1 - Math.exp(-6 * dt));
    camera.position.z += (baseCamZ - camera.position.z) * (1 - Math.exp(-6 * dt));

    const lookX = isDesktopSplit ? 0.82 - zoom * 0.25 : 0;
    const lookY = isDesktopSplit ? 0.52 : 0.95 - zoom * 0.35;
    camera.lookAt(lookX, lookY, 0);

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = 40 + zoom * 8;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov += (targetFov - camera.fov) * (1 - Math.exp(-5 * dt));
        camera.updateProjectionMatrix();
      }
    }

    // Subtle sweeping background light beams
    const t = state.clock.elapsedTime;
    if (beamLeftRef.current) {
      beamLeftRef.current.rotation.z = 0.28 + Math.sin(t * 0.35) * 0.12;
    }
    if (beamRightRef.current) {
      beamRightRef.current.rotation.z = -0.3 + Math.cos(t * 0.3) * 0.12;
    }

    if (particlesRef.current) {
      particlesRef.current.rotation.y += dt * 0.025;
    }
  });

  return (
    <>
      <color attach="background" args={['#080811']} />
      <fog attach="fog" args={['#080811', 14, 44]} />

      {/* Cinematic Rim & Studio Lighting */}
      <ambientLight intensity={0.95} color="#cbd5e1" />
      <directionalLight position={[5, 10, 7]} intensity={2.1} color="#f8fafc" />
      <directionalLight position={[-7, 5, -5]} intensity={1.4} color="#00F5FF" />
      <spotLight
        position={[platformX, 7.5, 2.5]}
        angle={0.62}
        penumbra={0.85}
        intensity={2.8}
        color="#e0f7ff"
      />
      {/* Purple Underbody & Magenta Rim Accent */}
      <pointLight position={[platformX, 0.55, 0.4]} intensity={2.2} color="#A855F7" distance={9} />
      <pointLight position={[platformX + 2.2, 2.0, -3.5]} intensity={1.6} color="#FF00A8" distance={14} />

      {/* Animated Glowing Cyber Grid Highway Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -4]}>
        <planeGeometry args={[90, 90]} />
        <meshBasicMaterial map={gridTex} />
      </mesh>

      {/* Volumetric-Style Background Light Beams */}
      <mesh ref={beamLeftRef} position={[-10, 11, -22]}>
        <planeGeometry args={[2.6, 28]} />
        <meshBasicMaterial
          color="#00F5FF"
          transparent
          opacity={0.07}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={beamRightRef} position={[12, 11, -24]}>
        <planeGeometry args={[2.8, 28]} />
        <meshBasicMaterial
          color="#A855F7"
          transparent
          opacity={0.08}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Distant Futuristic Skyline Silhouettes */}
      {skyline.map((b, idx) => (
        <mesh key={idx} position={[b.x, b.h / 2 - 0.1, b.z]}>
          <boxGeometry args={[b.w, b.h, b.d]} />
          <meshStandardMaterial
            map={buildingTex}
            emissive="#ffffff"
            emissiveMap={buildingTex}
            emissiveIntensity={0.42}
            roughness={0.55}
          />
        </mesh>
      ))}

      {/* Glowing Futuristic Circular Platform + Prominent Vehicle */}
      <group ref={platformRef} position={[platformX, 0, 0]}>
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[2.95, 3.2, 0.1, 64]} />
          <meshStandardMaterial color="#0f1020" metalness={0.82} roughness={0.22} />
        </mesh>
        {/* Inner Cyan Energy Ring */}
        <mesh position={[0, 0.085, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.76, 2.86, 64]} />
          <meshBasicMaterial color="#00F5FF" transparent opacity={isLaunching ? 1.0 : 0.85} />
        </mesh>
        {/* Outer Segmented Rotating Purple Ring */}
        <mesh ref={outerRingRef} position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.04, 3.16, 24]} />
          <meshBasicMaterial
            color={isLaunching ? '#FF00A8' : '#A855F7'}
            transparent
            opacity={isLaunching ? 0.95 : 0.7}
            wireframe
          />
        </mesh>
        <group position={[0, 0.08, 0]}>
          <CarModel
            chassis={car.chassis}
            colorVariant={colorVariant}
            wheelSpeed={isLaunching ? 16 : 2.6}
            isBoosting={isLaunching}
            headlightBoost={isLaunching}
            showHeadlightCones
            showUnderglow
          />
        </group>
      </group>

      {/* Floating Technological Particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={particlePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          map={particleTex}
          size={0.16}
          color="#00F5FF"
          transparent
          opacity={0.65}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <PostFX boostFactor={isLaunching ? 0.55 : 0.14} />
    </>
  );
}

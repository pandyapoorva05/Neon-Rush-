import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { audioManager } from '../audio/AudioManager';
import { CarModel } from '../cars/CarModel';
import { getCarById } from '../config/cars';
import { getTrackById } from '../config/tracks';
import { getUltiById, UltiConfig } from '../config/ultis';
import {
  ORB_POOL_SIZE,
  PARTICLE_POOL_SIZE,
  TRAFFIC_POOL_SIZE,
  WORLD_TO_KMH,
} from '../game/constants';
import { evaluateCollisions } from '../game/collision';
import { liveInputState, resetInputState } from '../game/input';
import { notificationManager } from '../game/notifications';
import { OrbManager } from '../game/orbs';
import { createInitialPlayerState, DIFFICULTY_STAGES, stepPlayerPhysics } from '../game/physics';
import { calculateCreditsEarned, stepScoring } from '../game/scoring';
import { computeDifficulty, TrafficManager } from '../game/traffic';
import { TrafficKind } from '../game/types';
import { useGameStore } from '../store/useGameStore';
import { useProfileStore } from '../store/useProfileStore';
import { PostFX } from './PostFX';
import { TrackEnvironment } from './tracks/TrackEnvironment';

interface ParticleSlot {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  scale: number;
}

const SHARED_TRAFFIC_MAT_DARK = new THREE.MeshStandardMaterial({
  color: '#00d4ff',
  emissive: '#3b82f6',
  emissiveIntensity: 0.45,
  metalness: 0.35,
  roughness: 0.25,
});
const SHARED_TRAFFIC_MAT_GLASS = new THREE.MeshStandardMaterial({
  color: '#08142b',
  emissive: '#00F5FF',
  emissiveIntensity: 0.38,
  metalness: 0.85,
  roughness: 0.1,
});
const SHARED_BARRIER_MAT = new THREE.MeshStandardMaterial({
  color: '#1b0b18',
  metalness: 0.5,
  roughness: 0.4,
});
const SHARED_HAZARD_GLOW = new THREE.MeshBasicMaterial({ color: '#FF3131' });
const SHARED_LASER_BAR_GLOW = new THREE.MeshBasicMaterial({ color: '#FF00A8' });

const SHARED_ORB_ENERGY_MAT = new THREE.MeshBasicMaterial({ color: '#00d4ff' });
const SHARED_ORB_CREDIT_MAT = new THREE.MeshBasicMaterial({ color: '#fbbf24' });

const ACCENT_MAT_CACHE = new Map<string, THREE.MeshBasicMaterial>();
function getAccentMat(color: string): THREE.MeshBasicMaterial {
  let mat = ACCENT_MAT_CACHE.get(color);
  if (!mat) {
    mat = new THREE.MeshBasicMaterial({ color });
    ACCENT_MAT_CACHE.set(color, mat);
  }
  return mat;
}

function TrafficVehicleMesh({ kind, color }: { kind: TrafficKind; color: string }) {
  const accentMat = getAccentMat(color);

  if (kind === 'barrier') {
    return (
      <group>
        {/* Left & Right Digital Pylons */}
        <mesh position={[-0.95, 0.55, 0]} material={SHARED_BARRIER_MAT}>
          <boxGeometry args={[0.28, 1.1, 0.55]} />
        </mesh>
        <mesh position={[0.95, 0.55, 0]} material={SHARED_BARRIER_MAT}>
          <boxGeometry args={[0.28, 1.1, 0.55]} />
        </mesh>
        {/* Laser Barrier Energy Beams */}
        <mesh position={[0, 0.42, 0]} material={SHARED_LASER_BAR_GLOW}>
          <boxGeometry args={[1.85, 0.14, 0.16]} />
        </mesh>
        <mesh position={[0, 0.78, 0]} material={SHARED_HAZARD_GLOW}>
          <boxGeometry args={[1.95, 0.18, 0.18]} />
        </mesh>
        {/* Top Warning Beacons */}
        <mesh position={[-0.95, 1.18, 0]} material={SHARED_HAZARD_GLOW}>
          <boxGeometry args={[0.24, 0.16, 0.24]} />
        </mesh>
        <mesh position={[0.95, 1.18, 0]} material={SHARED_HAZARD_GLOW}>
          <boxGeometry args={[0.24, 0.16, 0.24]} />
        </mesh>
      </group>
    );
  }

  if (kind === 'cybervan') {
    return (
      <group>
        <mesh position={[0, 0.88, 0]} material={SHARED_TRAFFIC_MAT_DARK}>
          <boxGeometry args={[1.95, 1.25, 5.1]} />
        </mesh>
        <mesh position={[0, 1.1, -1.6]} material={SHARED_TRAFFIC_MAT_GLASS}>
          <boxGeometry args={[1.76, 0.6, 1.3]} />
        </mesh>
        <mesh position={[0, 0.55, 2.57]} material={SHARED_HAZARD_GLOW}>
          <boxGeometry args={[1.7, 0.16, 0.06]} />
        </mesh>
        <mesh position={[0, 0.42, -2.57]} material={accentMat}>
          <boxGeometry args={[1.68, 0.14, 0.06]} />
        </mesh>
        <mesh position={[-0.99, 0.42, 0]} material={accentMat}>
          <boxGeometry args={[0.06, 0.1, 4.8]} />
        </mesh>
        <mesh position={[0.99, 0.42, 0]} material={accentMat}>
          <boxGeometry args={[0.06, 0.1, 4.8]} />
        </mesh>
        <mesh position={[0, 1.54, 0]} material={accentMat}>
          <boxGeometry args={[1.65, 0.05, 4.5]} />
        </mesh>
      </group>
    );
  }

  const isInterceptor = kind === 'interceptor';
  return (
    <group>
      <mesh position={[0, 0.52, 0]} material={SHARED_TRAFFIC_MAT_DARK}>
        <boxGeometry args={[1.78, isInterceptor ? 0.38 : 0.46, 3.95]} />
      </mesh>
      <mesh position={[0, 0.85, 0.1]} material={SHARED_TRAFFIC_MAT_GLASS}>
        <boxGeometry args={[1.38, 0.34, 1.85]} />
      </mesh>
      <mesh position={[0, 0.58, 1.99]} material={SHARED_HAZARD_GLOW}>
        <boxGeometry args={[1.55, 0.1, 0.05]} />
      </mesh>
      <mesh position={[0, 0.45, -1.99]} material={accentMat}>
        <boxGeometry args={[1.5, 0.09, 0.05]} />
      </mesh>
      <mesh position={[-0.91, 0.4, 0]} material={accentMat}>
        <boxGeometry args={[0.055, 0.075, 3.65]} />
      </mesh>
      <mesh position={[0.91, 0.4, 0]} material={accentMat}>
        <boxGeometry args={[0.055, 0.075, 3.65]} />
      </mesh>
      {isInterceptor && (
        <mesh position={[0, 0.94, 1.75]} material={accentMat}>
          <boxGeometry args={[1.76, 0.07, 0.32]} />
        </mesh>
      )}
    </group>
  );
}

export function GameScene() {
  const { camera } = useThree();

  const runNonce = useGameStore((s) => s.runNonce);
  const gamePhase = useGameStore((s) => s.gamePhase);
  const ultiActivateTriggerNonce = useGameStore((s) => s.ultiActivateTriggerNonce);
  const setGamePhase = useGameStore((s) => s.setGamePhase);
  const setCountdownText = useGameStore((s) => s.setCountdownText);
  const updateHud = useGameStore((s) => s.updateHud);
  const triggerNearMissToast = useGameStore((s) => s.triggerNearMissToast);
  const triggerUltiToast = useGameStore((s) => s.triggerUltiToast);
  const triggerStageTransition = useGameStore((s) => s.triggerStageTransition);
  const finishGame = useGameStore((s) => s.finishGame);

  const selectedCarId = useProfileStore((s) => s.selectedCarId);
  const selectedColorByCar = useProfileStore((s) => s.selectedColorByCar);
  const selectedTrackId = useProfileStore((s) => s.selectedTrackId);
  const selectedUltiId = useProfileStore((s) => s.selectedUltiId);
  const recordRunResult = useProfileStore((s) => s.recordRunResult);

  const car = useMemo(() => getCarById(selectedCarId), [selectedCarId]);
  const colorIdx = selectedColorByCar[car.id] ?? 0;
  const colorVariant = car.colors[colorIdx] ?? car.colors[0];
  const track = useMemo(() => getTrackById(selectedTrackId), [selectedTrackId]);
  const equippedUlti = useMemo(() => getUltiById(selectedUltiId), [selectedUltiId]);

  const playerGroupRef = useRef<THREE.Group | null>(null);
  const ultiAuraGroupRef = useRef<THREE.Group | null>(null);
  const ultiRingRef = useRef<THREE.Mesh | null>(null);
  const ultiDomeRef = useRef<THREE.Mesh | null>(null);

  const playerSimRef = useRef(createInitialPlayerState(car.physics));
  const speedRef = useRef<number>(0);
  const worldSpeedRef = useRef<number>(0);
  const pausedRef = useRef<boolean>(false);

  const trafficManagerRef = useRef(new TrafficManager());
  const trafficGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const [trafficVisualVersion, setTrafficVisualVersion] = useState(0);

  const orbManagerRef = useRef(new OrbManager());
  const orbGroupRefs = useRef<(THREE.Group | null)[]>([]);

  const particleMeshRef = useRef<THREE.InstancedMesh | null>(null);
  const particleSlots = useRef<ParticleSlot[]>(
    Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 1,
      scale: 0.1,
    }))
  );
  const dummyObj = useMemo(() => new THREE.Object3D(), []);

  const countdownTimerRef = useRef(3.0);
  const lastCountdownStepRef = useRef(4);
  const crashTimerRef = useRef(0);
  const hudSyncTimerRef = useRef(0);
  const lastTriggerNonceRef = useRef(ultiActivateTriggerNonce);
  const wasUltiReadyRef = useRef(false);
  const previousStageRef = useRef<number | null>(null);
  const carRef = useRef(car);
  carRef.current = car;
  const cameraRef = useRef(camera);
  cameraRef.current = camera;

  const [fxBoost, setFxBoost] = useState(0);
  const [fxCrash, setFxCrash] = useState(0);
  const [carVisualBoost, setCarVisualBoost] = useState(false);
  const [particleColor, setParticleColor] = useState('#00F5FF');
  const [activeUltiColor, setActiveUltiColor] = useState<string | null>(null);
  const [fxGlitch, setFxGlitch] = useState(0);

  // Reset entire simulation strictly when runNonce changes (prevents StrictMode/ref resets mid-run)
  useEffect(() => {
    resetInputState();
    notificationManager.reset(`run-${runNonce}`);
    playerSimRef.current = createInitialPlayerState(carRef.current.physics);
    speedRef.current = 0;
    worldSpeedRef.current = 0;
    trafficManagerRef.current.reset();
    orbManagerRef.current.reset();
    countdownTimerRef.current = 3.0;
    lastCountdownStepRef.current = 4;
    crashTimerRef.current = 0;
    hudSyncTimerRef.current = 0;
    wasUltiReadyRef.current = false;
    previousStageRef.current = null;
    lastTriggerNonceRef.current = useGameStore.getState().ultiActivateTriggerNonce;

    setFxBoost(0);
    setFxCrash(0);
    setFxGlitch(0);
    setCarVisualBoost(false);
    setParticleColor('#00F5FF');
    setActiveUltiColor(null);
    setTrafficVisualVersion((v) => v + 1);

    for (const p of particleSlots.current) p.active = false;
    audioManager.setRaceActive(true);
    setCountdownText('3');

    const cam = cameraRef.current;
    cam.position.set(1.1, 3.3, 7.6);
    cam.lookAt(1.6, 1.0, -14);
    if (cam instanceof THREE.PerspectiveCamera) {
      cam.fov = 62;
      cam.updateProjectionMatrix();
    }

    return () => {
      audioManager.setRaceActive(false);
      notificationManager.reset(`cleanup-${runNonce}`);
    };
  }, [runNonce, setCountdownText]);

  // Sync paused state
  useEffect(() => {
    pausedRef.current = gamePhase === 'paused';
    if (gamePhase === 'paused') {
      audioManager.updateEngine(0, false, false);
    }
  }, [gamePhase]);

  const spawnParticle = (
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    maxLife: number,
    scale: number
  ) => {
    const slot = particleSlots.current.find((p) => !p.active);
    if (!slot) return;
    slot.active = true;
    slot.x = x;
    slot.y = y;
    slot.z = z;
    slot.vx = vx;
    slot.vy = vy;
    slot.vz = vz;
    slot.life = maxLife;
    slot.maxLife = maxLife;
    slot.scale = scale;
  };

  useFrame((state, delta) => {
    const phase = useGameStore.getState().gamePhase;
    if (phase === 'paused' || phase === 'gameover' || phase === 'idle') {
      return;
    }

    const dt = Math.min(delta, 0.05);
    const player = playerSimRef.current;

    // 1. COUNTDOWN PHASE (3 - 2 - 1 - GO!)
    if (phase === 'countdown') {
      countdownTimerRef.current -= dt;
      const ceilVal = Math.ceil(countdownTimerRef.current);

      if (ceilVal !== lastCountdownStepRef.current && ceilVal >= 1 && ceilVal <= 3) {
        lastCountdownStepRef.current = ceilVal;
        setCountdownText(String(ceilVal));
        audioManager.playCountdown(false);
      }

      speedRef.current = 6;
      worldSpeedRef.current = 6;
      audioManager.updateEngine(0.18, false, true);
      if (playerGroupRef.current) {
        playerGroupRef.current.position.set(player.x, 0, 0);
        playerGroupRef.current.rotation.set(0, 0, 0);
      }

      if (countdownTimerRef.current <= 0) {
        setCountdownText('GO!');
        audioManager.playCountdown(true);
        setGamePhase('playing');
      }
      return;
    }

    // 2. CRASHING SLOW-MO TRANSITION
    if (phase === 'crashing') {
      crashTimerRef.current += dt;
      const slowDt = dt * 0.25;
      player.speed = Math.max(0, player.speed - 55 * slowDt);
      speedRef.current = player.speed;
      worldSpeedRef.current = player.speed;
      audioManager.updateEngine(0, false, false);

      if (particleMeshRef.current) {
        for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
          const p = particleSlots.current[i];
          if (!p.active) {
            dummyObj.scale.set(0, 0, 0);
            dummyObj.updateMatrix();
            particleMeshRef.current.setMatrixAt(i, dummyObj.matrix);
            continue;
          }
          p.life -= dt;
          if (p.life <= 0) {
            p.active = false;
            dummyObj.scale.set(0, 0, 0);
          } else {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.z += p.vz * dt;
            p.vy -= 14 * dt;
            const s = p.scale * (p.life / p.maxLife);
            dummyObj.position.set(p.x, Math.max(0.05, p.y), p.z);
            dummyObj.scale.set(s, s, s);
          }
          dummyObj.updateMatrix();
          particleMeshRef.current.setMatrixAt(i, dummyObj.matrix);
        }
        particleMeshRef.current.instanceMatrix.needsUpdate = true;
      }

      const shakeDecay = Math.max(0, 1 - crashTimerRef.current * 1.4);
      const sx = (Math.random() - 0.5) * 0.55 * shakeDecay;
      const sy = (Math.random() - 0.5) * 0.45 * shakeDecay;
      camera.position.x += (player.x * 0.8 + sx - camera.position.x) * (1 - Math.exp(-3 * dt));
      camera.position.y += (5.4 + sy - camera.position.y) * (1 - Math.exp(-2.8 * dt));
      camera.position.z += (13.2 - camera.position.z) * (1 - Math.exp(-2.8 * dt));
      camera.lookAt(player.x, 0.7, -4);

      if (playerGroupRef.current) {
        playerGroupRef.current.rotation.y += 1.4 * slowDt;
        playerGroupRef.current.rotation.z += 0.5 * slowDt;
      }

      if (crashTimerRef.current >= 1.25) {
        const finalScore = Math.round(player.score);
        const finalDist = Math.round(player.distance);
        const maxSpeedKmh = Math.round(player.maxSpeedReached * WORLD_TO_KMH);
        const creditsEarned = calculateCreditsEarned(
          finalScore,
          finalDist,
          player.bonusCreditsAccum
        );
        const runId = `run-${runNonce}`;
        const {
          isNewRecord,
          previousBest,
          careerPointsEarned,
          totalCareerPoints,
          newlyUnlockedCarIds,
        } = recordRunResult({
          runId,
          score: finalScore,
          distance: finalDist,
          maxSpeedKmh,
          creditsEarned,
          trackId: track.id,
          carId: car.id,
        });

        audioManager.playGameOver();
        finishGame({
          runId,
          finalScore,
          distance: finalDist,
          survivalTimeSec: Math.round(player.elapsedTime),
          maxSpeedKmh,
          bestScore: Math.max(previousBest, finalScore),
          creditsEarned,
          careerPointsEarned,
          totalCareerPoints,
          newlyUnlockedCarIds,
          nearMissCount: player.nearMissCount,
          highestDifficultyStage: DIFFICULTY_STAGES[player.highestStageIndex]?.name ?? 'ROOKIE',
          ultisUsed: [...player.ultisUsed],
          isNewRecord,
        });
      }
      return;
    }

    // 3. ACTIVE PLAYING LOOP
    player.elapsedTime += dt;

    // Check Ulti manual activation (keyboard [E]/[Shift] or HUD/Touch button)
    const storeTriggerNonce = useGameStore.getState().ultiActivateTriggerNonce;
    const requestedActivation =
      liveInputState.ulti || storeTriggerNonce !== lastTriggerNonceRef.current;
    lastTriggerNonceRef.current = storeTriggerNonce;
    liveInputState.ulti = false;

    if (
      requestedActivation &&
      player.ultiActiveId === null &&
      player.ultiEnergy >= equippedUlti.energyCost
    ) {
      player.ultiEnergy = Math.max(0, player.ultiEnergy - equippedUlti.energyCost);
      player.ultiActiveId = equippedUlti.id;
      player.ultiDurationSec = equippedUlti.durationSec;
      player.ultiRemainingSec = equippedUlti.durationSec;
      if (!player.ultisUsed.includes(equippedUlti.name)) {
        player.ultisUsed.push(equippedUlti.name);
      }
      wasUltiReadyRef.current = false;

      audioManager.playUltiActivate();
      triggerUltiToast(
        `${equippedUlti.name} ACTIVATED`,
        equippedUlti.color,
        `ulti-activate:${player.ultisUsed.length}`
      );
      setActiveUltiColor(equippedUlti.color);
      setParticleColor(equippedUlti.color);
      setFxGlitch(equippedUlti.glitchEffect ? 1 : 0);

      // Activation burst particles
      for (let k = 0; k < 28; k++) {
        const ang = (k / 28) * Math.PI * 2;
        spawnParticle(
          player.x + Math.cos(ang) * 0.9,
          0.55,
          Math.sin(ang) * 1.4,
          Math.cos(ang) * 9,
          2 + Math.random() * 4,
          Math.sin(ang) * 9,
          0.5,
          0.16
        );
      }
    }

    // Step active Ulti countdown & expire cleanly
    let activeUlti: UltiConfig | null = player.ultiActiveId
      ? getUltiById(player.ultiActiveId)
      : null;

    if (activeUlti) {
      player.ultiRemainingSec -= dt;
      if (player.ultiRemainingSec <= 0) {
        const expiredName = activeUlti.shortName;
        player.ultiActiveId = null;
        player.ultiRemainingSec = 0;
        player.ultiDurationSec = 0;
        activeUlti = null;
        audioManager.playUltiExpire();
        triggerUltiToast(
          `${expiredName} EXPIRED`,
          '#94a3b8',
          `ulti-expire:${player.ultisUsed.length}`
        );
        setActiveUltiColor(null);
        setFxGlitch(0);
        setParticleColor('#00F5FF');
      }
    }

    const difficulty = computeDifficulty(
      player.elapsedTime,
      player.distance,
      track.trafficBaseMultiplier
    );

    if (difficulty.stageIndex !== previousStageRef.current) {
      previousStageRef.current = difficulty.stageIndex;
      player.highestStageIndex = Math.max(player.highestStageIndex, difficulty.stageIndex);
      if (difficulty.stageIndex > 0) {
        audioManager.playStageUp();
      }
      triggerStageTransition(difficulty.stageIndex, difficulty.stageName);
    }
    audioManager.setIntensity(difficulty.progress);

    const ultiSpeedMult = activeUlti?.speedBoostMultiplier ?? 1;
    const ultiScoreMult = activeUlti?.scoreMultiplier ?? 1;
    const slowWorldFactor = activeUlti?.slowWorldFactor ?? 1;
    const freezeTraffic = false;

    stepPlayerPhysics(
      player,
      liveInputState,
      car.physics,
      difficulty.progress,
      dt,
      ultiSpeedMult,
      car.collisionProfile.halfW
    );
    speedRef.current = player.speed;
    worldSpeedRef.current = player.speed * slowWorldFactor;

    // Detect nitro trigger edge
    if (player.isBoosting && !player.wasBoosting) {
      audioManager.playNitroWhoosh();
      setCarVisualBoost(true);
      setFxBoost(1);
    } else if (!player.isBoosting && player.wasBoosting) {
      setCarVisualBoost(false);
      setFxBoost(0);
    }
    player.wasBoosting = player.isBoosting;

    // Step traffic & evaluate collisions (with God / Rage / Time Freeze / Slow-Mo modifiers)
    const tm = trafficManagerRef.current;
    tm.step(player.speed, difficulty, dt, {
      freezeTraffic,
      slowWorldFactor,
    });

    const collision = evaluateCollisions(player, tm.entities, {
      invincible: activeUlti?.invincible ?? false,
      rageDestroy: false,
      collisionProfile: {
        halfW: car.collisionProfile.halfW,
        halfL: car.collisionProfile.halfL,
        grazeForgiveness: car.physics.grazeForgiveness,
      },
    });

    // Sync traffic visual meshes directly via refs
    for (let i = 0; i < TRAFFIC_POOL_SIZE; i++) {
      const entity = tm.entities[i];
      const grp = trafficGroupRefs.current[i];
      if (!grp) continue;
      grp.visible = entity.active;
      if (entity.active) {
        grp.position.set(entity.x, 0, entity.z);
      }
    }

    // Step Collectible Reward Orbs (Magnet Mode pulls nearby orbs!)
    const om = orbManagerRef.current;
    const orbPickup = om.step(
      player.x,
      player.speed,
      tm.entities,
      dt,
      activeUlti?.magnetPull ?? false,
      freezeTraffic,
      slowWorldFactor
    );

    for (let i = 0; i < ORB_POOL_SIZE; i++) {
      const orb = om.orbs[i];
      const grp = orbGroupRefs.current[i];
      if (!grp) continue;
      grp.visible = orb.active;
      if (orb.active) {
        grp.position.set(orb.x, 0.72 + Math.sin(orb.phase) * 0.16, orb.z);
        grp.rotation.y = orb.phase;
      }
    }

    if (orbPickup.collectedCount > 0) {
      player.orbsCollected += orbPickup.collectedCount;
      player.score += orbPickup.scoreGain * ultiScoreMult;
      player.bonusCreditsAccum += orbPickup.creditsGain;
      player.nitro = Math.min(car.physics.nitroCapacity, player.nitro + orbPickup.nitroGain);
      if (!activeUlti) {
        player.ultiEnergy = Math.min(
          100,
          player.ultiEnergy + orbPickup.energyGain * car.physics.overdriveChargeMultiplier
        );
      }
      audioManager.playOrbCollect();
    }

    // Rage Mode smash feedback
    if (collision.destroyedEntities.length > 0) {
      audioManager.playRageSmash();
      const smashScore = Math.round(350 * collision.destroyedEntities.length * ultiScoreMult);
      player.score += smashScore;
      player.nitro = Math.min(car.physics.nitroCapacity, player.nitro + 8);
      triggerUltiToast(`SMASH +${smashScore}`, '#ef4444');
      for (const d of collision.destroyedEntities) {
        for (let k = 0; k < 22; k++) {
          spawnParticle(
            d.x + (Math.random() - 0.5) * 1.4,
            0.7 + Math.random() * 0.6,
            d.z,
            (Math.random() - 0.5) * 15,
            3 + Math.random() * 8,
            (Math.random() - 0.5) * 14,
            0.55,
            0.2
          );
        }
      }
    }

    if (collision.shieldDeflected) {
      audioManager.playNearMiss();
      for (let k = 0; k < 12; k++) {
        spawnParticle(
          player.x + (Math.random() - 0.5) * 1.6,
          0.7,
          -1.2,
          (Math.random() - 0.5) * 10,
          2 + Math.random() * 5,
          (Math.random() - 0.5) * 8,
          0.4,
          0.14
        );
      }
    }

    // Near-miss bonus & nitro recharge
    if (collision.nearMissCountThisStep > 0) {
      player.nitro = Math.min(
        car.physics.nitroCapacity,
        player.nitro + collision.nearMissCountThisStep * 14
      );
      audioManager.playNearMiss();
    }

    const { nearMissBonusAwarded, pointsEarnedThisStep } = stepScoring(
      player,
      track.scoreMultiplier,
      difficulty.level,
      collision.nearMissCountThisStep,
      dt,
      ultiScoreMult
    );
    if (nearMissBonusAwarded > 0) {
      triggerNearMissToast(nearMissBonusAwarded);
    }

    // Charge Ulti Energy through gameplay, points, near-misses & distance objectives
    if (!activeUlti) {
      const passiveCharge = 2.2 * dt;
      const scoreCharge = pointsEarnedThisStep * 0.015;
      const nearMissCharge = collision.nearMissCountThisStep * 8;
      let objectiveCharge = 0;

      if (player.distance >= player.nextObjectiveDistance) {
        objectiveCharge = 15;
        const completedMilestone = player.nextObjectiveDistance;
        player.nextObjectiveDistance += 400;
        triggerUltiToast('OBJECTIVE +15% ULTI', '#38bdf8', `objective-${completedMilestone}`);
      }

      const rawGain = passiveCharge + scoreCharge + nearMissCharge + objectiveCharge;
      player.ultiEnergy = Math.min(
        100,
        player.ultiEnergy + rawGain * car.physics.overdriveChargeMultiplier
      );

      const isNowReady = player.ultiEnergy >= equippedUlti.energyCost;
      if (isNowReady && !wasUltiReadyRef.current) {
        wasUltiReadyRef.current = true;
        audioManager.playOrbCollect();
      }
    }

    // Handle crash!
    if (collision.crashed) {
      audioManager.playCrash();
      setFxCrash(1);
      setFxBoost(0);
      setCarVisualBoost(false);
      setParticleColor('#ff6b35');
      setActiveUltiColor(null);
      crashTimerRef.current = 0;
      for (let k = 0; k < 55; k++) {
        spawnParticle(
          player.x + (Math.random() - 0.5) * 1.4,
          0.6 + Math.random() * 0.6,
          -1.2,
          (Math.random() - 0.5) * 16,
          3 + Math.random() * 9,
          (Math.random() - 0.5) * 16,
          0.65 + Math.random() * 0.5,
          0.18 + Math.random() * 0.16
        );
      }
      setGamePhase('crashing');
      return;
    }

    // Player Car Transform & Ulti Aura animation
    if (playerGroupRef.current) {
      playerGroupRef.current.position.set(player.x, 0, 0);
      playerGroupRef.current.rotation.set(player.pitch, player.yaw, player.roll);
    }

    if (ultiAuraGroupRef.current) {
      ultiAuraGroupRef.current.visible = activeUlti !== null;
      if (activeUlti) {
        const pulse = 1 + Math.sin(state.clock.elapsedTime * 10) * 0.04;
        ultiAuraGroupRef.current.scale.set(pulse, pulse, pulse);
        if (ultiRingRef.current) {
          ultiRingRef.current.rotation.z += dt * 2.8;
        }
        if (ultiDomeRef.current) {
          ultiDomeRef.current.rotation.y -= dt * 1.6;
        }
      }
    }

    // Spawn nitro / Ulti trail particles (intensity grows smoothly with difficulty & speed)
    const isFlashTrail = activeUlti?.id === 'flash' || activeUlti?.id === 'system-overdrive';
    const trailChance = 0.25 + difficulty.progress * 0.7;
    if (player.isBoosting || activeUlti || Math.random() < trailChance) {
      const count = player.isBoosting || isFlashTrail ? 2 : 1;
      for (let c = 0; c < count; c++) {
        const side = c % 2 === 0 ? -0.44 : 0.44;
        spawnParticle(
          player.x + side + (Math.random() - 0.5) * (activeUlti ? 0.45 : 0.14),
          0.36 + (Math.random() - 0.5) * 0.12,
          2.3,
          (Math.random() - 0.5) * (activeUlti ? 2.6 : 1.2),
          (Math.random() - 0.5) * 0.8,
          player.speed * 0.45 + 8,
          (player.isBoosting || isFlashTrail ? 0.4 : 0.22) + difficulty.progress * 0.12,
          (player.isBoosting || isFlashTrail ? 0.18 : 0.08) + difficulty.progress * 0.05
        );
      }
    }

    // Update particle instanced mesh
    if (particleMeshRef.current) {
      for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
        const p = particleSlots.current[i];
        if (!p.active) {
          dummyObj.scale.set(0, 0, 0);
          dummyObj.updateMatrix();
          particleMeshRef.current.setMatrixAt(i, dummyObj.matrix);
          continue;
        }
        p.life -= dt;
        if (p.life <= 0) {
          p.active = false;
          dummyObj.scale.set(0, 0, 0);
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;
          const s = p.scale * (p.life / p.maxLife);
          dummyObj.position.set(p.x, p.y, p.z);
          dummyObj.scale.set(s, s, s * 2.2);
        }
        dummyObj.updateMatrix();
        particleMeshRef.current.setMatrixAt(i, dummyObj.matrix);
      }
      particleMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Audio engine modulation
    const speedRatio = player.speed / car.physics.maxSpeedUnits;
    audioManager.updateEngine(speedRatio, player.isBoosting || isFlashTrail, true);

    // Chase Camera with lateral lag, speed FOV, and subtle high-speed shake
    const targetCamX = player.x * 0.72;
    const speedNorm = Math.max(0, Math.min(1.25, (player.speed - 16) / 76));
    const shakeAmp =
      (speedNorm > 0.65 ? (speedNorm - 0.65) * 0.09 : 0) +
      (player.isBoosting || isFlashTrail ? 0.05 : 0);
    const t = state.clock.elapsedTime;
    const shakeX = Math.sin(t * 52) * shakeAmp;
    const shakeY = Math.cos(t * 63) * shakeAmp * 0.7;

    const extraLengthOffset = Math.max(0, car.collisionProfile.halfL - 2.2);
    camera.position.x += (targetCamX - camera.position.x) * (1 - Math.exp(-8.5 * dt)) + shakeX;
    camera.position.y +=
      (3.15 +
        extraLengthOffset * 0.38 -
        (player.isBoosting || isFlashTrail ? 0.16 : 0) -
        camera.position.y) *
        (1 - Math.exp(-6 * dt)) +
      shakeY;
    camera.position.z +=
      (7.3 +
        extraLengthOffset * 1.15 +
        (player.isBoosting || isFlashTrail ? 0.55 : 0) -
        camera.position.z) *
      (1 - Math.exp(-6 * dt));
    camera.lookAt(player.x * 0.85, 1.05 + extraLengthOffset * 0.15, -16);

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = 62 + speedNorm * 14 + (player.isBoosting || isFlashTrail ? 9 : 0);
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov += (targetFov - camera.fov) * (1 - Math.exp(-7 * dt));
        camera.updateProjectionMatrix();
      }
    }

    // Throttled HUD store sync (~16 Hz)
    hudSyncTimerRef.current += dt;
    if (hudSyncTimerRef.current >= 0.06) {
      hudSyncTimerRef.current = 0;
      updateHud({
        speedKmh: Math.round(player.speed * WORLD_TO_KMH),
        maxSpeedKmh: Math.round(player.maxSpeedReached * WORLD_TO_KMH),
        distance: Math.round(player.distance),
        survivalTimeSec: Math.round(player.elapsedTime),
        score: Math.round(player.score),
        nitro: Math.round((player.nitro / car.physics.nitroCapacity) * 100),
        isBoosting: player.isBoosting,
        nearMissCount: player.nearMissCount,
        difficultyLevel: difficulty.level,
        difficultyStageName: difficulty.stageName,
        ultiEnergy: Math.round(player.ultiEnergy),
        ultiActiveId: player.ultiActiveId,
        ultiRemainingSec: Number(Math.max(0, player.ultiRemainingSec).toFixed(1)),
        ultiDurationSec: player.ultiDurationSec,
        ultiReady: !player.ultiActiveId && player.ultiEnergy >= equippedUlti.energyCost,
        orbsCollected: player.orbsCollected,
      });
    }
  });

  const trafficEntities = trafficManagerRef.current.entities;
  const rewardOrbs = orbManagerRef.current.orbs;

  return (
    <>
      <color attach="background" args={[track.palette.skyTop]} />
      <fog attach="fog" args={[track.palette.fog, track.fogNear, track.fogFar]} />

      <ambientLight intensity={0.65} color={track.palette.ambientLight} />
      <directionalLight position={[12, 24, 10]} intensity={1.15} color="#dbeafe" />
      <pointLight position={[0, 8, -10]} intensity={2.2} distance={50} color={track.palette.primary} />
      <pointLight position={[0, 6, 4]} intensity={1.8} distance={30} color={track.palette.secondary} />

      <TrackEnvironment track={track} speedRef={worldSpeedRef} pausedRef={pausedRef} />

      {/* Player Vehicle + Ulti Aura */}
      <group ref={playerGroupRef} position={[1.6, 0, 0]}>
        <CarModel
          chassis={car.chassis}
          colorVariant={colorVariant}
          isBoosting={carVisualBoost || activeUltiColor !== null}
          isBraking={liveInputState.brake}
          speedRef={speedRef}
          pausedRef={pausedRef}
        />

        <group ref={ultiAuraGroupRef} visible={false}>
          <mesh
            ref={ultiRingRef}
            position={[0, 0.14, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[1.95, 2.25, 36]} />
            <meshBasicMaterial
              color={activeUltiColor ?? '#00d4ff'}
              transparent
              opacity={0.75}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh ref={ultiDomeRef} position={[0, 0.65, 0]} scale={[1.35, 0.72, 2.55]}>
            <sphereGeometry args={[1.1, 16, 12]} />
            <meshBasicMaterial
              color={activeUltiColor ?? '#00d4ff'}
              wireframe
              transparent
              opacity={0.28}
            />
          </mesh>
        </group>
      </group>

      {/* Pooled Traffic & Obstacles */}
      <group key={trafficVisualVersion}>
        {trafficEntities.map((entity, idx) => (
          <group
            key={entity.id}
            ref={(el) => {
              trafficGroupRefs.current[idx] = el;
            }}
            visible={false}
          >
            <TrafficVehicleMesh kind={entity.kind} color={entity.color} />
          </group>
        ))}
      </group>

      {/* Pooled Collectible Reward Orbs */}
      <group>
        {rewardOrbs.map((orb, idx) => (
          <group
            key={orb.id}
            ref={(el) => {
              orbGroupRefs.current[idx] = el;
            }}
            visible={false}
          >
            <mesh material={orb.kind === 'credit' ? SHARED_ORB_CREDIT_MAT : SHARED_ORB_ENERGY_MAT}>
              <octahedronGeometry args={[0.42, 0]} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.62, 0.05, 8, 20]} />
              <meshBasicMaterial
                color={orb.kind === 'credit' ? '#fef08a' : '#7dd3fc'}
                transparent
                opacity={0.8}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Pooled Nitro / Ulti / Crash Particles */}
      <instancedMesh ref={particleMeshRef} args={[undefined, undefined, PARTICLE_POOL_SIZE]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color={particleColor} transparent opacity={0.88} />
      </instancedMesh>

      <PostFX
        boostFactor={Math.max(fxBoost, activeUltiColor ? 0.65 : 0)}
        crashFactor={Math.max(fxCrash, fxGlitch * 0.6)}
      />
    </>
  );
}

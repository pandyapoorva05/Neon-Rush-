import { CarPhysicsProfile } from '../config/cars';
import { PLAYER_HALF_W, PLAYER_MAX_X, ROAD_WIDTH } from './constants';
import { InputState, PlayerSimState } from './types';

export const PROGRESSION_DURATION_SEC = 120;
export const INITIAL_LAUNCH_SPEED = 16; // ~52 km/h comfortable starting speed

export interface DifficultyStageInfo {
  index: number;
  name: string;
  color: string;
}

export const DIFFICULTY_STAGES: DifficultyStageInfo[] = [
  { index: 0, name: 'ROOKIE', color: '#3B82F6' },
  { index: 1, name: 'NEON RUNNER', color: '#00F5FF' },
  { index: 2, name: 'CYBER RIDER', color: '#A855F7' },
  { index: 3, name: 'HYPER VELOCITY', color: '#FF00A8' },
  { index: 4, name: 'OVERDRIVE', color: '#FBBF24' },
  { index: 5, name: 'BEYOND LIGHT', color: '#FF3131' },
];

export function getDifficultyStage(elapsedSec: number): DifficultyStageInfo {
  if (elapsedSec < 15) return DIFFICULTY_STAGES[0];
  if (elapsedSec < 30) return DIFFICULTY_STAGES[1];
  if (elapsedSec < 60) return DIFFICULTY_STAGES[2];
  if (elapsedSec < 90) return DIFFICULTY_STAGES[3];
  if (elapsedSec < 120) return DIFFICULTY_STAGES[4];
  return DIFFICULTY_STAGES[5];
}

/**
 * Smooth C1 progression curve from 0.0 (t=0s) to 1.0 (t=120s+):
 * 0-15s  (~0.00-0.17): Slow and easy
 * 15-30s (~0.17-0.33): Slightly faster
 * 30-60s (~0.33-0.62): Moderate speed
 * 60-90s (~0.62-0.86): Challenging speed
 * 90-120s (~0.86-1.00): High speed
 * 120s+  (1.00): Clamped manageable maximum
 */
export function getProgressionFactor(elapsedSec: number): number {
  const u = Math.max(0, Math.min(1, elapsedSec / PROGRESSION_DURATION_SEC));
  return 1 - Math.pow(1 - u, 1.4);
}

export function createInitialPlayerState(physics: CarPhysicsProfile): PlayerSimState {
  return {
    elapsedTime: 0,
    x: 1.6,
    vx: 0,
    yaw: 0,
    roll: 0,
    pitch: 0,
    speed: INITIAL_LAUNCH_SPEED,
    maxSpeedReached: INITIAL_LAUNCH_SPEED,
    distance: 0,
    score: 0,
    nitro: physics.nitroCapacity,
    isBoosting: false,
    wasBoosting: false,
    nearMissCount: 0,
    nitroBonusAccum: 0,

    ultiEnergy: 0,
    ultiActiveId: null,
    ultiRemainingSec: 0,
    ultiDurationSec: 0,
    ultisUsed: [],
    highestStageIndex: 0,
    orbsCollected: 0,
    bonusCreditsAccum: 0,
    nextObjectiveDistance: 400,
  };
}

export function stepPlayerPhysics(
  player: PlayerSimState,
  input: InputState,
  physics: CarPhysicsProfile,
  difficultyProgress: number,
  dt: number,
  ultiSpeedMultiplier = 1,
  collisionHalfW = PLAYER_HALF_W
): void {
  // Nitro activation and drain/regen
  const canBoost = input.nitro && player.nitro > (player.wasBoosting ? 0.5 : 8);
  player.isBoosting = canBoost;

  if (player.isBoosting) {
    player.nitro = Math.max(0, player.nitro - physics.nitroDrainRate * dt);
  } else {
    player.nitro = Math.min(physics.nitroCapacity, player.nitro + physics.nitroRegenRate * dt);
  }

  // Smooth progressive speed ceiling from slow initial speed up to manageable max at 120s+
  const initialCap = physics.maxSpeedUnits * 0.28; // ~62-76 km/h comfortable learning pace
  const finalCap = physics.maxSpeedUnits * 1.05; // ~232-287 km/h high-speed ceiling
  const progressiveCap = initialCap + difficultyProgress * (finalCap - initialCap);
  const baseSpeedCap = progressiveCap * ultiSpeedMultiplier;

  // Nitro boost scales smoothly with progression so early nitro feels exciting yet controllable
  const boostBonus = player.isBoosting
    ? physics.boostExtraSpeed * (0.4 + 0.6 * difficultyProgress)
    : 0;
  const targetMaxSpeed = baseSpeedCap + boostBonus;

  // Minimum rolling cruise floor rises gently with progression
  const minCruiseSpeed =
    (10 + difficultyProgress * (physics.maxSpeedUnits * 0.34)) * ultiSpeedMultiplier;

  // Gentle progressive acceleration rate that scales naturally with current speed envelope
  const ultiAccelBoost = ultiSpeedMultiplier > 1 ? 1.65 : 1;
  const progressiveAccel = physics.accelRate * (0.35 + 0.65 * difficultyProgress) * ultiAccelBoost;

  if (player.isBoosting || ultiSpeedMultiplier > 1.05) {
    const pushAccel = player.isBoosting ? progressiveAccel * 1.75 : progressiveAccel * 1.35;
    if (player.speed < targetMaxSpeed) {
      player.speed += pushAccel * dt;
    } else {
      player.speed += (targetMaxSpeed - player.speed) * (1 - Math.exp(-3.5 * dt));
    }
  } else if (input.accelerate) {
    if (player.speed < baseSpeedCap) {
      player.speed += progressiveAccel * dt;
      if (player.speed > baseSpeedCap) {
        player.speed += (baseSpeedCap - player.speed) * (1 - Math.exp(-5 * dt));
      }
    } else {
      // Smoothly bleed excess post-Nitro or post-Ulti speed back toward current progressive cap
      player.speed += (baseSpeedCap - player.speed) * (1 - Math.exp(-2.8 * dt));
    }
  } else if (input.brake) {
    player.speed -= physics.brakeRate * dt;
  } else {
    // Smooth coasting drag toward comfortable idle cruise (or settle down after Ulti/Nitro)
    const idleCruise = Math.max(minCruiseSpeed, baseSpeedCap * 0.72);
    const rate = player.speed > baseSpeedCap ? 2.6 : player.speed > idleCruise ? 1.8 : 1.2;
    player.speed += (idleCruise - player.speed) * (1 - Math.exp(-rate * dt));
  }

  player.speed = Math.max(10, Math.min(targetMaxSpeed, player.speed));
  if (player.speed > player.maxSpeedReached) {
    player.maxSpeedReached = player.speed;
  }

  // Responsive lateral steering across all speed levels, shaped by vehicle handling
  const steerDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const speedSteerFactor =
    (0.84 + 0.26 * difficultyProgress) * (ultiSpeedMultiplier > 1.05 ? 1.08 : 1);
  const targetVx = steerDir * physics.lateralSpeed * speedSteerFactor;

  const steerResponse = Math.max(5.5, physics.steeringResponsiveness ?? 12);
  const lerpFactor = 1 - Math.exp(-steerResponse * dt);
  player.vx += (targetVx - player.vx) * lerpFactor;
  player.x += player.vx * dt;

  // Dynamic guardrail soft clamp based on vehicle width
  const dynamicMaxX = Math.min(PLAYER_MAX_X, ROAD_WIDTH / 2 - (collisionHalfW + 0.65));
  if (player.x < -dynamicMaxX) {
    player.x = -dynamicMaxX;
    if (player.vx < 0) player.vx *= 0.2;
  } else if (player.x > dynamicMaxX) {
    player.x = dynamicMaxX;
    if (player.vx > 0) player.vx *= 0.2;
  }

  // Visual body roll, yaw, and pitch
  const normalizedVx = player.vx / physics.lateralSpeed;
  const targetYaw = -normalizedVx * 0.16;
  const targetRoll = -normalizedVx * 0.085;
  const targetPitch =
    player.isBoosting || ultiSpeedMultiplier > 1.05 ? -0.032 : input.brake ? 0.03 : 0;

  player.yaw += (targetYaw - player.yaw) * (1 - Math.exp(-12 * dt));
  player.roll += (targetRoll - player.roll) * (1 - Math.exp(-10 * dt));
  player.pitch += (targetPitch - player.pitch) * (1 - Math.exp(-9 * dt));
}

import { UltiId } from '../config/ultis';

export type TrafficKind = 'sedan' | 'cybervan' | 'interceptor' | 'barrier';

export interface PlayerSimState {
  elapsedTime: number; // active driving seconds in current run
  x: number;
  vx: number;
  yaw: number;
  roll: number;
  pitch: number;
  speed: number; // world units/s
  maxSpeedReached: number;
  distance: number; // meters
  score: number;
  nitro: number; // 0..nitroCapacity
  isBoosting: boolean;
  wasBoosting: boolean;
  nearMissCount: number;
  nitroBonusAccum: number;

  // Ulti Mode runtime state (resets on restart)
  ultiEnergy: number; // 0..100
  ultiActiveId: UltiId | null;
  ultiRemainingSec: number;
  ultiDurationSec: number;
  ultisUsed: string[];
  highestStageIndex: number;
  orbsCollected: number;
  bonusCreditsAccum: number;
  nextObjectiveDistance: number;
}

export interface TrafficEntity {
  id: number;
  active: boolean;
  kind: TrafficKind;
  lane: number;
  x: number;
  z: number;
  baseSpeed: number;
  speed: number;
  halfW: number;
  halfL: number;
  color: string;
  nearMissAwarded: boolean;
  deflectedByShield?: boolean;
}

export interface RewardOrb {
  id: number;
  active: boolean;
  lane: number;
  x: number;
  z: number;
  kind: 'energy' | 'credit';
  phase: number;
}

export interface InputState {
  accelerate: boolean;
  brake: boolean;
  left: boolean;
  right: boolean;
  nitro: boolean;
  ulti: boolean;
}

export interface DifficultyState {
  level: number; // 1.0 .. 4.0+
  progress: number; // 0.0 .. 1.0 smooth progression factor
  stageIndex: number;
  stageName: string;
  stageColor: string;
  spawnIntervalSec: number;
  maxActiveTraffic: number;
  trafficSpeedFactor: number;
  obstacleChance: number;
}

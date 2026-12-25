import { LANE_COUNT, LANE_POSITIONS, TRAFFIC_POOL_SIZE } from './constants';
import { getDifficultyStage, getProgressionFactor } from './physics';
import { DifficultyState, TrafficEntity, TrafficKind } from './types';

const TRAFFIC_COLORS = ['#00d4ff', '#ff2a8a', '#9d00ff', '#ffb800', '#38bdf8', '#f472b6'];

const POOL_KIND_SCHEDULE: TrafficKind[] = [
  'sedan',
  'interceptor',
  'cybervan',
  'barrier',
  'sedan',
  'interceptor',
  'sedan',
  'barrier',
  'cybervan',
  'interceptor',
  'sedan',
  'barrier',
  'interceptor',
  'cybervan',
  'sedan',
  'barrier',
  'interceptor',
  'sedan',
  'cybervan',
  'barrier',
];

export function computeDifficulty(
  elapsedSec: number,
  distanceMeters: number,
  trackMultiplier: number
): DifficultyState {
  // Smooth 0..1 curve over 0..120s, gently nudged by distance/track multiplier without sudden jumps
  const timeProgress = getProgressionFactor(elapsedSec);
  const distProgress = Math.min(1, distanceMeters / 5200);
  const blended = Math.min(1, timeProgress * 0.88 + distProgress * 0.12);
  const progress = Math.max(0, Math.min(1, blended));

  const level = Number((1 + progress * 3.0 * Math.min(1.15, trackMultiplier)).toFixed(2));
  const stage = getDifficultyStage(elapsedSec);

  return {
    level,
    progress,
    stageIndex: stage.index,
    stageName: stage.name,
    stageColor: stage.color,
    spawnIntervalSec: 1.65 - progress * 1.08, // 1.65s early -> 0.57s at max
    maxActiveTraffic: Math.round(4 + progress * 11), // 4 early -> 15 at max
    trafficSpeedFactor: 0.55 + progress * 0.67, // 0.55x early -> 1.22x at max
    obstacleChance: 0.06 + progress * 0.22, // 6% early -> 28% at max
  };
}

export interface TrafficStepOptions {
  freezeTraffic?: boolean;
  slowWorldFactor?: number;
}

export class TrafficManager {
  public readonly entities: TrafficEntity[] = [];
  private spawnTimer = 0.8;
  private safeLane = 1;
  private waveCount = 0;

  constructor() {
    for (let i = 0; i < TRAFFIC_POOL_SIZE; i++) {
      const kind = POOL_KIND_SCHEDULE[i % POOL_KIND_SCHEDULE.length];
      const color = TRAFFIC_COLORS[i % TRAFFIC_COLORS.length];
      const dims = this.getDimsForKind(kind);

      this.entities.push({
        id: i,
        active: false,
        kind,
        lane: 0,
        x: 0,
        z: -300,
        baseSpeed: 22,
        speed: 22,
        halfW: dims.halfW,
        halfL: dims.halfL,
        color,
        nearMissAwarded: false,
        deflectedByShield: false,
      });
    }
  }

  private getDimsForKind(kind: TrafficKind): { halfW: number; halfL: number } {
    if (kind === 'barrier') return { halfW: 1.05, halfL: 0.6 };
    if (kind === 'cybervan') return { halfW: 1.02, halfL: 2.65 };
    if (kind === 'interceptor') return { halfW: 0.92, halfL: 2.05 };
    return { halfW: 0.9, halfL: 2.0 };
  }

  public reset(): void {
    this.spawnTimer = 0.8;
    this.safeLane = 1;
    this.waveCount = 0;
    for (const e of this.entities) {
      e.active = false;
      e.z = -300;
      e.baseSpeed = 22;
      e.speed = 22;
      e.nearMissAwarded = false;
      e.deflectedByShield = false;
    }
  }

  public step(
    playerSpeed: number,
    difficulty: DifficultyState,
    dt: number,
    options?: TrafficStepOptions
  ): void {
    const freezeTraffic = options?.freezeTraffic ?? false;
    const slowFactor = options?.slowWorldFactor ?? 1;
    const worldDt = dt * slowFactor;

    // 1. Update desired moving traffic speeds (or lock to 0 in Time Freeze)
    for (const e of this.entities) {
      if (!e.active) continue;
      if (freezeTraffic || e.kind === 'barrier') {
        e.speed = 0;
      } else {
        const targetSpeed = e.baseSpeed * difficulty.trafficSpeedFactor;
        e.speed += (targetSpeed - e.speed) * (1 - Math.exp(-3 * worldDt));
      }
    }

    // 2. Same-lane car-following so moving vehicles never clip through slower cars or barriers ahead
    if (!freezeTraffic) {
      for (let i = 0; i < this.entities.length; i++) {
        const a = this.entities[i];
        if (!a.active || a.kind === 'barrier') continue;

        for (let j = 0; j < this.entities.length; j++) {
          if (i === j) continue;
          const b = this.entities[j];
          if (!b.active || b.lane !== a.lane) continue;
          const gap = a.z - b.z;
          const minGap = a.halfL + b.halfL + 6;
          if (gap > 0 && gap < minGap && a.speed > b.speed) {
            a.speed = b.speed;
          }
        }
      }
    }

    // 3. Advance active entities relative to player
    for (const e of this.entities) {
      if (!e.active) continue;
      const relSpeed = playerSpeed - e.speed;
      // In Time Freeze, player still drives past frozen traffic at full speed;
      // in Slow Motion, surrounding world approaches at slowFactor
      const approachDt = freezeTraffic ? dt : worldDt;
      e.z += relSpeed * approachDt;

      if (e.z > 28 || e.z < -340) {
        e.active = false;
      }
    }

    // 4. Spawn waves ahead (paused during Time Freeze, slowed during Slow-Mo)
    if (!freezeTraffic) {
      this.spawnTimer -= worldDt;
      if (this.spawnTimer <= 0) {
        this.spawnWave(difficulty);
        this.spawnTimer = difficulty.spawnIntervalSec * (0.85 + Math.random() * 0.3);
      }
    }
  }

  private isLaneEmptyAhead(lane: number, minZ: number): boolean {
    for (const e of this.entities) {
      if (e.active && e.lane === lane && e.z < minZ) {
        return false;
      }
    }
    return true;
  }

  private spawnWave(difficulty: DifficultyState): void {
    let activeCount = 0;
    for (const e of this.entities) {
      if (e.active) activeCount++;
    }
    if (activeCount >= difficulty.maxActiveTraffic) return;

    const spawnZ = -235 - Math.random() * 25;
    this.waveCount++;

    if (this.waveCount % 4 === 0) {
      const emptyLanes: number[] = [];
      for (let l = 0; l < LANE_COUNT; l++) {
        if (this.isLaneEmptyAhead(l, 5)) emptyLanes.push(l);
      }
      if (emptyLanes.length > 0) {
        this.safeLane = emptyLanes[Math.floor(Math.random() * emptyLanes.length)];
      }
    }

    const blockedLanes = new Set<number>([this.safeLane]);
    for (const e of this.entities) {
      if (!e.active) continue;
      if (Math.abs(e.z - spawnZ) < 48) {
        blockedLanes.add(e.lane);
      }
    }

    const candidateLanes: number[] = [];
    for (let l = 0; l < LANE_COUNT; l++) {
      if (!blockedLanes.has(l)) candidateLanes.push(l);
    }
    if (candidateLanes.length === 0) return;

    for (let i = candidateLanes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidateLanes[i], candidateLanes[j]] = [candidateLanes[j], candidateLanes[i]];
    }

    const maxInWave = difficulty.progress > 0.45 ? 2 : 1;
    const spawnCount = Math.min(candidateLanes.length, Math.random() < 0.45 ? maxInWave : 1);

    for (let k = 0; k < spawnCount; k++) {
      const wantBarrier = Math.random() < difficulty.obstacleChance;
      const slot =
        this.entities.find(
          (e) => !e.active && (wantBarrier ? e.kind === 'barrier' : e.kind !== 'barrier')
        ) ?? this.entities.find((e) => !e.active);
      if (!slot) break;

      const lane = candidateLanes[k];
      slot.active = true;
      slot.lane = lane;
      slot.x = LANE_POSITIONS[lane];
      slot.z = spawnZ - k * 14;
      slot.nearMissAwarded = false;
      slot.deflectedByShield = false;

      if (slot.kind === 'barrier') {
        slot.baseSpeed = 0;
        slot.speed = 0;
      } else if (slot.kind === 'cybervan') {
        slot.baseSpeed = 19 + Math.random() * 5;
        slot.speed = slot.baseSpeed * difficulty.trafficSpeedFactor;
      } else if (slot.kind === 'interceptor') {
        slot.baseSpeed = 25 + Math.random() * 7;
        slot.speed = slot.baseSpeed * difficulty.trafficSpeedFactor;
      } else {
        slot.baseSpeed = 21 + Math.random() * 7;
        slot.speed = slot.baseSpeed * difficulty.trafficSpeedFactor;
      }
    }
  }
}

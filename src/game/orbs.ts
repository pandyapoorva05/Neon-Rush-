import { LANE_COUNT, LANE_POSITIONS, ORB_POOL_SIZE } from './constants';
import { RewardOrb, TrafficEntity } from './types';

export interface OrbPickupResult {
  collectedCount: number;
  energyGain: number;
  scoreGain: number;
  nitroGain: number;
  creditsGain: number;
}

export class OrbManager {
  public readonly orbs: RewardOrb[] = [];
  private spawnTimer = 1.6;

  constructor() {
    for (let i = 0; i < ORB_POOL_SIZE; i++) {
      this.orbs.push({
        id: i,
        active: false,
        lane: 0,
        x: 0,
        z: -240,
        kind: i % 3 === 0 ? 'credit' : 'energy',
        phase: i * 0.7,
      });
    }
  }

  public reset(): void {
    this.spawnTimer = 1.4;
    for (const o of this.orbs) {
      o.active = false;
      o.z = -240;
    }
  }

  public step(
    playerX: number,
    playerSpeed: number,
    traffic: TrafficEntity[],
    dt: number,
    magnetActive: boolean,
    freezeWorld: boolean,
    slowWorldFactor: number
  ): OrbPickupResult {
    const approachDt = freezeWorld ? dt : dt * slowWorldFactor;

    for (const o of this.orbs) {
      if (!o.active) continue;
      o.z += playerSpeed * approachDt;
      o.phase += dt * 3.5;

      // Magnet Mode automatically pulls nearby orbs straight toward the player car
      if (magnetActive && o.z > -46 && o.z < 12 && Math.abs(o.x - playerX) < 16) {
        const pullLerp = 1 - Math.exp(-10 * dt);
        o.x += (playerX - o.x) * pullLerp;
        if (o.z < -2) {
          o.z += 22 * dt;
        }
      }

      if (o.z > 18) {
        o.active = false;
      }
    }

    if (!freezeWorld) {
      this.spawnTimer -= dt * slowWorldFactor;
      if (this.spawnTimer <= 0) {
        this.spawnOrbLine(traffic);
        this.spawnTimer = magnetActive ? 1.15 : 2.1 + Math.random() * 0.9;
      }
    }

    // Evaluate pickups
    let collectedCount = 0;
    let energyGain = 0;
    let scoreGain = 0;
    let nitroGain = 0;
    let creditsGain = 0;

    for (const o of this.orbs) {
      if (!o.active) continue;
      if (Math.abs(o.x - playerX) < 1.75 && Math.abs(o.z) < 2.6) {
        o.active = false;
        collectedCount++;
        energyGain += o.kind === 'energy' ? 14 : 9;
        scoreGain += o.kind === 'credit' ? 140 : 100;
        nitroGain += 10;
        creditsGain += o.kind === 'credit' ? 20 : 10;
      }
    }

    return {
      collectedCount,
      energyGain,
      scoreGain,
      nitroGain,
      creditsGain,
    };
  }

  private spawnOrbLine(traffic: TrafficEntity[]): void {
    const spawnZ = -215;
    // Choose a lane clear of traffic near spawnZ
    const openLanes: number[] = [];
    for (let l = 0; l < LANE_COUNT; l++) {
      const blocked = traffic.some(
        (t) => t.active && t.lane === l && Math.abs(t.z - spawnZ) < 24
      );
      if (!blocked) openLanes.push(l);
    }
    if (openLanes.length === 0) return;

    const lane = openLanes[Math.floor(Math.random() * openLanes.length)];
    const count = Math.random() < 0.45 ? 3 : 2;
    for (let k = 0; k < count; k++) {
      const slot = this.orbs.find((o) => !o.active);
      if (!slot) break;
      slot.active = true;
      slot.lane = lane;
      slot.x = LANE_POSITIONS[lane];
      slot.z = spawnZ - k * 9;
    }
  }
}

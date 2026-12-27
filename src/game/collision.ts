import { PLAYER_HALF_L, PLAYER_HALF_W } from './constants';
import { PlayerSimState, TrafficEntity } from './types';

export interface CollisionOutcome {
  crashed: boolean;
  crashEntity: TrafficEntity | null;
  nearMissCountThisStep: number;
  destroyedEntities: TrafficEntity[];
  shieldDeflected: boolean;
}

export interface CollisionOptions {
  invincible?: boolean;
  rageDestroy?: boolean;
  collisionProfile?: {
    halfW: number;
    halfL: number;
    grazeForgiveness?: number;
  };
}

export function evaluateCollisions(
  player: PlayerSimState,
  entities: TrafficEntity[],
  options?: CollisionOptions
): CollisionOutcome {
  let nearMissCountThisStep = 0;
  const destroyedEntities: TrafficEntity[] = [];
  let shieldDeflected = false;

  const baseHalfW = options?.collisionProfile?.halfW ?? PLAYER_HALF_W;
  const baseHalfL = options?.collisionProfile?.halfL ?? PLAYER_HALF_L;
  const grazeForgiveness = options?.collisionProfile?.grazeForgiveness ?? 0.1;

  const pW = Math.max(0.62, baseHalfW - grazeForgiveness);
  const pL = Math.max(1.45, baseHalfL - 0.12);

  for (const e of entities) {
    if (!e.active) continue;

    const dx = Math.abs(player.x - e.x);
    const dz = Math.abs(e.z);

    if (dx < pW + e.halfW && dz < pL + e.halfL) {
      if (options?.rageDestroy) {
        // Smash obstacle/traffic in Rage Mode
        e.active = false;
        destroyedEntities.push(e);
        continue;
      }

      if (options?.invincible) {
        // Phase/deflect safely in God Mode or Chaos Mode
        if (!e.deflectedByShield) {
          e.deflectedByShield = true;
          e.nearMissAwarded = true;
          shieldDeflected = true;
        }
        continue;
      }

      return {
        crashed: true,
        crashEntity: e,
        nearMissCountThisStep,
        destroyedEntities,
        shieldDeflected,
      };
    }

    if (!e.nearMissAwarded && e.z > -1.0 && e.z < pL + e.halfL + 2.2) {
      const lateralClearance = dx - (pW + e.halfW);
      if (lateralClearance >= 0 && lateralClearance < 1.35) {
        e.nearMissAwarded = true;
        nearMissCountThisStep++;
      }
    }
  }

  return {
    crashed: false,
    crashEntity: null,
    nearMissCountThisStep,
    destroyedEntities,
    shieldDeflected,
  };
}

import { WORLD_TO_METERS } from './constants';
import { PlayerSimState } from './types';

export const NEAR_MISS_BASE_BONUS = 150;
export const NITRO_BONUS_PER_SEC = 75;

export function stepScoring(
  player: PlayerSimState,
  trackMultiplier: number,
  difficultyLevel: number,
  nearMisses: number,
  dt: number,
  ultiScoreMultiplier = 1
): { nearMissBonusAwarded: number; pointsEarnedThisStep: number } {
  const deltaMeters = player.speed * WORLD_TO_METERS * dt;
  player.distance += deltaMeters;

  const speedMultiplier = 1 + Math.max(0, (player.speed - 20) / 55);
  let pointsEarnedThisStep =
    deltaMeters * 1.8 * speedMultiplier * trackMultiplier * ultiScoreMultiplier;

  if (player.isBoosting) {
    const nitroPts = NITRO_BONUS_PER_SEC * trackMultiplier * ultiScoreMultiplier * dt;
    pointsEarnedThisStep += nitroPts;
    player.nitroBonusAccum += nitroPts;
  }

  let nearMissBonusAwarded = 0;
  if (nearMisses > 0) {
    const bonus = Math.round(
      nearMisses *
        NEAR_MISS_BASE_BONUS *
        trackMultiplier *
        (0.9 + difficultyLevel * 0.1) *
        ultiScoreMultiplier
    );
    pointsEarnedThisStep += bonus;
    player.nearMissCount += nearMisses;
    nearMissBonusAwarded = bonus;
  }

  player.score += pointsEarnedThisStep;

  return { nearMissBonusAwarded, pointsEarnedThisStep };
}

export function calculateCreditsEarned(
  score: number,
  distance: number,
  bonusCredits = 0
): number {
  return Math.max(15, Math.round(score / 18 + distance / 25 + bonusCredits));
}

export type UltiId =
  | 'flash'
  | 'neural-shield'
  | 'time-glitch'
  | 'data-magnet'
  | 'score-hack'
  | 'system-overdrive';

export interface UltiConfig {
  id: UltiId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  durationSec: number;
  energyCost: number; // 0..100
  color: string;
  secondaryColor: string;
  unlockCost: number; // 0 = unlocked by default
  speedBoostMultiplier: number; // e.g., 1.28 = +28% over current progressive cap
  scoreMultiplier: number; // 1 = normal, 3 = triple
  invincible: boolean;
  slowWorldFactor: number; // 1 = normal, 0.25 = time glitch
  glitchEffect: boolean;
  magnetPull: boolean;
}

export const DEFAULT_UNLOCKED_ULTIS: UltiId[] = [
  'flash',
  'neural-shield',
  'time-glitch',
  'data-magnet',
  'score-hack',
];

export const ULTI_MODES: UltiConfig[] = [
  {
    id: 'flash',
    name: 'FLASH PROTOCOL',
    shortName: 'FLASH',
    tagline: 'Electric Speed Surge',
    description:
      'Temporarily boosts player velocity (+28%) with electric cyan lightning trails, then smoothly restores your pace.',
    durationSec: 5.0,
    energyCost: 70,
    color: '#00F5FF',
    secondaryColor: '#3B82F6',
    unlockCost: 0,
    speedBoostMultiplier: 1.28,
    scoreMultiplier: 1.2,
    invincible: false,
    slowWorldFactor: 1,
    glitchEffect: false,
    magnetPull: false,
  },
  {
    id: 'neural-shield',
    name: 'NEURAL SHIELD',
    shortName: 'SHIELD',
    tagline: 'Purple-Cyan Aegis',
    description:
      'Projects a glowing purple-cyan protective aura granting complete temporary invincibility through obstacles.',
    durationSec: 6.0,
    energyCost: 100,
    color: '#A855F7',
    secondaryColor: '#00F5FF',
    unlockCost: 0,
    speedBoostMultiplier: 1,
    scoreMultiplier: 1,
    invincible: true,
    slowWorldFactor: 1,
    glitchEffect: false,
    magnetPull: false,
  },
  {
    id: 'time-glitch',
    name: 'TIME GLITCH',
    shortName: 'GLITCH',
    tagline: 'Chrono-Stasis Distortion',
    description:
      'Slows surrounding traffic and hazards to 22% with digital glitch effects while keeping your controls sharp.',
    durationSec: 5.0,
    energyCost: 80,
    color: '#00F5FF',
    secondaryColor: '#A855F7',
    unlockCost: 0,
    speedBoostMultiplier: 1,
    scoreMultiplier: 1,
    invincible: false,
    slowWorldFactor: 0.22,
    glitchEffect: true,
    magnetPull: false,
  },
  {
    id: 'data-magnet',
    name: 'DATA MAGNET',
    shortName: 'MAGNET',
    tagline: 'Cyan Flux Tractor',
    description:
      'Automatically pulls nearby collectible rewards and energy orbs toward your chassis with animated cyan lines.',
    durationSec: 10.0,
    energyCost: 60,
    color: '#00F5FF',
    secondaryColor: '#3B82F6',
    unlockCost: 0,
    speedBoostMultiplier: 1,
    scoreMultiplier: 1.15,
    invincible: false,
    slowWorldFactor: 1,
    glitchEffect: false,
    magnetPull: true,
  },
  {
    id: 'score-hack',
    name: 'SCORE HACK',
    shortName: '3X HACK',
    tagline: 'Neon Pink Multiplier',
    description:
      'Triples (3x) all points earned from distance, nitro, near-misses, and pickups with pink & gold telemetry.',
    durationSec: 10.0,
    energyCost: 80,
    color: '#FF00A8',
    secondaryColor: '#FBBF24',
    unlockCost: 0,
    speedBoostMultiplier: 1,
    scoreMultiplier: 3.0,
    invincible: false,
    slowWorldFactor: 1,
    glitchEffect: false,
    magnetPull: false,
  },
  {
    id: 'system-overdrive',
    name: 'VELOCITY BREAK',
    shortName: 'V-BREAK',
    tagline: 'Signature Unlockable Ultimate',
    description:
      'Unleashes the signature NEON VELOCITY apex state: +22% speed surge, full invincibility, and 2.5x score yield.',
    durationSec: 5.0,
    energyCost: 100,
    color: '#FF00A8',
    secondaryColor: '#A855F7',
    unlockCost: 1500,
    speedBoostMultiplier: 1.22,
    scoreMultiplier: 2.5,
    invincible: true,
    slowWorldFactor: 1,
    glitchEffect: true,
    magnetPull: false,
  },
];

export function getUltiById(id: string): UltiConfig {
  return ULTI_MODES.find((u) => u.id === id) ?? ULTI_MODES[0];
}

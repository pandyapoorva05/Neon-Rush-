export type CarChassisType = 'vortex' | 'phantom' | 'hyperion' | 'titan';

export interface CarColorVariant {
  name: string;
  body: string;
  accent: string;
  underglow: string;
}

export interface CarStats {
  topSpeed: number; // 1-100 display stat
  acceleration: number; // 1-100 display stat
  handling: number; // 1-100 display stat
  nitro: number; // 1-100 display stat
}

export interface CarPhysicsProfile {
  maxSpeedUnits: number; // Base top speed in world units/s
  boostExtraSpeed: number; // Extra speed during nitro
  accelRate: number; // Acceleration units/s^2
  brakeRate: number; // Braking deceleration units/s^2
  lateralSpeed: number; // Lateral responsiveness
  nitroCapacity: number; // Max nitro (100 base)
  nitroDrainRate: number; // Drain per second
  nitroRegenRate: number; // Passive regen per second
}

export interface CarConfig {
  id: string;
  name: string;
  codename: string;
  chassis: CarChassisType;
  price: number;
  tagline: string;
  description: string;
  stats: CarStats;
  physics: CarPhysicsProfile;
  colors: CarColorVariant[];
}

export const CARS: CarConfig[] = [
  {
    id: 'vortex-x',
    name: 'VORTEX-X',
    codename: 'MK-I INTERCEPTOR',
    chassis: 'vortex',
    price: 0,
    tagline: 'Balanced Wedge Hypercar',
    description:
      'Precision street-spec cyber wedge engineered for agile lane weaving and reliable boost stability.',
    stats: {
      topSpeed: 74,
      acceleration: 76,
      handling: 80,
      nitro: 72,
    },
    physics: {
      maxSpeedUnits: 68,
      boostExtraSpeed: 24,
      accelRate: 28,
      brakeRate: 52,
      lateralSpeed: 12.5,
      nitroCapacity: 100,
      nitroDrainRate: 28,
      nitroRegenRate: 5.5,
    },
    colors: [
      { name: 'Cyber Cyan', body: '#121829', accent: '#00d4ff', underglow: '#00d4ff' },
      { name: 'Neon Crimson', body: '#1f1020', accent: '#ff2a8a', underglow: '#ff2a8a' },
      { name: 'Ultraviolet', body: '#161129', accent: '#9d00ff', underglow: '#9d00ff' },
      { name: 'Stealth Lime', body: '#0f1c1a', accent: '#00ff9d', underglow: '#00ff9d' },
    ],
  },
  {
    id: 'phantom-gt',
    name: 'PHANTOM GT',
    codename: 'WIDEBODY MUSCLE',
    chassis: 'phantom',
    price: 1200,
    tagline: 'Brute-Force Highway Predator',
    description:
      'Twin-reactor widebody coupe with savage straight-line velocity and extended plasma afterburners.',
    stats: {
      topSpeed: 88,
      acceleration: 78,
      handling: 68,
      nitro: 86,
    },
    physics: {
      maxSpeedUnits: 76,
      boostExtraSpeed: 29,
      accelRate: 30,
      brakeRate: 48,
      lateralSpeed: 11.2,
      nitroCapacity: 115,
      nitroDrainRate: 25,
      nitroRegenRate: 6.2,
    },
    colors: [
      { name: 'Obsidian Pink', body: '#180c1c', accent: '#ff2a8a', underglow: '#ff2a8a' },
      { name: 'Solar Amber', body: '#1c150e', accent: '#ffb800', underglow: '#ffb800' },
      { name: 'Ice Chrome', body: '#1d2436', accent: '#00d4ff', underglow: '#00d4ff' },
      { name: 'Void Violet', body: '#120d21', accent: '#9d00ff', underglow: '#9d00ff' },
    ],
  },
  {
    id: 'hyperion-ev',
    name: 'HYPERION EV',
    codename: 'MAG-LEV AERO',
    chassis: 'hyperion',
    price: 2500,
    tagline: 'Zero-Lag Electric Blade',
    description:
      'Magnetic-induction canopy racer delivering instant torque and surgical cornering between traffic.',
    stats: {
      topSpeed: 84,
      acceleration: 94,
      handling: 95,
      nitro: 82,
    },
    physics: {
      maxSpeedUnits: 74,
      boostExtraSpeed: 26,
      accelRate: 38,
      brakeRate: 62,
      lateralSpeed: 15.4,
      nitroCapacity: 108,
      nitroDrainRate: 26,
      nitroRegenRate: 7.0,
    },
    colors: [
      { name: 'Arc Pulse', body: '#0d1a2a', accent: '#00d4ff', underglow: '#00d4ff' },
      { name: 'Plasma Mint', body: '#0b1e1c', accent: '#00ff9d', underglow: '#00ff9d' },
      { name: 'Magenta Core', body: '#210c22', accent: '#ff2a8a', underglow: '#ff2a8a' },
      { name: 'Ghost White', body: '#2c3347', accent: '#9d00ff', underglow: '#00d4ff' },
    ],
  },
  {
    id: 'titan-apex',
    name: 'TITAN APEX',
    codename: 'PROTOTYPE-09',
    chassis: 'titan',
    price: 4500,
    tagline: 'Apex Le Mans Cyber Prototype',
    description:
      'Classified sector-9 endurance prototype combining maximum downforce, extreme top speed, and overclocked nitro.',
    stats: {
      topSpeed: 98,
      acceleration: 92,
      handling: 90,
      nitro: 97,
    },
    physics: {
      maxSpeedUnits: 84,
      boostExtraSpeed: 34,
      accelRate: 37,
      brakeRate: 60,
      lateralSpeed: 14.6,
      nitroCapacity: 130,
      nitroDrainRate: 22,
      nitroRegenRate: 8.0,
    },
    colors: [
      { name: 'Apex Violet', body: '#120d26', accent: '#9d00ff', underglow: '#00d4ff' },
      { name: 'Hyper Gold', body: '#191410', accent: '#ffb800', underglow: '#ff2a8a' },
      { name: 'Neon Specter', body: '#0c1626', accent: '#00d4ff', underglow: '#ff2a8a' },
      { name: 'Crimson Carbon', body: '#1f0c14', accent: '#ff2a8a', underglow: '#9d00ff' },
    ],
  },
];

export function getCarById(id: string): CarConfig {
  return CARS.find((c) => c.id === id) ?? CARS[0];
}

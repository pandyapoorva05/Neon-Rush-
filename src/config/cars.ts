export type VehicleClassId =
  | 'street'
  | 'utility'
  | 'heavy'
  | 'performance'
  | 'supercar'
  | 'x-class';

export type CarChassisType =
  | 'hatchback'
  | 'sedan'
  | 'crossover'
  | 'wagon'
  | 'pickup'
  | 'van'
  | 'suv'
  | 'cargo-truck'
  | 'city-bus'
  | 'coach-bus'
  | 'tractor'
  | 'colossus'
  | 'coupe'
  | 'muscle'
  | 'drift'
  | 'phantom'
  | 'supercar'
  | 'vortex'
  | 'prototype';

export interface VehicleClassMeta {
  id: VehicleClassId;
  tierCode: string;
  label: string;
  shortLabel: string;
  description: string;
}

export const VEHICLE_CLASSES: VehicleClassMeta[] = [
  {
    id: 'street',
    tierCode: '01',
    label: 'STREET CLASS',
    shortLabel: '01 — STREET',
    description: 'Accessible everyday commuter chassis tuned for agile urban control.',
  },
  {
    id: 'utility',
    tierCode: '02',
    label: 'UTILITY CLASS',
    shortLabel: '02 — UTILITY',
    description: 'Reinforced cargo haulers and heavy-duty workhorses with high stability.',
  },
  {
    id: 'heavy',
    tierCode: '03',
    label: 'HEAVY CLASS',
    shortLabel: '03 — HEAVY',
    description: 'Massive passenger buses and industrial freighters demanding deliberate lines.',
  },
  {
    id: 'performance',
    tierCode: '04',
    label: 'PERFORMANCE CLASS',
    shortLabel: '04 — PERFORMANCE',
    description: 'Tuned sports coupes and grand tourers built for rapid cornering.',
  },
  {
    id: 'supercar',
    tierCode: '05',
    label: 'SUPERCAR CLASS',
    shortLabel: '05 — SUPERCAR',
    description: 'Exotic mid-engine aero machines engineered for extreme velocity.',
  },
  {
    id: 'x-class',
    tierCode: '06',
    label: 'X-CLASS PROTOTYPES',
    shortLabel: '06 — X-CLASS',
    description: 'Classified experimental hypercars pushing beyond physical speed limits.',
  },
];

export interface CarColorVariant {
  name: string;
  body: string;
  accent: string;
  underglow: string;
}

export interface CarStats {
  topSpeed: number; // SPD 0-100
  acceleration: number; // ACC 0-100
  handling: number; // HDL 0-100
  energyEfficiency: number; // ENG 0-100
  durability: number; // DUR 0-100
  // Legacy alias support for existing components
  nitro: number;
}

export interface CollisionProfile {
  halfW: number;
  halfL: number;
}

export interface CarPhysicsProfile {
  maxSpeedUnits: number;
  boostExtraSpeed: number;
  accelRate: number;
  brakeRate: number;
  lateralSpeed: number;
  steeringResponsiveness: number;
  nitroCapacity: number;
  nitroDrainRate: number;
  nitroRegenRate: number;
  overdriveChargeMultiplier: number;
  grazeForgiveness: number;
}

export interface CarConfig {
  id: string;
  number: string;
  name: string;
  codename: string;
  manufacturer: string;
  vehicleClass: VehicleClassId;
  chassis: CarChassisType;
  unlockPoints: number;
  price: number; // Kept 0 for career-unlocked vehicles; legacy compat
  tagline: string;
  description: string;
  specialCharacteristic: string;
  stats: CarStats;
  collisionProfile: CollisionProfile;
  physics: CarPhysicsProfile;
  colors: CarColorVariant[];
}

interface RawVehicleSeed {
  id: string;
  number: string;
  name: string;
  manufacturer: string;
  vehicleClass: VehicleClassId;
  chassis: CarChassisType;
  unlockPoints: number;
  tagline: string;
  description: string;
  specialCharacteristic: string;
  spd: number;
  acc: number;
  hdl: number;
  eng: number;
  dur: number;
  halfW: number;
  halfL: number;
  primaryBody?: string;
  primaryAccent?: string;
}

function buildPhysics(
  spd: number,
  acc: number,
  hdl: number,
  eng: number,
  dur: number
): CarPhysicsProfile {
  // Bounded safe gameplay multipliers derived directly from 0-100 stats
  const maxSpeedUnits = 56 + (spd / 100) * 30; // 56 .. 86 world units/s
  const boostExtraSpeed = 16 + (spd / 100) * 18; // 16 .. 34
  const accelRate = 17 + (acc / 100) * 23; // 17 .. 40
  const brakeRate = 40 + (hdl / 100) * 24; // 40 .. 64
  const lateralSpeed = 8.4 + (hdl / 100) * 7.6; // 8.4 .. 16.0
  const steeringResponsiveness = 7.5 + (hdl / 100) * 6.5; // 7.5 .. 14.0
  const nitroCapacity = 90 + Math.round((eng / 100) * 40); // 90 .. 130
  const nitroDrainRate = 32 - (eng / 100) * 11; // 32 .. 21 /s
  const nitroRegenRate = 4.2 + (eng / 100) * 4.5; // 4.2 .. 8.7 /s
  const overdriveChargeMultiplier = 0.85 + (eng / 100) * 0.45; // 0.85x .. 1.30x
  const grazeForgiveness = (dur / 100) * 0.08; // 0 .. 0.08 units

  return {
    maxSpeedUnits: Number(maxSpeedUnits.toFixed(2)),
    boostExtraSpeed: Number(boostExtraSpeed.toFixed(2)),
    accelRate: Number(accelRate.toFixed(2)),
    brakeRate: Number(brakeRate.toFixed(2)),
    lateralSpeed: Number(lateralSpeed.toFixed(2)),
    steeringResponsiveness: Number(steeringResponsiveness.toFixed(2)),
    nitroCapacity,
    nitroDrainRate: Number(nitroDrainRate.toFixed(2)),
    nitroRegenRate: Number(nitroRegenRate.toFixed(2)),
    overdriveChargeMultiplier: Number(overdriveChargeMultiplier.toFixed(2)),
    grazeForgiveness: Number(grazeForgiveness.toFixed(3)),
  };
}

function buildColors(primaryBody = '#00E5FF', primaryAccent = '#C9FF00'): CarColorVariant[] {
  return [
    {
      name: 'Neon Signature',
      body: primaryBody,
      accent: primaryAccent,
      underglow: primaryAccent,
    },
    {
      name: 'Electric Cyan',
      body: '#00E5FF',
      accent: '#C9FF00',
      underglow: '#00F5FF',
    },
    {
      name: 'Cyber Pink',
      body: '#FF00A8',
      accent: '#00F5FF',
      underglow: '#FF00A8',
    },
    {
      name: 'Neon Violet',
      body: '#A855F7',
      accent: '#C9FF00',
      underglow: '#A855F7',
    },
  ];
}

const VEHICLE_SEEDS: RawVehicleSeed[] = [
  // TIER 01 — STREET CLASS
  {
    id: 'urban-x',
    number: '01',
    name: 'URBAN-X',
    manufacturer: 'KINETIC MOTORS',
    vehicleClass: 'street',
    chassis: 'hatchback',
    unlockPoints: 0,
    tagline: 'Compact City Hatchback',
    description:
      'Lightweight five-door commuter with forgiving steering geometry and clean everyday visibility.',
    specialCharacteristic: 'Nimble Urban Turn-In',
    spd: 44,
    acc: 52,
    hdl: 82,
    eng: 52,
    dur: 54,
    halfW: 0.84,
    halfL: 1.72,
    primaryBody: '#00E5FF',
    primaryAccent: '#C9FF00',
  },
  {
    id: 'strider',
    number: '02',
    name: 'STRIDER',
    manufacturer: 'KINETIC MOTORS',
    vehicleClass: 'street',
    chassis: 'sedan',
    unlockPoints: 1500,
    tagline: 'Modern City Sedan',
    description:
      'Balanced four-door fastback commuter offering higher highway cruise speed and smooth lane transitions.',
    specialCharacteristic: 'Balanced Highway Poise',
    spd: 48,
    acc: 50,
    hdl: 78,
    eng: 54,
    dur: 56,
    halfW: 0.88,
    halfL: 1.98,
    primaryBody: '#3B82F6',
    primaryAccent: '#00F5FF',
  },
  {
    id: 'terran',
    number: '03',
    name: 'TERRAN',
    manufacturer: 'AERO-GRID AUTO',
    vehicleClass: 'street',
    chassis: 'crossover',
    unlockPoints: 3000,
    tagline: 'Compact Crossover',
    description:
      'Raised urban crossover with reinforced lower cladding, wider stance, and dependable braking.',
    specialCharacteristic: 'Elevated Chassis Clearance',
    spd: 49,
    acc: 48,
    hdl: 74,
    eng: 50,
    dur: 64,
    halfW: 0.92,
    halfL: 2.02,
    primaryBody: '#00FF87',
    primaryAccent: '#00F5FF',
  },
  {
    id: 'metro-gt',
    number: '04',
    name: 'METRO GT',
    manufacturer: 'KINETIC MOTORS',
    vehicleClass: 'street',
    chassis: 'wagon',
    unlockPoints: 4000,
    tagline: 'Sport-Inspired Family Wagon',
    description:
      'Long-roof touring wagon tuned with firmer suspension and boosted midrange pull.',
    specialCharacteristic: 'Extended Touring Wheelbase',
    spd: 53,
    acc: 56,
    hdl: 80,
    eng: 55,
    dur: 60,
    halfW: 0.9,
    halfL: 2.15,
    primaryBody: '#A855F7',
    primaryAccent: '#00F5FF',
  },

  // TIER 02 — UTILITY CLASS
  {
    id: 'cargo-x',
    number: '05',
    name: 'CARGO-X',
    manufacturer: 'HEAVYWORK DYNAMICS',
    vehicleClass: 'utility',
    chassis: 'pickup',
    unlockPoints: 5000,
    tagline: 'Industrial Pickup Truck',
    description:
      'Open-bed steel-framed utility pickup engineered for heavy torque and composed high-crosswind stability.',
    specialCharacteristic: 'Reinforced Rear Bed Frame',
    spd: 51,
    acc: 47,
    hdl: 63,
    eng: 55,
    dur: 78,
    halfW: 0.96,
    halfL: 2.38,
    primaryBody: '#FF6B00',
    primaryAccent: '#C9FF00',
  },
  {
    id: 'hauler',
    number: '06',
    name: 'HAULER',
    manufacturer: 'HEAVYWORK DYNAMICS',
    vehicleClass: 'utility',
    chassis: 'van',
    unlockPoints: 7000,
    tagline: 'Cargo Delivery Van',
    description:
      'High-volume automated courier van with flat-front visibility and reliable overdrive capacitor banks.',
    specialCharacteristic: 'High-Capacity Battery Pack',
    spd: 50,
    acc: 43,
    hdl: 58,
    eng: 60,
    dur: 80,
    halfW: 0.96,
    halfL: 2.45,
    primaryBody: '#00D4FF',
    primaryAccent: '#FF00A8',
  },
  {
    id: 'titan-u7',
    number: '07',
    name: 'TITAN U7',
    manufacturer: 'TITAN FORGE',
    vehicleClass: 'utility',
    chassis: 'suv',
    unlockPoints: 9000,
    tagline: 'Heavy Utility SUV',
    description:
      'Armored sector-patrol utility SUV pairing rugged suspension travel with steady straight-line pace.',
    specialCharacteristic: 'All-Sector Heavy Suspension',
    spd: 55,
    acc: 49,
    hdl: 62,
    eng: 57,
    dur: 84,
    halfW: 0.98,
    halfL: 2.32,
    primaryBody: '#A3E635',
    primaryAccent: '#00F5FF',
  },
  {
    id: 'freighter',
    number: '08',
    name: 'FREIGHTER',
    manufacturer: 'HEAVYWORK DYNAMICS',
    vehicleClass: 'utility',
    chassis: 'cargo-truck',
    unlockPoints: 11000,
    tagline: 'Large Cargo Transport Truck',
    description:
      'Six-wheel containerized logistics truck built with heavy-duty axles and industrial clearance lighting.',
    specialCharacteristic: 'Tri-Axle Freight Chassis',
    spd: 54,
    acc: 40,
    hdl: 52,
    eng: 62,
    dur: 88,
    halfW: 1.04,
    halfL: 2.95,
    primaryBody: '#FF2A85',
    primaryAccent: '#00F5FF',
  },

  // TIER 03 — HEAVY CLASS
  {
    id: 'metrobus-9',
    number: '09',
    name: 'METROBUS-9',
    manufacturer: 'METRO TRANSIT CORP',
    vehicleClass: 'heavy',
    chassis: 'city-bus',
    unlockPoints: 12000,
    tagline: 'Futuristic City Passenger Bus',
    description:
      'Full-length urban mass-transit coach featuring panoramic tinted cabin glass and deliberate steering mass.',
    specialCharacteristic: 'Full-Length Transit Body',
    spd: 54,
    acc: 36,
    hdl: 38,
    eng: 64,
    dur: 92,
    halfW: 1.06,
    halfL: 3.35,
    primaryBody: '#00F5FF',
    primaryAccent: '#C9FF00',
  },
  {
    id: 'nightliner',
    number: '10',
    name: 'NIGHTLINER',
    manufacturer: 'METRO TRANSIT CORP',
    vehicleClass: 'heavy',
    chassis: 'coach-bus',
    unlockPoints: 15000,
    tagline: 'Long-Distance Luxury Coach Bus',
    description:
      'Aerodynamic intercity sleeper coach with raised upper passenger deck and high-efficiency energy cells.',
    specialCharacteristic: 'Long-Haul Energy Recovery',
    spd: 58,
    acc: 38,
    hdl: 36,
    eng: 70,
    dur: 94,
    halfW: 1.06,
    halfL: 3.55,
    primaryBody: '#B44CFF',
    primaryAccent: '#00F5FF',
  },
  {
    id: 'ironhaul',
    number: '11',
    name: 'IRONHAUL',
    manufacturer: 'TITAN FORGE',
    vehicleClass: 'heavy',
    chassis: 'tractor',
    unlockPoints: 18000,
    tagline: 'Heavy Tractor Truck',
    description:
      'Twin-stack long-nose prime mover packing relentless torque and massive forward presence.',
    specialCharacteristic: 'Twin-Stack Diesel-Hybrid Torque',
    spd: 57,
    acc: 41,
    hdl: 40,
    eng: 66,
    dur: 96,
    halfW: 1.05,
    halfL: 2.95,
    primaryBody: '#FF5500',
    primaryAccent: '#FACC15',
  },
  {
    id: 'colossus',
    number: '12',
    name: 'COLOSSUS',
    manufacturer: 'TITAN FORGE',
    vehicleClass: 'heavy',
    chassis: 'colossus',
    unlockPoints: 22000,
    tagline: 'Oversized Industrial Transport',
    description:
      'Armored multi-axle industrial carrier engineered to dominate the highway through sheer momentum.',
    specialCharacteristic: 'Maximum Class Durability',
    spd: 60,
    acc: 34,
    hdl: 33,
    eng: 72,
    dur: 99,
    halfW: 1.08,
    halfL: 3.6,
    primaryBody: '#C9FF00',
    primaryAccent: '#00F5FF',
  },

  // TIER 04 — PERFORMANCE CLASS
  {
    id: 'strike-gt',
    number: '13',
    name: 'STRIKE GT',
    manufacturer: 'APEX DYNAMICS',
    vehicleClass: 'performance',
    chassis: 'coupe',
    unlockPoints: 25000,
    tagline: 'Entry-Level Performance Coupe',
    description:
      'Rear-drive sport coupe with crisp turn-in, balanced weight distribution, and eager throttle response.',
    specialCharacteristic: 'Precision Track Balance',
    spd: 73,
    acc: 74,
    hdl: 84,
    eng: 64,
    dur: 60,
    halfW: 0.9,
    halfL: 2.02,
    primaryBody: '#00FFAA',
    primaryAccent: '#00F5FF',
  },
  {
    id: 'razor',
    number: '14',
    name: 'RAZOR',
    manufacturer: 'VXR INDUSTRIES',
    vehicleClass: 'performance',
    chassis: 'muscle',
    unlockPoints: 30000,
    tagline: 'Futuristic Muscle Car',
    description:
      'Wide-shouldered cyber muscle coupe sporting a supercharged hood intake and brutal mid-gear surge.',
    specialCharacteristic: 'High-Torque Straight-Line Pull',
    spd: 78,
    acc: 79,
    hdl: 76,
    eng: 66,
    dur: 66,
    halfW: 0.94,
    halfL: 2.12,
    primaryBody: '#FF007F',
    primaryAccent: '#00F5FF',
  },
  {
    id: 'driftline',
    number: '15',
    name: 'DRIFTLINE',
    manufacturer: 'APEX DYNAMICS',
    vehicleClass: 'performance',
    chassis: 'drift',
    unlockPoints: 35000,
    tagline: 'High-Agility Performance Machine',
    description:
      'Carbon-flared street drift chassis featuring razor-sharp lateral grip and rapid lane-snap control.',
    specialCharacteristic: 'Ultra-Responsive Lateral Snap',
    spd: 76,
    acc: 77,
    hdl: 91,
    eng: 68,
    dur: 58,
    halfW: 0.91,
    halfL: 2.04,
    primaryBody: '#C9FF00',
    primaryAccent: '#FF00A8',
  },
  {
    id: 'phantom-gt',
    number: '16',
    name: 'PHANTOM GT',
    manufacturer: 'VXR INDUSTRIES',
    vehicleClass: 'performance',
    chassis: 'phantom',
    unlockPoints: 42000,
    tagline: 'Premium Grand Tourer',
    description:
      'Flagship widebody GT pairing refined long-distance stability with sustained high-velocity output.',
    specialCharacteristic: 'Aero-Balanced Grand Touring',
    spd: 82,
    acc: 80,
    hdl: 84,
    eng: 72,
    dur: 64,
    halfW: 0.94,
    halfL: 2.14,
    primaryBody: '#A855F7',
    primaryAccent: '#FF00A8',
  },

  // TIER 05 — SUPERCAR CLASS
  {
    id: 'inferno-x',
    number: '17',
    name: 'INFERNO-X',
    manufacturer: 'SOLARIS AERO',
    vehicleClass: 'supercar',
    chassis: 'supercar',
    unlockPoints: 50000,
    tagline: 'Aggressive Aerodynamic Supercar',
    description:
      'Mid-engine carbon wedge sculpted with deep side intakes and active rear downforce blades.',
    specialCharacteristic: 'Active Ground-Effect Aero',
    spd: 88,
    acc: 88,
    hdl: 85,
    eng: 78,
    dur: 68,
    halfW: 0.93,
    halfL: 2.08,
    primaryBody: '#FF3B00',
    primaryAccent: '#FACC15',
  },
  {
    id: 'velocir',
    number: '18',
    name: 'VELOCIR',
    manufacturer: 'SOLARIS AERO',
    vehicleClass: 'supercar',
    chassis: 'supercar',
    unlockPoints: 60000,
    tagline: 'High-Speed Supercar',
    description:
      'Low-drag teardrop coupe built to hold blistering terminal speeds down long cyber highways.',
    specialCharacteristic: 'Low-Drag Terminal Velocity',
    spd: 92,
    acc: 87,
    hdl: 84,
    eng: 80,
    dur: 68,
    halfW: 0.92,
    halfL: 2.1,
    primaryBody: '#00F5FF',
    primaryAccent: '#A855F7',
  },
  {
    id: 'nemesis',
    number: '19',
    name: 'NEMESIS',
    manufacturer: 'VXR INDUSTRIES',
    vehicleClass: 'supercar',
    chassis: 'vortex',
    unlockPoints: 75000,
    tagline: 'Advanced Racing Supercar',
    description:
      'Track-homologated GT1 racer with twin vertical stabilizer fins and instantaneous cornering bite.',
    specialCharacteristic: 'Track-Spec Cornering Grip',
    spd: 91,
    acc: 93,
    hdl: 90,
    eng: 82,
    dur: 72,
    halfW: 0.94,
    halfL: 2.12,
    primaryBody: '#FF00A8',
    primaryAccent: '#00F5FF',
  },
  {
    id: 'oblivion',
    number: '20',
    name: 'OBLIVION',
    manufacturer: 'SOLARIS AERO',
    vehicleClass: 'supercar',
    chassis: 'supercar',
    unlockPoints: 90000,
    tagline: 'Flagship Exotic Supercar',
    description:
      'Limited-run carbon-monocoque flagship delivering relentless acceleration and top-tier aero poise.',
    specialCharacteristic: 'Carbon Monocoque Efficiency',
    spd: 94,
    acc: 92,
    hdl: 88,
    eng: 86,
    dur: 74,
    halfW: 0.94,
    halfL: 2.14,
    primaryBody: '#8B5CF6',
    primaryAccent: '#C9FF00',
  },

  // TIER 06 — X-CLASS PROTOTYPES
  {
    id: 'vortex-x',
    number: '21',
    name: 'VORTEX-X',
    manufacturer: 'VXR INDUSTRIES',
    vehicleClass: 'x-class',
    chassis: 'vortex',
    unlockPoints: 100000,
    tagline: 'VXR Signature Prototype',
    description:
      'Twin-fin experimental cyber interceptor bridging track supercars and classified X-Class machines.',
    specialCharacteristic: 'Twin-Reactor Overdrive Core',
    spd: 95,
    acc: 93,
    hdl: 90,
    eng: 92,
    dur: 80,
    halfW: 0.94,
    halfL: 2.12,
    primaryBody: '#00E5FF',
    primaryAccent: '#FF00A8',
  },
  {
    id: 'spectre-z',
    number: '22',
    name: 'SPECTRE-Z',
    manufacturer: 'VXR INDUSTRIES',
    vehicleClass: 'x-class',
    chassis: 'prototype',
    unlockPoints: 125000,
    tagline: 'Experimental Stealth Hypercar',
    description:
      'Faceted neon-violet stealth prototype built with magnetic suspension and rapid energy recovery.',
    specialCharacteristic: 'Stealth Magnetic Handling',
    spd: 96,
    acc: 95,
    hdl: 94,
    eng: 94,
    dur: 82,
    halfW: 0.95,
    halfL: 2.16,
    primaryBody: '#B026FF',
    primaryAccent: '#00F5FF',
  },
  {
    id: 'velocity-zero',
    number: '23',
    name: 'VELOCITY ZERO',
    manufacturer: 'NEURAL LABS',
    vehicleClass: 'x-class',
    chassis: 'prototype',
    unlockPoints: 150000,
    tagline: 'Experimental Velocity Machine',
    description:
      'Zero-inertia prototype engineered by Neural Labs to sustain maximum Overdrive efficiency.',
    specialCharacteristic: '98% Overdrive Energy Efficiency',
    spd: 98,
    acc: 96,
    hdl: 93,
    eng: 98,
    dur: 84,
    halfW: 0.95,
    halfL: 2.16,
    primaryBody: '#00FF9D',
    primaryAccent: '#00F5FF',
  },
  {
    id: 'apex-omega',
    number: '24',
    name: 'APEX-Ω',
    manufacturer: 'VXR INDUSTRIES',
    vehicleClass: 'x-class',
    chassis: 'prototype',
    unlockPoints: 200000,
    tagline: 'Ultimate Championship Prototype',
    description:
      'The pinnacle of futuristic motorsport engineering. Unmatched velocity, razor control, and maximum Overdrive synergy.',
    specialCharacteristic: 'Legendary Omega Aero Package',
    spd: 100,
    acc: 99,
    hdl: 97,
    eng: 99,
    dur: 88,
    halfW: 0.96,
    halfL: 2.18,
    primaryBody: '#C9FF00',
    primaryAccent: '#00F5FF',
  },
];

export const CARS: CarConfig[] = VEHICLE_SEEDS.map((s) => ({
  id: s.id,
  number: s.number,
  name: s.name,
  codename: `${s.vehicleClass.toUpperCase()} // #${s.number}`,
  manufacturer: s.manufacturer,
  vehicleClass: s.vehicleClass,
  chassis: s.chassis,
  unlockPoints: s.unlockPoints,
  price: 0,
  tagline: s.tagline,
  description: s.description,
  specialCharacteristic: s.specialCharacteristic,
  stats: {
    topSpeed: s.spd,
    acceleration: s.acc,
    handling: s.hdl,
    energyEfficiency: s.eng,
    durability: s.dur,
    nitro: s.eng,
  },
  collisionProfile: {
    halfW: s.halfW,
    halfL: s.halfL,
  },
  physics: buildPhysics(s.spd, s.acc, s.hdl, s.eng, s.dur),
  colors: buildColors(s.primaryBody, s.primaryAccent),
}));

export const DEFAULT_STARTER_CAR_ID = 'urban-x';

export function getCarById(id: string): CarConfig {
  return CARS.find((c) => c.id === id) ?? CARS[0];
}

export function getCarsByClass(vehicleClass: VehicleClassId): CarConfig[] {
  return CARS.filter((c) => c.vehicleClass === vehicleClass);
}

export function getClassMeta(vehicleClass: VehicleClassId): VehicleClassMeta {
  return VEHICLE_CLASSES.find((vc) => vc.id === vehicleClass) ?? VEHICLE_CLASSES[0];
}

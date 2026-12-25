export type TrackId = 'neon-city' | 'cyber-tunnel' | 'midnight-highway';

export interface TrackConfig {
  id: TrackId;
  name: string;
  subtitle: string;
  description: string;
  difficultyLabel: string;
  scoreMultiplier: number;
  trafficBaseMultiplier: number;
  palette: {
    primary: string;
    secondary: string;
    fog: string;
    skyTop: string;
    skyBottom: string;
    roadBase: string;
    laneLine: string;
    edgeGlow: string;
    ambientLight: string;
  };
  fogNear: number;
  fogFar: number;
}

export const TRACKS: TrackConfig[] = [
  {
    id: 'neon-city',
    name: 'NEON CITY',
    subtitle: 'SECTOR 01 // DOWNTOWN CORE',
    description:
      'Rain-slicked megacity avenue flanked by towering emissive skyscrapers and holographic sky-ads.',
    difficultyLabel: 'STANDARD',
    scoreMultiplier: 1.0,
    trafficBaseMultiplier: 1.0,
    palette: {
      primary: '#ff2a8a',
      secondary: '#00d4ff',
      fog: '#090616',
      skyTop: '#05050a',
      skyBottom: '#190b2e',
      roadBase: '#0b0d17',
      laneLine: '#00d4ff',
      edgeGlow: '#ff2a8a',
      ambientLight: '#281d4a',
    },
    fogNear: 40,
    fogFar: 215,
  },
  {
    id: 'cyber-tunnel',
    name: 'CYBER TUNNEL',
    subtitle: 'SECTOR 04 // SUB-ORBITAL TUBE',
    description:
      'Enclosed high-velocity transit tube lined with pulsing plasma rings, power conduits, and blinding speed arcs.',
    difficultyLabel: 'HIGH SPEED',
    scoreMultiplier: 1.15,
    trafficBaseMultiplier: 1.08,
    palette: {
      primary: '#9d00ff',
      secondary: '#00d4ff',
      fog: '#070316',
      skyTop: '#04020c',
      skyBottom: '#15062e',
      roadBase: '#090915',
      laneLine: '#9d00ff',
      edgeGlow: '#00d4ff',
      ambientLight: '#2b1654',
    },
    fogNear: 30,
    fogFar: 180,
  },
  {
    id: 'midnight-highway',
    name: 'MIDNIGHT HIGHWAY',
    subtitle: 'SECTOR 09 // SKYLINE VIADUCT',
    description:
      'Elevated orbital expressway suspended above the lower megacity canopy under cold electric blue floodlights.',
    difficultyLabel: 'EXTREME',
    scoreMultiplier: 1.25,
    trafficBaseMultiplier: 1.15,
    palette: {
      primary: '#00d4ff',
      secondary: '#3b82f6',
      fog: '#030816',
      skyTop: '#02040a',
      skyBottom: '#081b38',
      roadBase: '#080e1a',
      laneLine: '#00d4ff',
      edgeGlow: '#3b82f6',
      ambientLight: '#132a4f',
    },
    fogNear: 45,
    fogFar: 240,
  },
];

export function getTrackById(id: string): TrackConfig {
  return TRACKS.find((t) => t.id === id) ?? TRACKS[0];
}

export const COLORS = {
  bg: '#080811',
  surface: '#0f1020',
  neonPurple: '#A855F7',
  electricCyan: '#00F5FF',
  neonPink: '#FF00A8',
  electricBlue: '#3B82F6',
  warningRed: '#FF3131',
  amber: '#FBBF24',
  emerald: '#10B981',
} as const;

export type QualityPreset = 'auto' | 'low' | 'medium' | 'high';
export type ResolvedQuality = 'low' | 'medium' | 'high';

export interface QualityConfig {
  dpr: [number, number];
  bloomEnabled: boolean;
  bloomIntensity: number;
  chromaticAberration: boolean;
  particleMultiplier: number;
  buildingCountMultiplier: number;
  shadows: boolean;
  antialias: boolean;
}

export const QUALITY_CONFIGS: Record<ResolvedQuality, QualityConfig> = {
  low: {
    dpr: [1, 1],
    bloomEnabled: false,
    bloomIntensity: 0,
    chromaticAberration: false,
    particleMultiplier: 0.35,
    buildingCountMultiplier: 0.5,
    shadows: false,
    antialias: false,
  },
  medium: {
    dpr: [1, 1.5],
    bloomEnabled: true,
    bloomIntensity: 0.6,
    chromaticAberration: false,
    particleMultiplier: 0.7,
    buildingCountMultiplier: 0.8,
    shadows: false,
    antialias: true,
  },
  high: {
    dpr: [1, 2],
    bloomEnabled: true,
    bloomIntensity: 0.9,
    chromaticAberration: true,
    particleMultiplier: 1,
    buildingCountMultiplier: 1,
    shadows: true,
    antialias: true,
  },
};

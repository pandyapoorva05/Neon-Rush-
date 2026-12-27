import { create } from 'zustand';
import { CARS, DEFAULT_STARTER_CAR_ID } from '../config/cars';
import { leaderboardAdapter, LeaderboardEntry } from '../config/leaderboard';
import { TrackId } from '../config/tracks';
import { DEFAULT_UNLOCKED_ULTIS, ULTI_MODES, UltiId } from '../config/ultis';
import { safeGetStorage, safeSetStorage } from '../utils/storage';

export const PROFILE_KEY = 'neon_rush_profile_v1';
export const CURRENT_MIGRATION_VERSION = 2;

const VALID_TRACK_IDS: TrackId[] = ['neon-city', 'cyber-tunnel', 'midnight-highway'];
const VALID_CAR_IDS = new Set(CARS.map((c) => c.id));
const LEGACY_CAR_ID_MAP: Record<string, string> = {
  'hyperion-ev': 'nemesis',
  'titan-apex': 'apex-omega',
};

export interface PersistedProfile {
  migrationVersion: number;
  playerName: string;
  hasSetPlayerName: boolean;
  credits: number;
  careerPoints: number;
  completedMatches: number;
  unlockedCarIds: string[];
  selectedCarId: string;
  selectedColorByCar: Record<string, number>;
  selectedTrackId: TrackId;
  unlockedUltiIds: UltiId[];
  selectedUltiId: UltiId;
  bestScoreByTrack: Record<TrackId, number>;
  totalDistance: number;
  bestSpeedKmh: number;
  awardedRunIds: string[];
}

export function createDefaultProfile(): PersistedProfile {
  return {
    migrationVersion: CURRENT_MIGRATION_VERSION,
    playerName: 'RUNNER_01',
    hasSetPlayerName: false,
    credits: 500,
    careerPoints: 0,
    completedMatches: 0,
    unlockedCarIds: [DEFAULT_STARTER_CAR_ID],
    selectedCarId: DEFAULT_STARTER_CAR_ID,
    selectedColorByCar: {
      [DEFAULT_STARTER_CAR_ID]: 0,
    },
    selectedTrackId: 'neon-city',
    unlockedUltiIds: [...DEFAULT_UNLOCKED_ULTIS],
    selectedUltiId: 'flash',
    bestScoreByTrack: {
      'neon-city': 0,
      'cyber-tunnel': 0,
      'midnight-highway': 0,
    },
    totalDistance: 0,
    bestSpeedKmh: 0,
    awardedRunIds: [],
  };
}

function toNonNegInt(val: unknown, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val) || val < 0) {
    return fallback;
  }
  return Math.round(val);
}

function mapCarId(id: unknown): string | null {
  if (typeof id !== 'string') return null;
  const mapped = LEGACY_CAR_ID_MAP[id] ?? id;
  return VALID_CAR_IDS.has(mapped) ? mapped : null;
}

export function migrateAndValidateProfile(raw: unknown): PersistedProfile {
  const defaults = createDefaultProfile();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return defaults;
  }

  const data = raw as Partial<PersistedProfile>;

  const playerName =
    typeof data.playerName === 'string' && data.playerName.trim().length > 0
      ? data.playerName.trim().toUpperCase().slice(0, 14)
      : defaults.playerName;

  const hasSetPlayerName = typeof data.hasSetPlayerName === 'boolean' ? data.hasSetPlayerName : false;
  const credits = toNonNegInt(data.credits, defaults.credits);
  const careerPoints = toNonNegInt(data.careerPoints, 0);
  const completedMatches = toNonNegInt(data.completedMatches, 0);
  const totalDistance = toNonNegInt(data.totalDistance, 0);
  const bestSpeedKmh = toNonNegInt(data.bestSpeedKmh, 0);

  const selectedTrackId: TrackId = VALID_TRACK_IDS.includes(data.selectedTrackId as TrackId)
    ? (data.selectedTrackId as TrackId)
    : defaults.selectedTrackId;

  const bestScoreByTrack: Record<TrackId, number> = {
    'neon-city': toNonNegInt(data.bestScoreByTrack?.['neon-city'], 0),
    'cyber-tunnel': toNonNegInt(data.bestScoreByTrack?.['cyber-tunnel'], 0),
    'midnight-highway': toNonNegInt(data.bestScoreByTrack?.['midnight-highway'], 0),
  };

  // Preserve legitimate unlocked vehicles across migration, always guarantee starter URBAN-X,
  // and automatically include any vehicles earned by careerPoints.
  const migratedSet = new Set<string>([DEFAULT_STARTER_CAR_ID]);

  if (Array.isArray(data.unlockedCarIds)) {
    for (const rawId of data.unlockedCarIds) {
      const mapped = mapCarId(rawId);
      if (mapped) {
        migratedSet.add(mapped);
      }
    }
  }

  for (const car of CARS) {
    if (careerPoints >= car.unlockPoints) {
      migratedSet.add(car.id);
    }
  }

  const unlockedCarIds = CARS.filter((c) => migratedSet.has(c.id)).map((c) => c.id);

  const candidateSelected = mapCarId(data.selectedCarId);
  const selectedCarId =
    candidateSelected && unlockedCarIds.includes(candidateSelected)
      ? candidateSelected
      : unlockedCarIds.includes(DEFAULT_STARTER_CAR_ID)
        ? DEFAULT_STARTER_CAR_ID
        : unlockedCarIds[0];

  const selectedColorByCar: Record<string, number> = { ...defaults.selectedColorByCar };
  if (data.selectedColorByCar && typeof data.selectedColorByCar === 'object') {
    for (const [rawKey, rawVal] of Object.entries(data.selectedColorByCar)) {
      const mappedKey = mapCarId(rawKey);
      if (mappedKey && typeof rawVal === 'number' && Number.isInteger(rawVal) && rawVal >= 0 && rawVal <= 10) {
        selectedColorByCar[mappedKey] = rawVal;
      }
    }
  }

  const mergedUnlockedUltis: UltiId[] = Array.isArray(data.unlockedUltiIds)
    ? Array.from(
        new Set([
          ...DEFAULT_UNLOCKED_ULTIS,
          ...(data.unlockedUltiIds.filter((id) =>
            ULTI_MODES.some((u) => u.id === id)
          ) as UltiId[]),
        ])
      )
    : [...DEFAULT_UNLOCKED_ULTIS];

  const selectedUltiId: UltiId =
    data.selectedUltiId && mergedUnlockedUltis.includes(data.selectedUltiId)
      ? data.selectedUltiId
      : 'flash';

  const awardedRunIds = Array.isArray(data.awardedRunIds)
    ? data.awardedRunIds.filter((id): id is string => typeof id === 'string').slice(-40)
    : [];

  return {
    migrationVersion: CURRENT_MIGRATION_VERSION,
    playerName,
    hasSetPlayerName,
    credits,
    careerPoints,
    completedMatches,
    unlockedCarIds,
    selectedCarId,
    selectedColorByCar,
    selectedTrackId,
    unlockedUltiIds: mergedUnlockedUltis,
    selectedUltiId,
    bestScoreByTrack,
    totalDistance,
    bestSpeedKmh,
    awardedRunIds,
  };
}

export function getNextUnlockCandidate(careerPoints: number, unlockedCarIds: string[]) {
  const locked = CARS.filter((c) => !unlockedCarIds.includes(c.id)).sort(
    (a, b) => a.unlockPoints - b.unlockPoints || Number(a.number) - Number(b.number)
  );
  if (locked.length === 0) return null;
  const nextCar = locked[0];
  return {
    car: nextCar,
    remainingPoints: Math.max(0, nextCar.unlockPoints - careerPoints),
  };
}

const rawLoaded = safeGetStorage<unknown>(PROFILE_KEY, null);
const initialProfile = migrateAndValidateProfile(rawLoaded);
if (rawLoaded !== null && (rawLoaded as Partial<PersistedProfile>)?.migrationVersion !== CURRENT_MIGRATION_VERSION) {
  safeSetStorage(PROFILE_KEY, initialProfile);
}

export interface RunSummaryInput {
  runId?: string;
  score: number;
  distance: number;
  maxSpeedKmh: number;
  creditsEarned: number;
  trackId: TrackId;
  carId: string;
}

export interface RunResultOutcome {
  isNewRecord: boolean;
  previousBest: number;
  careerPointsEarned: number;
  totalCareerPoints: number;
  newlyUnlockedCarIds: string[];
  duplicateIgnored: boolean;
}

interface ProfileState extends PersistedProfile {
  leaderboard: LeaderboardEntry[];
  setPlayerName: (name: string) => void;
  selectCar: (carId: string) => boolean;
  setCarColor: (carId: string, colorIndex: number) => void;
  selectTrack: (trackId: TrackId) => void;
  selectUlti: (ultiId: UltiId) => void;
  unlockUlti: (ultiId: UltiId) => boolean;
  addBonusCredits: (amount: number) => void;
  recordRunResult: (summary: RunSummaryInput) => RunResultOutcome;
  refreshLeaderboard: () => void;
}

function saveProfile(state: PersistedProfile) {
  safeSetStorage<PersistedProfile>(PROFILE_KEY, {
    migrationVersion: CURRENT_MIGRATION_VERSION,
    playerName: state.playerName,
    hasSetPlayerName: state.hasSetPlayerName,
    credits: state.credits,
    careerPoints: state.careerPoints,
    completedMatches: state.completedMatches,
    unlockedCarIds: state.unlockedCarIds,
    selectedCarId: state.selectedCarId,
    selectedColorByCar: state.selectedColorByCar,
    selectedTrackId: state.selectedTrackId,
    unlockedUltiIds: state.unlockedUltiIds,
    selectedUltiId: state.selectedUltiId,
    bestScoreByTrack: state.bestScoreByTrack,
    totalDistance: state.totalDistance,
    bestSpeedKmh: state.bestSpeedKmh,
    awardedRunIds: state.awardedRunIds,
  });
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  ...initialProfile,
  leaderboard: leaderboardAdapter.getEntries(),

  setPlayerName: (name) => {
    const clean = name.trim().toUpperCase().slice(0, 14) || 'RUNNER_01';
    const next = { ...get(), playerName: clean, hasSetPlayerName: true };
    set({ playerName: clean, hasSetPlayerName: true });
    saveProfile(next);
  },

  selectCar: (carId) => {
    const state = get();
    if (!VALID_CAR_IDS.has(carId) || !state.unlockedCarIds.includes(carId)) {
      return false;
    }
    const next = { ...state, selectedCarId: carId };
    set({ selectedCarId: carId });
    saveProfile(next);
    return true;
  },

  setCarColor: (carId, colorIndex) => {
    if (!VALID_CAR_IDS.has(carId)) return;
    const state = get();
    const updated = { ...state.selectedColorByCar, [carId]: colorIndex };
    const next = { ...state, selectedColorByCar: updated };
    set({ selectedColorByCar: updated });
    saveProfile(next);
  },

  selectTrack: (trackId) => {
    if (!VALID_TRACK_IDS.includes(trackId)) return;
    const state = get();
    const next = { ...state, selectedTrackId: trackId };
    set({ selectedTrackId: trackId });
    saveProfile(next);
  },

  selectUlti: (ultiId) => {
    const state = get();
    if (!state.unlockedUltiIds.includes(ultiId)) return;
    const next = { ...state, selectedUltiId: ultiId };
    set({ selectedUltiId: ultiId });
    saveProfile(next);
  },

  unlockUlti: (ultiId) => {
    const state = get();
    if (state.unlockedUltiIds.includes(ultiId)) return true;
    const ulti = ULTI_MODES.find((u) => u.id === ultiId);
    if (!ulti || state.credits < ulti.unlockCost) return false;

    const nextCredits = state.credits - ulti.unlockCost;
    const nextUnlocked = [...state.unlockedUltiIds, ultiId];
    const next = {
      ...state,
      credits: nextCredits,
      unlockedUltiIds: nextUnlocked,
      selectedUltiId: ultiId,
    };
    set({
      credits: nextCredits,
      unlockedUltiIds: nextUnlocked,
      selectedUltiId: ultiId,
    });
    saveProfile(next);
    return true;
  },

  addBonusCredits: (amount) => {
    if (!Number.isFinite(amount) || amount <= 0) return;
    const state = get();
    const nextCredits = state.credits + Math.round(amount);
    const next = { ...state, credits: nextCredits };
    set({ credits: nextCredits });
    saveProfile(next);
  },

  recordRunResult: ({ runId, score, distance, maxSpeedKmh, creditsEarned, trackId, carId }) => {
    const state = get();
    const previousBest = state.bestScoreByTrack[trackId] ?? 0;

    // Prevent duplicate awards if game-over fires multiple times for the same match
    if (runId && state.awardedRunIds.includes(runId)) {
      return {
        isNewRecord: false,
        previousBest,
        careerPointsEarned: 0,
        totalCareerPoints: state.careerPoints,
        newlyUnlockedCarIds: [],
        duplicateIgnored: true,
      };
    }

    const cleanScore = Math.max(0, Math.round(Number.isFinite(score) ? score : 0));
    const cleanDistance = Math.max(0, Math.round(Number.isFinite(distance) ? distance : 0));
    const cleanSpeed = Math.max(0, Math.round(Number.isFinite(maxSpeedKmh) ? maxSpeedKmh : 0));
    const cleanCredits = Math.max(0, Math.round(Number.isFinite(creditsEarned) ? creditsEarned : 0));

    const isNewRecord = cleanScore > previousBest && cleanScore > 0;
    const nextBestByTrack = {
      ...state.bestScoreByTrack,
      [trackId]: Math.max(previousBest, cleanScore),
    };
    const nextTotalDistance = state.totalDistance + cleanDistance;
    const nextBestSpeed = Math.max(state.bestSpeedKmh, cleanSpeed);
    const nextCredits = state.credits + cleanCredits;

    const nextCareerPoints = state.careerPoints + cleanScore;
    const nextCompletedMatches = state.completedMatches + 1;

    const newlyUnlockedCarIds: string[] = [];
    const unlockedSet = new Set(state.unlockedCarIds);
    const sortedCars = [...CARS].sort(
      (a, b) => a.unlockPoints - b.unlockPoints || Number(a.number) - Number(b.number)
    );
    for (const car of sortedCars) {
      if (nextCareerPoints >= car.unlockPoints && !unlockedSet.has(car.id)) {
        unlockedSet.add(car.id);
        newlyUnlockedCarIds.push(car.id);
      }
    }
    const nextUnlockedCarIds = CARS.filter((c) => unlockedSet.has(c.id)).map((c) => c.id);

    const nextAwardedRunIds = runId
      ? [...state.awardedRunIds, runId].slice(-40)
      : state.awardedRunIds;

    let nextLeaderboard = state.leaderboard;
    if (cleanScore > 0) {
      nextLeaderboard = leaderboardAdapter.addEntry({
        id: runId ?? `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        playerName: state.playerName,
        score: cleanScore,
        distance: cleanDistance,
        maxSpeedKmh: cleanSpeed,
        trackId,
        carId,
        createdAt: new Date().toISOString(),
        isPlayer: true,
      });
    }

    const updatedProfile: PersistedProfile = {
      ...state,
      migrationVersion: CURRENT_MIGRATION_VERSION,
      credits: nextCredits,
      careerPoints: nextCareerPoints,
      completedMatches: nextCompletedMatches,
      unlockedCarIds: nextUnlockedCarIds,
      bestScoreByTrack: nextBestByTrack,
      totalDistance: nextTotalDistance,
      bestSpeedKmh: nextBestSpeed,
      awardedRunIds: nextAwardedRunIds,
    };

    set({
      ...updatedProfile,
      leaderboard: nextLeaderboard,
    });

    saveProfile(updatedProfile);

    return {
      isNewRecord,
      previousBest,
      careerPointsEarned: cleanScore,
      totalCareerPoints: nextCareerPoints,
      newlyUnlockedCarIds,
      duplicateIgnored: false,
    };
  },

  refreshLeaderboard: () => {
    set({ leaderboard: leaderboardAdapter.getEntries() });
  },
}));

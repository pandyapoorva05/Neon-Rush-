import { create } from 'zustand';
import { CARS } from '../config/cars';
import { leaderboardAdapter, LeaderboardEntry } from '../config/leaderboard';
import { TrackId } from '../config/tracks';
import { DEFAULT_UNLOCKED_ULTIS, ULTI_MODES, UltiId } from '../config/ultis';
import { safeGetStorage, safeSetStorage } from '../utils/storage';

const PROFILE_KEY = 'neon_rush_profile_v1';

interface PersistedProfile {
  playerName: string;
  hasSetPlayerName: boolean;
  credits: number;
  unlockedCarIds: string[];
  selectedCarId: string;
  selectedColorByCar: Record<string, number>;
  selectedTrackId: TrackId;
  unlockedUltiIds: UltiId[];
  selectedUltiId: UltiId;
  bestScoreByTrack: Record<TrackId, number>;
  totalDistance: number;
  bestSpeedKmh: number;
}

const defaultProfile: PersistedProfile = {
  playerName: 'RUNNER_01',
  hasSetPlayerName: false,
  credits: 500,
  unlockedCarIds: ['vortex-x'],
  selectedCarId: 'vortex-x',
  selectedColorByCar: {
    'vortex-x': 0,
    'phantom-gt': 0,
    'hyperion-ev': 0,
    'titan-apex': 0,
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
};

const loaded = safeGetStorage<Partial<PersistedProfile>>(PROFILE_KEY, {});
const mergedUnlockedUltis: UltiId[] = Array.isArray(loaded.unlockedUltiIds)
  ? Array.from(
      new Set([
        ...DEFAULT_UNLOCKED_ULTIS,
        ...(loaded.unlockedUltiIds.filter((id) =>
          ULTI_MODES.some((u) => u.id === id)
        ) as UltiId[]),
      ])
    )
  : [...DEFAULT_UNLOCKED_ULTIS];

const initialProfile: PersistedProfile = {
  ...defaultProfile,
  ...loaded,
  selectedColorByCar: {
    ...defaultProfile.selectedColorByCar,
    ...(loaded.selectedColorByCar ?? {}),
  },
  bestScoreByTrack: {
    ...defaultProfile.bestScoreByTrack,
    ...(loaded.bestScoreByTrack ?? {}),
  },
  unlockedCarIds:
    Array.isArray(loaded.unlockedCarIds) && loaded.unlockedCarIds.length > 0
      ? loaded.unlockedCarIds
      : defaultProfile.unlockedCarIds,
  unlockedUltiIds: mergedUnlockedUltis,
  selectedUltiId:
    loaded.selectedUltiId && mergedUnlockedUltis.includes(loaded.selectedUltiId)
      ? loaded.selectedUltiId
      : 'flash',
};

interface RunSummaryInput {
  score: number;
  distance: number;
  maxSpeedKmh: number;
  creditsEarned: number;
  trackId: TrackId;
  carId: string;
}

interface ProfileState extends PersistedProfile {
  leaderboard: LeaderboardEntry[];
  setPlayerName: (name: string) => void;
  selectCar: (carId: string) => void;
  setCarColor: (carId: string, colorIndex: number) => void;
  unlockCar: (carId: string) => boolean;
  selectTrack: (trackId: TrackId) => void;
  selectUlti: (ultiId: UltiId) => void;
  unlockUlti: (ultiId: UltiId) => boolean;
  addBonusCredits: (amount: number) => void;
  recordRunResult: (summary: RunSummaryInput) => { isNewRecord: boolean; previousBest: number };
  refreshLeaderboard: () => void;
}

function saveProfile(state: PersistedProfile) {
  safeSetStorage<PersistedProfile>(PROFILE_KEY, {
    playerName: state.playerName,
    hasSetPlayerName: state.hasSetPlayerName,
    credits: state.credits,
    unlockedCarIds: state.unlockedCarIds,
    selectedCarId: state.selectedCarId,
    selectedColorByCar: state.selectedColorByCar,
    selectedTrackId: state.selectedTrackId,
    unlockedUltiIds: state.unlockedUltiIds,
    selectedUltiId: state.selectedUltiId,
    bestScoreByTrack: state.bestScoreByTrack,
    totalDistance: state.totalDistance,
    bestSpeedKmh: state.bestSpeedKmh,
  });
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  ...initialProfile,
  leaderboard: leaderboardAdapter.getEntries(),

  setPlayerName: (name) => {
    const clean = name.trim().toUpperCase().slice(0, 14) || 'RUNNER_01';
    set({ playerName: clean, hasSetPlayerName: true });
    saveProfile({ ...get(), playerName: clean, hasSetPlayerName: true });
  },

  selectCar: (carId) => {
    const state = get();
    if (!state.unlockedCarIds.includes(carId)) return;
    set({ selectedCarId: carId });
    saveProfile({ ...state, selectedCarId: carId });
  },

  setCarColor: (carId, colorIndex) => {
    const state = get();
    const updated = { ...state.selectedColorByCar, [carId]: colorIndex };
    set({ selectedColorByCar: updated });
    saveProfile({ ...state, selectedColorByCar: updated });
  },

  unlockCar: (carId) => {
    const state = get();
    if (state.unlockedCarIds.includes(carId)) return true;
    const car = CARS.find((c) => c.id === carId);
    if (!car || state.credits < car.price) return false;

    const nextCredits = state.credits - car.price;
    const nextUnlocked = [...state.unlockedCarIds, carId];
    set({
      credits: nextCredits,
      unlockedCarIds: nextUnlocked,
      selectedCarId: carId,
    });
    saveProfile({
      ...state,
      credits: nextCredits,
      unlockedCarIds: nextUnlocked,
      selectedCarId: carId,
    });
    return true;
  },

  selectTrack: (trackId) => {
    const state = get();
    set({ selectedTrackId: trackId });
    saveProfile({ ...state, selectedTrackId: trackId });
  },

  selectUlti: (ultiId) => {
    const state = get();
    if (!state.unlockedUltiIds.includes(ultiId)) return;
    set({ selectedUltiId: ultiId });
    saveProfile({ ...state, selectedUltiId: ultiId });
  },

  unlockUlti: (ultiId) => {
    const state = get();
    if (state.unlockedUltiIds.includes(ultiId)) return true;
    const ulti = ULTI_MODES.find((u) => u.id === ultiId);
    if (!ulti || state.credits < ulti.unlockCost) return false;

    const nextCredits = state.credits - ulti.unlockCost;
    const nextUnlocked = [...state.unlockedUltiIds, ultiId];
    set({
      credits: nextCredits,
      unlockedUltiIds: nextUnlocked,
      selectedUltiId: ultiId,
    });
    saveProfile({
      ...state,
      credits: nextCredits,
      unlockedUltiIds: nextUnlocked,
      selectedUltiId: ultiId,
    });
    return true;
  },

  addBonusCredits: (amount) => {
    if (amount <= 0) return;
    const state = get();
    const nextCredits = state.credits + amount;
    set({ credits: nextCredits });
    saveProfile({ ...state, credits: nextCredits });
  },

  recordRunResult: ({ score, distance, maxSpeedKmh, creditsEarned, trackId, carId }) => {
    const state = get();
    const previousBest = state.bestScoreByTrack[trackId] ?? 0;
    const isNewRecord = score > previousBest && score > 0;
    const nextBestByTrack = {
      ...state.bestScoreByTrack,
      [trackId]: Math.max(previousBest, score),
    };
    const nextTotalDistance = state.totalDistance + Math.round(distance);
    const nextBestSpeed = Math.max(state.bestSpeedKmh, Math.round(maxSpeedKmh));
    const nextCredits = state.credits + creditsEarned;

    let nextLeaderboard = state.leaderboard;
    if (score > 0) {
      nextLeaderboard = leaderboardAdapter.addEntry({
        id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        playerName: state.playerName,
        score: Math.round(score),
        distance: Math.round(distance),
        maxSpeedKmh: Math.round(maxSpeedKmh),
        trackId,
        carId,
        createdAt: new Date().toISOString(),
        isPlayer: true,
      });
    }

    set({
      credits: nextCredits,
      bestScoreByTrack: nextBestByTrack,
      totalDistance: nextTotalDistance,
      bestSpeedKmh: nextBestSpeed,
      leaderboard: nextLeaderboard,
    });

    saveProfile({
      ...state,
      credits: nextCredits,
      bestScoreByTrack: nextBestByTrack,
      totalDistance: nextTotalDistance,
      bestSpeedKmh: nextBestSpeed,
    });

    return { isNewRecord, previousBest };
  },

  refreshLeaderboard: () => {
    set({ leaderboard: leaderboardAdapter.getEntries() });
  },
}));

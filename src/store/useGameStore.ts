import { create } from 'zustand';
import { UltiId } from '../config/ultis';
import {
  EventNotification,
  EventNotificationCategory,
  StageNotification,
  notificationManager,
} from '../game/notifications';

export type AppRoute =
  | 'home'
  | 'garage'
  | 'tracks'
  | 'game'
  | 'gameover'
  | 'leaderboard'
  | 'about';

export type GamePhase = 'idle' | 'countdown' | 'playing' | 'paused' | 'crashing' | 'gameover';

export interface HudToast {
  id: number;
  label: string;
  color?: string;
}

export interface HudSnapshot {
  speedKmh: number;
  maxSpeedKmh: number;
  distance: number;
  survivalTimeSec: number;
  score: number;
  nitro: number; // 0-100 percentage
  isBoosting: boolean;
  nearMissCount: number;
  difficultyLevel: number;
  difficultyStageName: string;
  ultiEnergy: number; // 0-100
  ultiActiveId: UltiId | null;
  ultiRemainingSec: number;
  ultiDurationSec: number;
  ultiReady: boolean;
  orbsCollected: number;
}

export interface GameOverSummary {
  runId: string;
  finalScore: number;
  distance: number;
  survivalTimeSec: number;
  maxSpeedKmh: number;
  bestScore: number;
  creditsEarned: number;
  careerPointsEarned: number;
  totalCareerPoints: number;
  newlyUnlockedCarIds: string[];
  nearMissCount: number;
  highestDifficultyStage: string;
  ultisUsed: string[];
  isNewRecord: boolean;
}

interface GameStoreState {
  route: AppRoute;
  runNonce: number;
  gamePhase: GamePhase;
  countdownText: string;
  hud: HudSnapshot;
  stageNotification: StageNotification | null;
  eventNotification: EventNotification | null;
  ultiActivateTriggerNonce: number;
  lastRunSummary: GameOverSummary | null;
  pendingRewardCarIds: string[];
  garageInspectCarId: string | null;
  showNamePrompt: boolean;
  showUltiModal: boolean;
  showSettingsModal: boolean;

  navigate: (route: AppRoute) => void;
  startRace: () => void;
  restartRace: () => void;
  setGamePhase: (phase: GamePhase) => void;
  setCountdownText: (text: string) => void;
  pauseGame: () => void;
  resumeGame: () => void;
  updateHud: (hud: HudSnapshot) => void;
  triggerNearMissToast: (bonus: number) => void;
  triggerUltiToast: (label: string, color?: string, dedupKey?: string) => void;
  triggerEventToast: (params: {
    category: EventNotificationCategory;
    label: string;
    color?: string;
    dedupKey?: string;
    durationMs?: number;
  }) => void;
  triggerStageTransition: (stageIndex: number, stageName: string) => boolean;
  requestUltiActivate: () => void;
  finishGame: (summary: GameOverSummary) => void;
  dismissCurrentReward: () => void;
  clearRewards: () => void;
  openGarageCar: (carId: string) => void;
  setGarageInspectCarId: (carId: string | null) => void;
  setShowNamePrompt: (show: boolean) => void;
  setShowUltiModal: (show: boolean) => void;
  setShowSettingsModal: (show: boolean) => void;
}

const initialHud: HudSnapshot = {
  speedKmh: 0,
  maxSpeedKmh: 0,
  distance: 0,
  survivalTimeSec: 0,
  score: 0,
  nitro: 100,
  isBoosting: false,
  nearMissCount: 0,
  difficultyLevel: 1,
  difficultyStageName: 'ROOKIE',
  ultiEnergy: 0,
  ultiActiveId: null,
  ultiRemainingSec: 0,
  ultiDurationSec: 0,
  ultiReady: false,
  orbsCollected: 0,
};

export const useGameStore = create<GameStoreState>((set, get) => ({
  route: 'home',
  runNonce: 0,
  gamePhase: 'idle',
  countdownText: '3',
  hud: { ...initialHud },
  stageNotification: null,
  eventNotification: null,
  ultiActivateTriggerNonce: 0,
  lastRunSummary: null,
  pendingRewardCarIds: [],
  garageInspectCarId: null,
  showNamePrompt: false,
  showUltiModal: false,
  showSettingsModal: false,

  navigate: (route) => {
    if (route === 'game') {
      get().startRace();
      return;
    }
    notificationManager.reset('idle');
    set({ route, gamePhase: 'idle', stageNotification: null, eventNotification: null });
  },

  startRace: () => {
    const nextNonce = get().runNonce + 1;
    notificationManager.reset(`run-${nextNonce}`);
    set({
      route: 'game',
      runNonce: nextNonce,
      gamePhase: 'countdown',
      countdownText: '3',
      hud: { ...initialHud },
      stageNotification: null,
      eventNotification: null,
      pendingRewardCarIds: [],
      showUltiModal: false,
      showSettingsModal: false,
    });
  },

  restartRace: () => {
    const nextNonce = get().runNonce + 1;
    notificationManager.reset(`run-${nextNonce}`);
    set({
      route: 'game',
      runNonce: nextNonce,
      gamePhase: 'countdown',
      countdownText: '3',
      hud: { ...initialHud },
      stageNotification: null,
      eventNotification: null,
      pendingRewardCarIds: [],
      showUltiModal: false,
      showSettingsModal: false,
    });
  },

  setGamePhase: (gamePhase) => set({ gamePhase }),

  setCountdownText: (countdownText) => set({ countdownText }),

  pauseGame: () => {
    const phase = get().gamePhase;
    if (phase === 'playing') {
      set({ gamePhase: 'paused' });
    }
  },

  resumeGame: () => {
    const phase = get().gamePhase;
    if (phase === 'paused') {
      set({ gamePhase: 'playing' });
    }
  },

  updateHud: (hud) => set({ hud }),

  triggerNearMissToast: (bonus) => {
    notificationManager.notifyEvent({
      category: 'near-miss',
      label: `NEAR MISS +${bonus}`,
      color: '#FBBF24',
      durationMs: 1100,
    });
  },

  triggerUltiToast: (label, color = '#00F5FF', dedupKey) => {
    notificationManager.notifyEvent({
      category: 'ulti',
      label,
      color,
      dedupKey,
      durationMs: 1500,
    });
  },

  triggerEventToast: (params) => {
    notificationManager.notifyEvent(params);
  },

  triggerStageTransition: (stageIndex, stageName) => {
    return notificationManager.notifyStageTransition(stageIndex, stageName, 2000);
  },

  requestUltiActivate: () => {
    set((s) => ({ ultiActivateTriggerNonce: s.ultiActivateTriggerNonce + 1 }));
  },

  finishGame: (summary) => {
    set({
      lastRunSummary: summary,
      pendingRewardCarIds: [...summary.newlyUnlockedCarIds],
      gamePhase: 'gameover',
      route: 'gameover',
    });
  },

  dismissCurrentReward: () => {
    set((s) => ({
      pendingRewardCarIds: s.pendingRewardCarIds.slice(1),
    }));
  },

  clearRewards: () => set({ pendingRewardCarIds: [] }),

  openGarageCar: (carId) => {
    set({
      pendingRewardCarIds: [],
      garageInspectCarId: carId,
      route: 'garage',
      gamePhase: 'idle',
    });
  },

  setGarageInspectCarId: (garageInspectCarId) => set({ garageInspectCarId }),

  setShowNamePrompt: (showNamePrompt) => set({ showNamePrompt }),

  setShowUltiModal: (showUltiModal) => set({ showUltiModal }),

  setShowSettingsModal: (showSettingsModal) => set({ showSettingsModal }),
}));

notificationManager.subscribe((snapshot) => {
  useGameStore.setState({
    stageNotification: snapshot.stageNotification,
    eventNotification: snapshot.eventNotification,
  });
});

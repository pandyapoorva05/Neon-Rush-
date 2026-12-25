import { create } from 'zustand';
import { UltiId } from '../config/ultis';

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
  finalScore: number;
  distance: number;
  survivalTimeSec: number;
  maxSpeedKmh: number;
  bestScore: number;
  creditsEarned: number;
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
  nearMissToast: { id: number; bonus: number } | null;
  ultiEventToast: HudToast | null;
  stageToast: HudToast | null;
  ultiActivateTriggerNonce: number;
  lastRunSummary: GameOverSummary | null;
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
  triggerUltiToast: (label: string, color?: string) => void;
  triggerStageToast: (label: string, color?: string) => void;
  requestUltiActivate: () => void;
  finishGame: (summary: GameOverSummary) => void;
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

let toastIdCounter = 1;
let ultiToastIdCounter = 1;
let stageToastIdCounter = 1;

export const useGameStore = create<GameStoreState>((set, get) => ({
  route: 'home',
  runNonce: 0,
  gamePhase: 'idle',
  countdownText: '3',
  hud: { ...initialHud },
  nearMissToast: null,
  ultiEventToast: null,
  stageToast: null,
  ultiActivateTriggerNonce: 0,
  lastRunSummary: null,
  showNamePrompt: false,
  showUltiModal: false,
  showSettingsModal: false,

  navigate: (route) => {
    if (route === 'game') {
      get().startRace();
      return;
    }
    set({ route, gamePhase: 'idle' });
  },

  startRace: () => {
    set((s) => ({
      route: 'game',
      runNonce: s.runNonce + 1,
      gamePhase: 'countdown',
      countdownText: '3',
      hud: { ...initialHud },
      nearMissToast: null,
      ultiEventToast: null,
      stageToast: null,
      showUltiModal: false,
      showSettingsModal: false,
    }));
  },

  restartRace: () => {
    set((s) => ({
      route: 'game',
      runNonce: s.runNonce + 1,
      gamePhase: 'countdown',
      countdownText: '3',
      hud: { ...initialHud },
      nearMissToast: null,
      ultiEventToast: null,
      stageToast: null,
      showUltiModal: false,
      showSettingsModal: false,
    }));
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
    const id = toastIdCounter++;
    set({ nearMissToast: { id, bonus } });
  },

  triggerUltiToast: (label, color) => {
    const id = ultiToastIdCounter++;
    set({ ultiEventToast: { id, label, color } });
  },

  triggerStageToast: (label, color) => {
    const id = stageToastIdCounter++;
    set({ stageToast: { id, label, color } });
  },

  requestUltiActivate: () => {
    set((s) => ({ ultiActivateTriggerNonce: s.ultiActivateTriggerNonce + 1 }));
  },

  finishGame: (summary) => {
    set({
      lastRunSummary: summary,
      gamePhase: 'gameover',
      route: 'gameover',
    });
  },

  setShowNamePrompt: (showNamePrompt) => set({ showNamePrompt }),

  setShowUltiModal: (showUltiModal) => set({ showUltiModal }),

  setShowSettingsModal: (showSettingsModal) => set({ showSettingsModal }),
}));

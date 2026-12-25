import { create } from 'zustand';
import { QualityPreset, ResolvedQuality } from '../config/theme';
import { safeGetStorage, safeSetStorage } from '../utils/storage';
import { resolveQuality } from '../utils/webgl';

const SETTINGS_KEY = 'future_rush_settings_v1';

interface PersistedSettings {
  muted: boolean;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  quality: QualityPreset;
  showFps: boolean;
}

const initialPersisted = safeGetStorage<PersistedSettings>(SETTINGS_KEY, {
  muted: false,
  musicEnabled: true,
  sfxEnabled: true,
  musicVolume: 0.7,
  sfxVolume: 0.85,
  quality: 'auto',
  showFps: false,
});

interface SettingsState extends PersistedSettings {
  resolvedQuality: ResolvedQuality;
  setMuted: (muted: boolean) => void;
  toggleMuted: () => void;
  setMusicEnabled: (enabled: boolean) => void;
  setSfxEnabled: (enabled: boolean) => void;
  setMusicVolume: (vol: number) => void;
  setSfxVolume: (vol: number) => void;
  setQuality: (quality: QualityPreset) => void;
  setShowFps: (show: boolean) => void;
}

function persist(state: PersistedSettings) {
  safeSetStorage<PersistedSettings>(SETTINGS_KEY, state);
}

function snapshotPersisted(s: SettingsState): PersistedSettings {
  return {
    muted: s.muted,
    musicEnabled: s.musicEnabled,
    sfxEnabled: s.sfxEnabled,
    musicVolume: s.musicVolume,
    sfxVolume: s.sfxVolume,
    quality: s.quality,
    showFps: s.showFps,
  };
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...initialPersisted,
  resolvedQuality: resolveQuality(initialPersisted.quality),

  setMuted: (muted) => {
    set({ muted });
    persist({ ...snapshotPersisted(get()), muted });
  },

  toggleMuted: () => {
    const next = !get().muted;
    set({ muted: next });
    persist({ ...snapshotPersisted(get()), muted: next });
  },

  setMusicEnabled: (musicEnabled) => {
    set({ musicEnabled });
    persist({ ...snapshotPersisted(get()), musicEnabled });
  },

  setSfxEnabled: (sfxEnabled) => {
    set({ sfxEnabled });
    persist({ ...snapshotPersisted(get()), sfxEnabled });
  },

  setMusicVolume: (musicVolume) => {
    const clamped = Math.max(0, Math.min(1, musicVolume));
    set({ musicVolume: clamped });
    persist({ ...snapshotPersisted(get()), musicVolume: clamped });
  },

  setSfxVolume: (sfxVolume) => {
    const clamped = Math.max(0, Math.min(1, sfxVolume));
    set({ sfxVolume: clamped });
    persist({ ...snapshotPersisted(get()), sfxVolume: clamped });
  },

  setQuality: (quality) => {
    const resolvedQuality = resolveQuality(quality);
    set({ quality, resolvedQuality });
    persist({ ...snapshotPersisted(get()), quality });
  },

  setShowFps: (showFps) => {
    set({ showFps });
    persist({ ...snapshotPersisted(get()), showFps });
  },
}));

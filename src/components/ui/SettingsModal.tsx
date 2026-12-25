import { Activity, Monitor, Music, Sliders, User, Volume2, X } from 'lucide-react';
import { audioManager } from '../../audio/AudioManager';
import { QualityPreset } from '../../config/theme';
import { useGameStore } from '../../store/useGameStore';
import { useProfileStore } from '../../store/useProfileStore';
import { useSettingsStore } from '../../store/useSettingsStore';

const QUALITY_OPTIONS: QualityPreset[] = ['auto', 'low', 'medium', 'high'];

export function SettingsModal() {
  const showSettingsModal = useGameStore((s) => s.showSettingsModal);
  const setShowSettingsModal = useGameStore((s) => s.setShowSettingsModal);
  const setShowNamePrompt = useGameStore((s) => s.setShowNamePrompt);
  const playerName = useProfileStore((s) => s.playerName);

  const muted = useSettingsStore((s) => s.muted);
  const musicEnabled = useSettingsStore((s) => s.musicEnabled);
  const sfxEnabled = useSettingsStore((s) => s.sfxEnabled);
  const musicVolume = useSettingsStore((s) => s.musicVolume);
  const sfxVolume = useSettingsStore((s) => s.sfxVolume);
  const quality = useSettingsStore((s) => s.quality);
  const showFps = useSettingsStore((s) => s.showFps);

  const setMuted = useSettingsStore((s) => s.setMuted);
  const setMusicEnabled = useSettingsStore((s) => s.setMusicEnabled);
  const setSfxEnabled = useSettingsStore((s) => s.setSfxEnabled);
  const setMusicVolume = useSettingsStore((s) => s.setMusicVolume);
  const setSfxVolume = useSettingsStore((s) => s.setSfxVolume);
  const setQuality = useSettingsStore((s) => s.setQuality);
  const setShowFps = useSettingsStore((s) => s.setShowFps);

  if (!showSettingsModal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="studio-panel max-w-lg w-full rounded-2xl border border-[#A855F7]/35 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-5 h-5 text-[#00F5FF]" />
            <div>
              <div className="text-[10px] font-mono tracking-[0.22em] text-[#A855F7]">
                NEON VELOCITY // CONFIG
              </div>
              <h2 className="font-display text-lg font-extrabold tracking-wider text-white">
                SETTINGS
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioManager.playUiClick();
              setShowSettingsModal(false);
            }}
            aria-label="Close Settings"
            className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto cyber-scroll">
          {/* Master Audio */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Volume2 className="w-4 h-4 text-[#00F5FF]" />
              <span className="text-sm font-medium text-white">Master Audio</span>
            </div>
            <button
              type="button"
              onClick={() => {
                audioManager.unlock();
                setMuted(!muted);
                audioManager.syncSettings();
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold border transition ${
                muted
                  ? 'bg-[#FF3131]/15 border-[#FF3131]/50 text-[#FF3131]'
                  : 'bg-[#00F5FF]/15 border-[#00F5FF]/50 text-[#00F5FF]'
              }`}
            >
              {muted ? 'MUTED' : 'ENABLED'}
            </button>
          </div>

          {/* Music Control */}
          <div className="rounded-xl bg-white/[0.03] border border-white/10 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Music className="w-4 h-4 text-[#A855F7]" />
                <span className="text-sm font-medium text-white">Synthwave Music</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  audioManager.unlock();
                  setMusicEnabled(!musicEnabled);
                  audioManager.syncSettings();
                }}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-bold border transition ${
                  musicEnabled
                    ? 'bg-[#A855F7]/20 border-[#A855F7]/60 text-[#A855F7]'
                    : 'bg-white/5 border-white/15 text-slate-400'
                }`}
              >
                {musicEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(musicVolume * 100)}
                onChange={(e) => {
                  audioManager.unlock();
                  setMusicVolume(Number(e.target.value) / 100);
                  audioManager.syncSettings();
                }}
                className="w-full accent-[#A855F7] cursor-pointer"
              />
              <span className="w-10 text-right text-xs font-mono text-slate-300">
                {Math.round(musicVolume * 100)}%
              </span>
            </div>
          </div>

          {/* SFX Control */}
          <div className="rounded-xl bg-white/[0.03] border border-white/10 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-[#00F5FF]" />
                <span className="text-sm font-medium text-white">Sound Effects & Engine</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  audioManager.unlock();
                  setSfxEnabled(!sfxEnabled);
                  audioManager.syncSettings();
                }}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-bold border transition ${
                  sfxEnabled
                    ? 'bg-[#00F5FF]/20 border-[#00F5FF]/60 text-[#00F5FF]'
                    : 'bg-white/5 border-white/15 text-slate-400'
                }`}
              >
                {sfxEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(sfxVolume * 100)}
                onChange={(e) => {
                  audioManager.unlock();
                  setSfxVolume(Number(e.target.value) / 100);
                  audioManager.syncSettings();
                }}
                className="w-full accent-[#00F5FF] cursor-pointer"
              />
              <span className="w-10 text-right text-xs font-mono text-slate-300">
                {Math.round(sfxVolume * 100)}%
              </span>
            </div>
          </div>

          {/* Graphics Quality */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <Monitor className="w-4 h-4 text-[#3B82F6]" /> Graphics Quality
            </div>
            <div className="grid grid-cols-4 gap-2">
              {QUALITY_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    audioManager.playUiClick();
                    setQuality(opt);
                  }}
                  className={`py-2 rounded-lg text-xs font-mono uppercase border transition ${
                    quality === opt
                      ? 'bg-[#3B82F6]/25 border-[#3B82F6] text-white'
                      : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* FPS & Callsign */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                audioManager.playUiClick();
                setShowFps(!showFps);
              }}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-mono transition ${
                showFps
                  ? 'bg-[#00F5FF]/15 border-[#00F5FF]/50 text-[#00F5FF]'
                  : 'bg-white/[0.04] border-white/10 text-slate-300'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" /> FPS HUD
              </span>
              <span>{showFps ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioManager.playUiClick();
                setShowSettingsModal(false);
                setShowNamePrompt(true);
              }}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl border bg-white/[0.04] border-white/10 hover:border-[#A855F7]/50 text-xs font-mono text-slate-200 transition"
            >
              <span className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#A855F7]" /> TAG
              </span>
              <span className="truncate max-w-[78px] text-[#00F5FF]">{playerName}</span>
            </button>
          </div>
        </div>

        <div className="px-6 py-3.5 border-t border-white/10 flex justify-end bg-black/30">
          <button
            type="button"
            onClick={() => {
              audioManager.playUiClick();
              setShowSettingsModal(false);
            }}
            className="px-5 py-2 rounded-lg bg-[#00F5FF] hover:bg-[#38bdf8] text-[#080811] font-display text-xs font-bold tracking-wider transition"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
}

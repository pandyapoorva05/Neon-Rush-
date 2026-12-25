import { useEffect, useState } from 'react';
import { Flame, Pause, Sliders, Trophy, Volume2, VolumeX, Zap } from 'lucide-react';
import { audioManager } from '../../audio/AudioManager';
import { getTrackById } from '../../config/tracks';
import { getUltiById } from '../../config/ultis';
import { useGameStore } from '../../store/useGameStore';
import { useProfileStore } from '../../store/useProfileStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { UltiIcon } from '../ui/UltiSelectionModal';

function formatSurvivalTime(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function GameHUD() {
  const hud = useGameStore((s) => s.hud);
  const gamePhase = useGameStore((s) => s.gamePhase);
  const countdownText = useGameStore((s) => s.countdownText);
  const nearMissToast = useGameStore((s) => s.nearMissToast);
  const ultiEventToast = useGameStore((s) => s.ultiEventToast);
  const stageToast = useGameStore((s) => s.stageToast);
  const pauseGame = useGameStore((s) => s.pauseGame);
  const requestUltiActivate = useGameStore((s) => s.requestUltiActivate);
  const setShowSettingsModal = useGameStore((s) => s.setShowSettingsModal);

  const selectedTrackId = useProfileStore((s) => s.selectedTrackId);
  const selectedUltiId = useProfileStore((s) => s.selectedUltiId);
  const bestScoreByTrack = useProfileStore((s) => s.bestScoreByTrack);
  const track = getTrackById(selectedTrackId);
  const equippedUlti = getUltiById(selectedUltiId);
  const activeUlti = hud.ultiActiveId ? getUltiById(hud.ultiActiveId) : null;
  const highScore = Math.max(bestScoreByTrack[selectedTrackId] ?? 0, hud.score);

  const muted = useSettingsStore((s) => s.muted);
  const showFps = useSettingsStore((s) => s.showFps);
  const toggleMuted = useSettingsStore((s) => s.toggleMuted);

  const [visibleToast, setVisibleToast] = useState<{ id: number; bonus: number } | null>(null);
  const [visibleUltiToast, setVisibleUltiToast] = useState<{
    id: number;
    label: string;
    color?: string;
  } | null>(null);
  const [visibleStageToast, setVisibleStageToast] = useState<{
    id: number;
    label: string;
    color?: string;
  } | null>(null);
  const [showGoBanner, setShowGoBanner] = useState(false);
  const [fps, setFps] = useState(60);

  useEffect(() => {
    if (!showFps) return;
    let frames = 0;
    let last = performance.now();
    let rafId = 0;
    const loop = () => {
      frames++;
      const now = performance.now();
      if (now - last >= 500) {
        setFps(Math.round((frames * 1000) / (now - last)));
        frames = 0;
        last = now;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [showFps]);

  useEffect(() => {
    if (!nearMissToast) return;
    setVisibleToast(nearMissToast);
    const t = window.setTimeout(() => setVisibleToast(null), 1100);
    return () => window.clearTimeout(t);
  }, [nearMissToast]);

  useEffect(() => {
    if (!ultiEventToast) return;
    setVisibleUltiToast(ultiEventToast);
    const t = window.setTimeout(() => setVisibleUltiToast(null), 1500);
    return () => window.clearTimeout(t);
  }, [ultiEventToast]);

  useEffect(() => {
    if (!stageToast) return;
    setVisibleStageToast(stageToast);
    const t = window.setTimeout(() => setVisibleStageToast(null), 2000);
    return () => window.clearTimeout(t);
  }, [stageToast]);

  useEffect(() => {
    if (gamePhase === 'playing' && countdownText === 'GO!') {
      setShowGoBanner(true);
      const t = window.setTimeout(() => setShowGoBanner(false), 650);
      return () => window.clearTimeout(t);
    }
    setShowGoBanner(false);
  }, [gamePhase, countdownText]);

  const ultiFillPct = activeUlti
    ? Math.max(0, Math.min(100, (hud.ultiRemainingSec / Math.max(0.1, hud.ultiDurationSec)) * 100))
    : Math.max(0, Math.min(100, hud.ultiEnergy));

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5">
      {/* Boost Speed-Lines Overlay */}
      {hud.isBoosting && gamePhase === 'playing' && (
        <div className="nitro-speedlines fixed inset-0 pointer-events-none z-0" />
      )}

      {/* Subtle Time Glitch scanline distortion */}
      {activeUlti?.glitchEffect && gamePhase === 'playing' && (
        <div className="time-glitch-overlay fixed inset-0 pointer-events-none z-0" />
      )}

      {/* Subtle Active Ulti Edge Glow (non-obstructive) */}
      {activeUlti && gamePhase === 'playing' && (
        <div
          className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-300"
          style={{
            boxShadow: `inset 0 0 95px ${activeUlti.color}44`,
            border: `2px solid ${activeUlti.color}55`,
          }}
        />
      )}

      {/* Top HUD Bar */}
      <div className="relative z-10 flex items-start justify-between gap-2 sm:gap-3">
        {/* Score, Best Score, Time & Stage */}
        <div className="glass-panel rounded-2xl px-3.5 sm:px-5 py-2.5 flex items-center gap-3 sm:gap-5">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-mono tracking-[0.2em] text-[#00F5FF]">
              SCORE
              {activeUlti && activeUlti.scoreMultiplier > 1 && (
                <span
                  className="px-1.5 py-0.2 rounded text-[9px] font-bold animate-pulse"
                  style={{ backgroundColor: `${activeUlti.color}33`, color: activeUlti.color }}
                >
                  {activeUlti.scoreMultiplier}X
                </span>
              )}
            </div>
            <div className="font-display text-lg sm:text-2xl font-black text-white leading-tight tabular-nums">
              {hud.score.toLocaleString()}
            </div>
          </div>

          <div className="h-8 w-px bg-white/15" />

          <div>
            <div className="flex items-center gap-1 text-[10px] font-mono tracking-[0.2em] text-[#FBBF24]">
              <Trophy className="w-3 h-3" /> BEST
            </div>
            <div className="font-mono text-xs sm:text-base font-bold text-slate-200 tabular-nums">
              {highScore.toLocaleString()}
            </div>
          </div>

          <div className="hidden sm:block h-8 w-px bg-white/15" />

          <div className="hidden sm:block">
            <div className="text-[10px] font-mono tracking-[0.2em] text-[#A855F7]">TIME</div>
            <div className="font-mono text-sm sm:text-base font-bold text-white tabular-nums">
              {formatSurvivalTime(hud.survivalTimeSec)}
            </div>
          </div>

          <div className="hidden md:block h-8 w-px bg-white/15" />

          <div className="hidden md:block">
            <div className="text-[10px] font-mono tracking-[0.2em] text-[#FF00A8]">STAGE</div>
            <div className="font-display text-xs font-bold tracking-wider text-white">
              {hud.difficultyStageName}
            </div>
          </div>
        </div>

        {/* Track Badge, FPS & Controls */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {showFps && (
            <div className="glass-panel rounded-xl px-2.5 py-2 font-mono text-[11px] text-[#00F5FF] tabular-nums">
              {fps} FPS
            </div>
          )}

          <div className="hidden lg:flex flex-col items-end glass-panel rounded-xl px-3.5 py-2 text-right">
            <span className="font-display text-xs font-bold tracking-wider text-white">
              {track.name}
            </span>
            <span className="font-mono text-[10px] text-[#A855F7]">
              {hud.distance.toLocaleString()} m • {hud.difficultyLevel.toFixed(1)}x
            </span>
          </div>

          <button
            onClick={() => {
              audioManager.unlock();
              toggleMuted();
            }}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="glass-panel p-2.5 sm:p-3 rounded-xl text-slate-200 hover:text-[#00F5FF] hover:border-[#00F5FF]/60 transition"
          >
            {muted ? <VolumeX className="w-5 h-5 text-[#FF3131]" /> : <Volume2 className="w-5 h-5" />}
          </button>

          <button
            onClick={() => {
              audioManager.playUiClick();
              pauseGame();
              setShowSettingsModal(true);
            }}
            aria-label="Settings"
            className="hidden sm:flex glass-panel p-2.5 sm:p-3 rounded-xl text-slate-200 hover:text-[#A855F7] hover:border-[#A855F7]/60 transition"
          >
            <Sliders className="w-5 h-5" />
          </button>

          <button
            onClick={() => {
              audioManager.playUiClick();
              pauseGame();
            }}
            aria-label="Pause Game"
            className="glass-panel p-2.5 sm:p-3 rounded-xl text-white hover:border-[#00F5FF]/60 transition"
          >
            <Pause className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Center Countdown / Stage Transition / Ulti / Near-Miss Popups */}
      <div className="relative z-10 flex flex-col items-center justify-center my-auto">
        {gamePhase === 'countdown' && (
          <div className="font-display text-7xl sm:text-8xl font-black tracking-widest text-white drop-shadow-[0_0_32px_rgba(0,245,255,0.9)] animate-pulse">
            {countdownText}
          </div>
        )}
        {showGoBanner && (
          <div className="font-display text-6xl sm:text-7xl font-black tracking-[0.2em] text-[#00F5FF] drop-shadow-[0_0_30px_rgba(0,245,255,0.85)]">
            OVERDRIVE
          </div>
        )}

        {visibleStageToast && (
          <div
            key={visibleStageToast.id}
            className="glass-panel px-5 py-1.5 rounded-full mb-2 transition-all"
            style={{
              borderColor: visibleStageToast.color ?? '#A855F7',
              boxShadow: `0 0 22px ${(visibleStageToast.color ?? '#A855F7')}55`,
            }}
          >
            <span
              className="font-display text-xs sm:text-sm font-black tracking-[0.2em]"
              style={{ color: visibleStageToast.color ?? '#ffffff' }}
            >
              {visibleStageToast.label}
            </span>
          </div>
        )}

        {visibleUltiToast && (
          <div
            key={visibleUltiToast.id}
            className="glass-panel px-5 py-2 rounded-full flex items-center gap-2 mb-2 animate-pulse"
            style={{
              borderColor: visibleUltiToast.color ?? '#00F5FF',
              boxShadow: `0 0 24px ${(visibleUltiToast.color ?? '#00F5FF')}55`,
            }}
          >
            <span
              className="font-display text-xs sm:text-sm font-black tracking-[0.16em]"
              style={{ color: visibleUltiToast.color ?? '#ffffff' }}
            >
              {visibleUltiToast.label}
            </span>
          </div>
        )}

        {visibleToast && (
          <div
            key={visibleToast.id}
            className="mt-1 glass-panel-pink px-4 py-1.5 rounded-full flex items-center gap-2 animate-bounce"
          >
            <Zap className="w-4 h-4 text-[#FBBF24]" />
            <span className="font-display text-xs sm:text-sm font-bold tracking-wider text-white">
              NEAR MISS +{visibleToast.bonus}
            </span>
          </div>
        )}
      </div>

      {/* Bottom HUD: Nitro, Cyber Overdrive Ulti Bar & Speedometer */}
      <div className="relative z-10 flex items-end justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5">
          {/* Nitro Bar */}
          <div className="glass-panel rounded-2xl px-3.5 sm:px-4 py-2.5 w-44 sm:w-56">
            <div className="flex items-center justify-between mb-1">
              <span className="flex items-center gap-1.5 font-display text-[11px] font-bold tracking-wider text-[#00F5FF]">
                <Flame
                  className={`w-3.5 h-3.5 ${
                    hud.isBoosting ? 'text-[#FF00A8] animate-pulse' : 'text-[#00F5FF]'
                  }`}
                />
                NITRO {hud.isBoosting ? 'ACTIVE' : '[SPACE]'}
              </span>
              <span className="font-mono text-[11px] font-bold text-white">{hud.nitro}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden border border-white/15">
              <div
                className="h-full rounded-full transition-all duration-75"
                style={{
                  width: `${hud.nitro}%`,
                  background: hud.isBoosting
                    ? 'linear-gradient(90deg, #FF00A8, #00F5FF)'
                    : 'linear-gradient(90deg, #A855F7, #00F5FF)',
                  boxShadow: hud.isBoosting
                    ? '0 0 14px rgba(255,0,168,0.9)'
                    : '0 0 8px rgba(0,245,255,0.6)',
                }}
              />
            </div>
          </div>

          {/* CYBER OVERDRIVE (ULTI MODE) Bar & Activation Button */}
          <button
            type="button"
            disabled={!hud.ultiReady || gamePhase !== 'playing'}
            onClick={() => {
              if (hud.ultiReady && gamePhase === 'playing') {
                requestUltiActivate();
              }
            }}
            className={`pointer-events-auto glass-panel rounded-2xl px-3.5 sm:px-4 py-2.5 w-44 sm:w-60 text-left transition-all duration-200 ${
              hud.ultiReady && !activeUlti
                ? 'cursor-pointer animate-pulse hover:scale-[1.02] active:scale-[0.98]'
                : 'cursor-default'
            }`}
            style={{
              borderColor:
                activeUlti?.color ??
                (hud.ultiReady ? equippedUlti.color : 'rgba(168, 85, 247, 0.25)'),
              boxShadow: activeUlti
                ? `0 0 26px ${activeUlti.color}66`
                : hud.ultiReady
                  ? `0 0 24px ${equippedUlti.color}75`
                  : undefined,
            }}
          >
            <div className="flex items-center justify-between mb-1">
              <span
                className="flex items-center gap-1.5 font-display text-[11px] font-bold tracking-wider truncate"
                style={{ color: activeUlti?.color ?? equippedUlti.color }}
              >
                <UltiIcon id={activeUlti?.id ?? equippedUlti.id} className="w-3.5 h-3.5 shrink-0" />
                {activeUlti
                  ? `${activeUlti.shortName} ACTIVE`
                  : hud.ultiReady
                    ? `ULTI READY [E]`
                    : `${equippedUlti.shortName}`}
              </span>
              <span className="font-mono text-[11px] font-bold text-white tabular-nums">
                {activeUlti ? `${hud.ultiRemainingSec.toFixed(1)}s` : `${hud.ultiEnergy}%`}
              </span>
            </div>

            <div className="relative h-2.5 w-full rounded-full bg-white/10 overflow-hidden border border-white/15">
              {!activeUlti && equippedUlti.energyCost < 100 && (
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-white/60 z-10"
                  style={{ left: `${equippedUlti.energyCost}%` }}
                />
              )}
              <div
                className="h-full rounded-full transition-all duration-100"
                style={{
                  width: `${ultiFillPct}%`,
                  background: `linear-gradient(90deg, ${
                    activeUlti?.color ?? equippedUlti.color
                  }, ${activeUlti?.secondaryColor ?? equippedUlti.secondaryColor})`,
                  boxShadow: `0 0 12px ${activeUlti?.color ?? equippedUlti.color}`,
                }}
              />
            </div>
          </button>
        </div>

        {/* Right: Digital Speedometer */}
        <div className="glass-panel rounded-2xl px-3.5 sm:px-6 py-2.5 text-right min-w-[110px] sm:min-w-[165px]">
          <div className="font-display text-3xl sm:text-5xl font-black tracking-tight text-white leading-none tabular-nums">
            {hud.speedKmh}
          </div>
          <div className="flex items-center justify-end gap-2 mt-1">
            <span className="sm:hidden font-mono text-[10px] text-slate-300">
              {formatSurvivalTime(hud.survivalTimeSec)}
            </span>
            <span className="font-mono text-[11px] tracking-[0.25em] text-[#00F5FF]">KM/H</span>
            {hud.nearMissCount > 0 && (
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#FF00A8]/20 text-[#FF00A8]">
                NM {hud.nearMissCount}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

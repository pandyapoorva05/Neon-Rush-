import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  Car,
  ChevronRight,
  Compass,
  FastForward,
  HelpCircle,
  Play,
  Sliders,
  Trophy,
  Wrench,
} from 'lucide-react';
import { audioManager } from '../../audio/AudioManager';
import { CARS, getCarById, getClassMeta } from '../../config/cars';
import { QUALITY_CONFIGS } from '../../config/theme';
import { getTrackById } from '../../config/tracks';
import { getUltiById } from '../../config/ultis';
import { useCountUp } from '../../hooks/useCountUp';
import { HomeScene } from '../../scenes/HomeScene';
import { useGameStore } from '../../store/useGameStore';
import { getNextUnlockCandidate, useProfileStore } from '../../store/useProfileStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { checkWebGLSupport } from '../../utils/webgl';
import { WebGLFallback } from '../ErrorBoundary';
import { NVMonogram } from '../ui/NVLogo';
import { UltiIcon } from '../ui/UltiSelectionModal';

const LAUNCH_STEPS = [
  'INITIALIZING NEON VELOCITY...',
  'ESTABLISHING NEURAL LINK...',
  'VELOCITY SYSTEM ONLINE.',
];

const LAUNCH_SEEN_KEY = 'neon_velocity_seen_launch_v1';

export function HomeScreen() {
  const startRace = useGameStore((s) => s.startRace);
  const navigate = useGameStore((s) => s.navigate);
  const setShowUltiModal = useGameStore((s) => s.setShowUltiModal);
  const setShowSettingsModal = useGameStore((s) => s.setShowSettingsModal);

  const selectedCarId = useProfileStore((s) => s.selectedCarId);
  const unlockedCarIds = useProfileStore((s) => s.unlockedCarIds);
  const careerPoints = useProfileStore((s) => s.careerPoints);
  const selectedTrackId = useProfileStore((s) => s.selectedTrackId);
  const selectedUltiId = useProfileStore((s) => s.selectedUltiId);
  const bestScoreByTrack = useProfileStore((s) => s.bestScoreByTrack);
  const totalDistance = useProfileStore((s) => s.totalDistance);
  const bestSpeedKmh = useProfileStore((s) => s.bestSpeedKmh);

  const resolvedQuality = useSettingsStore((s) => s.resolvedQuality);
  const qualityCfg = QUALITY_CONFIGS[resolvedQuality];
  const webgl = useMemo(() => checkWebGLSupport(), []);

  const activeCar = getCarById(selectedCarId);
  const activeClassMeta = getClassMeta(activeCar.vehicleClass);
  const nextUnlock = useMemo(
    () => getNextUnlockCandidate(careerPoints, unlockedCarIds),
    [careerPoints, unlockedCarIds]
  );
  const activeTrack = getTrackById(selectedTrackId);
  const activeUlti = getUltiById(selectedUltiId);
  const bestTrackScore = bestScoreByTrack[selectedTrackId] ?? 0;

  const animatedBestScore = useCountUp(bestTrackScore, 700);
  const animatedDistMeters = useCountUp(totalDistance, 750);
  const animatedBestSpeed = useCountUp(bestSpeedKmh, 650);

  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const [isLaunching, setIsLaunching] = useState(false);
  const [launchStepIdx, setLaunchStepIdx] = useState(0);
  const [canSkipLaunch, setCanSkipLaunch] = useState(false);
  const launchTimersRef = useRef<number[]>([]);

  useEffect(() => {
    try {
      setCanSkipLaunch(window.localStorage.getItem(LAUNCH_SEEN_KEY) === '1');
    } catch {
      setCanSkipLaunch(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      for (const id of launchTimersRef.current) window.clearTimeout(id);
    };
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const onMove = (e: PointerEvent) => {
      if (spotlightRef.current) {
        spotlightRef.current.style.background = `radial-gradient(520px circle at ${e.clientX}px ${e.clientY}px, rgba(0, 245, 255, 0.08), rgba(168, 85, 247, 0.04) 40%, transparent 72%)`;
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const clearLaunchTimers = () => {
    for (const id of launchTimersRef.current) window.clearTimeout(id);
    launchTimersRef.current = [];
  };

  const skipLaunch = () => {
    clearLaunchTimers();
    setIsLaunching(false);
    startRace();
  };

  const handleLaunchPlay = () => {
    if (isLaunching) return;
    audioManager.unlock();
    audioManager.playUiClick();

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      startRace();
      return;
    }

    setIsLaunching(true);
    setLaunchStepIdx(0);
    audioManager.playCountdown(false);

    const t1 = window.setTimeout(() => {
      setLaunchStepIdx(1);
      audioManager.playCountdown(false);
    }, 520);

    const t2 = window.setTimeout(() => {
      setLaunchStepIdx(2);
      audioManager.playUltiActivate();
      try {
        window.localStorage.setItem(LAUNCH_SEEN_KEY, '1');
      } catch {
        // Ignore storage error
      }
    }, 1050);

    const t3 = window.setTimeout(() => {
      setIsLaunching(false);
      startRace();
    }, 1620);

    launchTimersRef.current = [t1, t2, t3];
  };

  return (
    <div className="relative w-full h-full bg-[#080811] overflow-y-auto cyber-scroll">
      {/* Full-Bleed 3D Cyberpunk Hero & Vehicle Stage */}
      <div className="fixed inset-0 z-0">
        {webgl.supported ? (
          <Canvas
            dpr={qualityCfg.dpr}
            gl={{ antialias: qualityCfg.antialias, powerPreference: 'high-performance' }}
            camera={{ position: [0.25, 1.52, 5.15], fov: 40, near: 0.2, far: 120 }}
          >
            <HomeScene isLaunching={isLaunching} />
          </Canvas>
        ) : (
          <WebGLFallback reason={webgl.reason} />
        )}
      </div>

      {/* Atmospheric Vignette, Subtle Digital Rain & Cursor Reactive Lighting */}
      <div className="pointer-events-none fixed inset-0 z-[1] digital-rain-overlay opacity-75" />
      <div
        className="pointer-events-none fixed inset-0 z-[2]"
        style={{
          background:
            'linear-gradient(90deg, rgba(8,8,17,0.92) 0%, rgba(8,8,17,0.72) 38%, rgba(8,8,17,0.18) 72%, rgba(8,8,17,0.55) 100%)',
        }}
      />
      <div
        className="pointer-events-none fixed inset-0 z-[2]"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 52%, rgba(8,8,17,0.82) 100%)',
        }}
      />
      <div ref={spotlightRef} className="pointer-events-none fixed inset-0 z-[3]" />

      {/* Main Content Container */}
      <div
        className={`relative z-10 max-w-7xl mx-auto min-h-full px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-6 flex flex-col justify-between gap-4 transition-opacity duration-500 ${
          isLaunching ? 'opacity-15 pointer-events-none' : 'opacity-100'
        }`}
      >
        {/* Hero Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center my-auto py-2">
          {/* Left Column: Branding, Primary CTA, Cyber Overdrive, Secondary Nav */}
          <section className="lg:col-span-5 flex flex-col items-center lg:items-start text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#A855F7]/15 border border-[#A855F7]/45 text-[#00F5FF] text-[11px] font-mono tracking-[0.22em] uppercase mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF00A8] animate-pulse" />
              BEYOND THE SPEED OF LIGHT.
            </div>

            {/* Slanted Futuristic NEON VELOCITY Logo */}
            <h1 className="font-display italic -skew-x-6 text-4xl sm:text-5xl xl:text-[58px] font-black tracking-[0.1em] leading-[0.98] digital-title-reveal title-neon-glow mb-3">
              <span className="text-[#00F5FF]">NEON</span>{' '}
              <span className="block sm:inline text-transparent bg-clip-text bg-gradient-to-r from-[#3B82F6] via-[#A855F7] to-[#FF00A8]">
                VELOCITY
              </span>
            </h1>

            <div className="font-display text-xs sm:text-sm font-bold tracking-[0.18em] text-[#00F5FF] mb-1.5">
              THE FUTURE HAS NO SPEED LIMIT.
            </div>
            <p className="text-slate-300 text-sm sm:text-base max-w-md leading-relaxed mb-6">
              Race beyond reality. Break the system. Enter the overdrive.
            </p>

            {/* Primary CTA: Dominant Angular ENTER THE OVERDRIVE Button */}
            <div className="w-full max-w-md space-y-3 mb-4">
              <button
                type="button"
                onClick={handleLaunchPlay}
                onMouseEnter={() => audioManager.playUiHover()}
                className="group relative overflow-hidden btn-cyber-angular h-14 w-full bg-gradient-to-r from-[#00F5FF] via-[#22d3ee] to-[#3B82F6] text-[#080811] font-display font-black text-sm sm:text-base tracking-[0.16em] inline-flex items-center justify-center gap-2.5 transition-all duration-200 shadow-[0_0_32px_rgba(0,245,255,0.45)] hover:shadow-[0_0_44px_rgba(0,245,255,0.75)] hover:scale-[1.015] active:scale-[0.98]"
              >
                <span className="energy-sweep-bar pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-white/55 to-transparent" />
                <Play className="w-4 h-4 fill-current shrink-0" />
                <span>ENTER THE OVERDRIVE</span>
                <ChevronRight className="w-5 h-5 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
              </button>

              {/* Selected Cyber Overdrive Ulti Loadout Card */}
              <button
                type="button"
                onClick={() => {
                  audioManager.playUiClick();
                  setShowUltiModal(true);
                }}
                onMouseEnter={() => audioManager.playUiHover()}
                className="group w-full rounded-xl bg-[#0d0e1c]/85 hover:bg-[#151730] border px-4 py-3 flex items-center justify-between gap-3 transition-all duration-200"
                style={{
                  borderColor: `${activeUlti.color}66`,
                  boxShadow: `0 0 22px ${activeUlti.color}1f`,
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center border shrink-0 transition-transform group-hover:scale-105"
                    style={{
                      backgroundColor: `${activeUlti.color}22`,
                      borderColor: `${activeUlti.color}70`,
                      color: activeUlti.color,
                    }}
                  >
                    <UltiIcon id={activeUlti.id} className="w-4 h-4" />
                  </div>
                  <div className="text-left min-w-0">
                    <div className="text-[10px] font-mono tracking-[0.2em] text-slate-400 uppercase">
                      CYBER OVERDRIVE // SELECT ULTI
                    </div>
                    <div className="font-display text-xs sm:text-sm font-bold text-[#F1F5FF] truncate">
                      {activeUlti.name}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono text-[11px] font-bold" style={{ color: activeUlti.color }}>
                    {activeUlti.durationSec}s • {activeUlti.energyCost}%
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 group-hover:text-white transition-colors">
                    CHANGE ›
                  </div>
                </div>
              </button>
            </div>

            {/* Secondary Action Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full max-w-md">
              <button
                type="button"
                onClick={() => {
                  audioManager.playUiClick();
                  navigate('leaderboard');
                }}
                onMouseEnter={() => audioManager.playUiHover()}
                className="h-10 px-2 rounded-lg bg-[#0d0e1c]/80 hover:bg-[#161830] border border-white/15 hover:border-[#00F5FF]/60 text-[11px] font-medium text-slate-200 hover:text-white inline-flex items-center justify-center gap-1.5 transition"
              >
                <Trophy className="w-3.5 h-3.5 text-[#00F5FF] shrink-0" />
                <span className="truncate">RANKINGS</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioManager.playUiClick();
                  navigate('about');
                }}
                onMouseEnter={() => audioManager.playUiHover()}
                className="h-10 px-2 rounded-lg bg-[#0d0e1c]/80 hover:bg-[#161830] border border-white/15 hover:border-[#A855F7]/60 text-[11px] font-medium text-slate-200 hover:text-white inline-flex items-center justify-center gap-1.5 transition"
              >
                <HelpCircle className="w-3.5 h-3.5 text-[#A855F7] shrink-0" />
                <span className="truncate">HOW TO PLAY</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioManager.playUiClick();
                  setShowSettingsModal(true);
                }}
                onMouseEnter={() => audioManager.playUiHover()}
                className="h-10 px-2 rounded-lg bg-[#0d0e1c]/80 hover:bg-[#161830] border border-white/15 hover:border-[#FF00A8]/60 text-[11px] font-medium text-slate-200 hover:text-white inline-flex items-center justify-center gap-1.5 transition"
              >
                <Sliders className="w-3.5 h-3.5 text-[#FF00A8] shrink-0" />
                <span className="truncate">SETTINGS</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioManager.playUiClick();
                  navigate('garage');
                }}
                onMouseEnter={() => audioManager.playUiHover()}
                className="h-10 px-2 rounded-lg bg-[#0d0e1c]/80 hover:bg-[#161830] border border-white/15 hover:border-[#3B82F6]/60 text-[11px] font-medium text-slate-200 hover:text-white inline-flex items-center justify-center gap-1.5 transition"
              >
                <Wrench className="w-3.5 h-3.5 text-[#3B82F6] shrink-0" />
                <span className="truncate">GARAGE</span>
              </button>
            </div>
          </section>

          {/* Right Column: Open 3D Vehicle Stage Space + Holographic Spec Overlay */}
          <section className="lg:col-span-7 flex flex-col justify-between min-h-[250px] sm:min-h-[300px] lg:min-h-[410px] pointer-events-none">
            <div className="flex justify-center lg:justify-end">
              <div className="holo-card rounded-xl px-4 py-2.5 inline-flex items-center gap-4 pointer-events-auto">
                <div>
                  <div className="text-[10px] font-mono tracking-[0.22em] text-[#C9FF00]">
                    {activeCar.manufacturer} • {activeClassMeta.label}
                  </div>
                  <div className="font-display text-lg sm:text-xl font-black tracking-wider text-[#F1F5FF]">
                    {String(activeCar.number).padStart(2, '0')} — {activeCar.name}
                  </div>
                </div>
                <div className="h-8 w-px bg-white/15" />
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playUiClick();
                    navigate('garage');
                  }}
                  className="text-[11px] font-mono text-[#00F5FF] hover:text-[#C9FF00] transition-colors"
                >
                  {unlockedCarIds.length}/{CARS.length} GARAGE ›
                </button>
              </div>
            </div>

            <div className="mt-auto flex justify-center lg:justify-end">
              <div className="holo-card rounded-xl px-4 py-3 w-full max-w-md pointer-events-auto">
                <div className="grid grid-cols-5 gap-2.5">
                  {[
                    { label: 'SPD', val: activeCar.stats.topSpeed, color: '#C9FF00' },
                    { label: 'ACC', val: activeCar.stats.acceleration, color: '#00F5FF' },
                    { label: 'HDL', val: activeCar.stats.handling, color: '#3B82F6' },
                    { label: 'ENG', val: activeCar.stats.energyEfficiency, color: '#A855F7' },
                    { label: 'DUR', val: activeCar.stats.durability, color: '#FF00A8' },
                  ].map((stat) => (
                    <div key={stat.label}>
                      <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                        <span className="text-slate-400">{stat.label}</span>
                        <span className="text-white font-bold tabular-nums">{stat.val}</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${stat.val}%`,
                            backgroundColor: stat.color,
                            boxShadow: `0 0 8px ${stat.color}`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Bottom: 3 Symmetrical Holographic Dashboard Panels */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
          <button
            type="button"
            onClick={() => {
              audioManager.playUiClick();
              navigate('garage');
            }}
            onMouseEnter={() => audioManager.playUiHover()}
            className="holo-card h-full min-h-[96px] p-4 sm:p-5 rounded-xl text-left flex flex-col justify-between hover:border-[#00F5FF]/50 transition-all duration-200 group"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#00F5FF]">
                Neon Garage
              </span>
              <Car className="w-4 h-4 text-[#00F5FF] opacity-80 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <div className="min-w-0">
                <div className="font-display text-sm sm:text-base font-bold tracking-wide text-[#F1F5FF] truncate">
                  {String(activeCar.number).padStart(2, '0')} — {activeCar.name}
                </div>
                <div className="text-xs text-slate-400 mt-0.5 truncate">
                  {nextUnlock
                    ? `Next: ${nextUnlock.car.name} (${nextUnlock.remainingPoints.toLocaleString()} pts)`
                    : `Full Collection (${unlockedCarIds.length}/${CARS.length})`}
                </div>
              </div>
              <span className="font-mono text-xs text-[#C9FF00] shrink-0">
                {careerPoints.toLocaleString()} PTS
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              audioManager.playUiClick();
              navigate('tracks');
            }}
            onMouseEnter={() => audioManager.playUiHover()}
            className="holo-card h-full min-h-[96px] p-4 sm:p-5 rounded-xl text-left flex flex-col justify-between hover:border-[#FF00A8]/50 transition-all duration-200 group"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#FF00A8]">
                Cyber Circuit
              </span>
              <Compass className="w-4 h-4 text-[#FF00A8] opacity-80 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <div className="min-w-0">
                <div className="font-display text-sm sm:text-base font-bold tracking-wide text-[#F1F5FF] truncate">
                  {activeTrack.name}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {activeTrack.difficultyLabel} • {activeTrack.scoreMultiplier.toFixed(2)}x
                </div>
              </div>
              <span className="font-mono text-xs text-[#FBBF24] tabular-nums shrink-0">
                {animatedBestScore.toLocaleString()} PTS
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              audioManager.playUiClick();
              navigate('leaderboard');
            }}
            onMouseEnter={() => audioManager.playUiHover()}
            className="holo-card h-full min-h-[96px] p-4 sm:p-5 rounded-xl text-left flex flex-col justify-between hover:border-[#A855F7]/50 transition-all duration-200 group"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#A855F7]">
                Velocity Rankings
              </span>
              <Trophy className="w-4 h-4 text-[#A855F7] opacity-80 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <div className="min-w-0">
                <div className="font-display text-sm sm:text-base font-bold tracking-wide text-[#F1F5FF] tabular-nums">
                  {(animatedDistMeters / 1000).toFixed(2)} KM
                </div>
                <div className="text-xs text-slate-400 mt-0.5">Peak {animatedBestSpeed} KM/H</div>
              </div>
              <span className="font-mono text-xs text-[#A855F7] shrink-0">RANKINGS ›</span>
            </div>
          </button>
        </section>
      </div>

      {/* Cinematic Game-Launch Initialization Sequence Overlay */}
      {isLaunching && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/35 backdrop-blur-[2px] p-6">
          <div className="holo-card rounded-2xl px-7 py-6 max-w-md w-full text-center border-[#00F5FF]/60 shadow-[0_0_48px_rgba(0,245,255,0.28)] flex flex-col items-center">
            <NVMonogram size="md" animated />
            <div className="font-mono text-[11px] tracking-[0.3em] text-[#A855F7] mt-3 mb-1.5">
              NEON VELOCITY // LAUNCH SEQUENCE
            </div>
            <div className="font-display text-lg sm:text-xl font-black tracking-[0.12em] text-[#00F5FF] animate-pulse mb-4">
              {LAUNCH_STEPS[launchStepIdx]}
            </div>
            <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden mb-4">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#00F5FF] via-[#A855F7] to-[#FF00A8] transition-all duration-500"
                style={{ width: `${((launchStepIdx + 1) / LAUNCH_STEPS.length) * 100}%` }}
              />
            </div>
            {canSkipLaunch && (
              <button
                type="button"
                onClick={skipLaunch}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-mono text-slate-200 transition"
              >
                <FastForward className="w-3.5 h-3.5 text-[#00F5FF]" /> SKIP SEQUENCE
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

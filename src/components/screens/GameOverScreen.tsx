import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import {
  Award,
  CheckCircle2,
  Coins,
  Gauge,
  Home,
  Route,
  RotateCcw,
  Trophy,
  Wrench,
} from 'lucide-react';
import { getCarById, getClassMeta } from '../../config/cars';
import { useGameStore } from '../../store/useGameStore';
import { getNextUnlockCandidate, useProfileStore } from '../../store/useProfileStore';

function formatCarNumber(num: string | number): string {
  return String(num).padStart(2, '0');
}

export function GameOverScreen() {
  const lastRunSummary = useGameStore((s) => s.lastRunSummary);
  const pendingRewardCarIds = useGameStore((s) => s.pendingRewardCarIds);
  const restartRace = useGameStore((s) => s.restartRace);
  const navigate = useGameStore((s) => s.navigate);
  const openGarageCar = useGameStore((s) => s.openGarageCar);
  const setShowNamePrompt = useGameStore((s) => s.setShowNamePrompt);

  const hasSetPlayerName = useProfileStore((s) => s.hasSetPlayerName);
  const careerPoints = useProfileStore((s) => s.careerPoints);
  const unlockedCarIds = useProfileStore((s) => s.unlockedCarIds);
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (cardRef.current && !prefersReducedMotion) {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, scale: 0.96, y: 16 },
        { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: 'power3.out' }
      );
    }
  }, []);

  useEffect(() => {
    if (!hasSetPlayerName && pendingRewardCarIds.length === 0) {
      const t = window.setTimeout(() => setShowNamePrompt(true), 550);
      return () => window.clearTimeout(t);
    }
  }, [hasSetPlayerName, pendingRewardCarIds.length, setShowNamePrompt]);

  const summary = lastRunSummary ?? {
    runId: 'run-0',
    finalScore: 0,
    distance: 0,
    survivalTimeSec: 0,
    maxSpeedKmh: 0,
    bestScore: 0,
    creditsEarned: 0,
    careerPointsEarned: 0,
    totalCareerPoints: careerPoints,
    newlyUnlockedCarIds: [],
    nearMissCount: 0,
    highestDifficultyStage: 'ROOKIE',
    ultisUsed: [],
    isNewRecord: false,
  };

  const newlyUnlockedCars = useMemo(
    () => summary.newlyUnlockedCarIds.map((id) => getCarById(id)),
    [summary.newlyUnlockedCarIds]
  );

  const nextUnlock = useMemo(
    () => getNextUnlockCandidate(summary.totalCareerPoints, unlockedCarIds),
    [summary.totalCareerPoints, unlockedCarIds]
  );

  const nextProgressPct = useMemo(() => {
    if (!nextUnlock) return 100;
    return Math.min(
      100,
      Math.round((summary.totalCareerPoints / Math.max(1, nextUnlock.car.unlockPoints)) * 100)
    );
  }, [nextUnlock, summary.totalCareerPoints]);

  return (
    <div className="w-full h-full flex items-center justify-center p-4 pt-20 pb-8 overflow-y-auto cyber-scroll bg-[#090a0f]">
      <div
        ref={cardRef}
        className="w-full max-w-3xl bg-[#0d0f15] border border-white/12 rounded-xl overflow-hidden shadow-2xl"
      >
        <div className="h-1 w-full bg-[#C9FF00]" />

        <div className="p-6 sm:p-8 space-y-6">
          {/* Editorial Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <div className="font-mono text-[11px] tracking-[0.28em] text-[#FF3131] uppercase">
                GAME OVER // TELEMETRY LOGGED
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-black tracking-wider text-white mt-0.5">
                SYSTEM FAILURE
              </h1>
            </div>

            {summary.isNewRecord && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded bg-[#C9FF00]/15 border border-[#C9FF00]/50 text-[#C9FF00] font-mono text-xs font-bold tracking-widest self-start sm:self-auto">
                <Award className="w-4 h-4" /> NEW SECTOR RECORD
              </div>
            )}
          </div>

          {/* Primary Score + Career Progression Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-lg bg-[#12151e] border border-white/10 p-5 flex flex-col justify-between">
              <div>
                <div className="text-[11px] font-mono tracking-[0.24em] text-slate-400">
                  MATCH SCORE
                </div>
                <div className="font-display text-4xl sm:text-5xl font-black text-white tabular-nums mt-1">
                  {summary.finalScore.toLocaleString()}
                </div>
              </div>
              <div className="flex items-center justify-between text-xs font-mono text-slate-400 pt-3 mt-3 border-t border-white/10">
                <span>BEST TRACK SCORE</span>
                <span className="text-white font-bold">{summary.bestScore.toLocaleString()}</span>
              </div>
            </div>

            <div className="rounded-lg bg-[#12151e] border border-[#C9FF00]/25 p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono tracking-[0.24em] text-[#C9FF00]">
                  <span>CAREER PROGRESSION</span>
                  <span>+{summary.careerPointsEarned.toLocaleString()} EARNED</span>
                </div>
                <div className="font-display text-3xl sm:text-4xl font-black text-[#C9FF00] tabular-nums mt-1">
                  {summary.totalCareerPoints.toLocaleString()}
                  <span className="text-xs font-mono text-slate-400 ml-2 font-normal">
                    LIFETIME PTS
                  </span>
                </div>
              </div>

              {nextUnlock ? (
                <div className="pt-3 mt-3 border-t border-white/10 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-300">
                      NEXT: {formatCarNumber(nextUnlock.car.number)} — {nextUnlock.car.name}
                    </span>
                    <span className="text-[#C9FF00] font-bold">
                      {nextUnlock.remainingPoints.toLocaleString()} PTS LEFT
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-[#C9FF00]"
                      style={{ width: `${nextProgressPct}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="pt-3 mt-3 border-t border-white/10 text-xs font-mono text-[#C9FF00]">
                  FULL 24-VEHICLE ROSTER UNLOCKED
                </div>
              )}
            </div>
          </div>

          {/* Newly Unlocked Vehicles Banner */}
          {newlyUnlockedCars.length > 0 && (
            <div className="rounded-lg bg-[#C9FF00]/10 border border-[#C9FF00]/45 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-[0.2em] text-[#C9FF00]">
                <CheckCircle2 className="w-4 h-4" />
                NEWLY UNLOCKED VEHICLES ({newlyUnlockedCars.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {newlyUnlockedCars.map((car) => {
                  const cls = getClassMeta(car.vehicleClass);
                  return (
                    <button
                      key={car.id}
                      onClick={() => openGarageCar(car.id)}
                      className="p-2.5 rounded bg-[#0d0f15] border border-white/15 hover:border-[#C9FF00] text-left flex items-center justify-between transition"
                    >
                      <div>
                        <div className="font-display text-sm font-black text-white">
                          {formatCarNumber(car.number)} — {car.name}
                        </div>
                        <div className="text-[10px] font-mono text-slate-400">
                          {cls.label}
                        </div>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-[#C9FF00]">
                        VIEW →
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Match Telemetry Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-lg bg-[#12151e] border border-white/10 p-3.5">
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
                <Route className="w-3.5 h-3.5 text-slate-300" /> DISTANCE
              </div>
              <div className="font-display text-lg font-bold text-white tabular-nums mt-1">
                {summary.distance.toLocaleString()} M
              </div>
            </div>

            <div className="rounded-lg bg-[#12151e] border border-white/10 p-3.5">
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
                <Gauge className="w-3.5 h-3.5 text-slate-300" /> TOP SPEED
              </div>
              <div className="font-display text-lg font-bold text-white tabular-nums mt-1">
                {summary.maxSpeedKmh} KM/H
              </div>
            </div>

            <div className="rounded-lg bg-[#12151e] border border-white/10 p-3.5">
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
                <Trophy className="w-3.5 h-3.5 text-slate-300" /> STAGE REACHED
              </div>
              <div className="font-display text-sm font-bold text-white truncate mt-1.5">
                {summary.highestDifficultyStage}
              </div>
            </div>

            <div className="rounded-lg bg-[#12151e] border border-white/10 p-3.5">
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-amber-300">
                <Coins className="w-3.5 h-3.5 text-amber-400" /> NEON CREDITS
              </div>
              <div className="font-display text-lg font-bold text-amber-300 tabular-nums mt-1">
                +{summary.creditsEarned.toLocaleString()} NC
              </div>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2 border-t border-white/10">
            <button
              onClick={restartRace}
              className="w-full sm:flex-1 py-3 px-4 rounded-md font-display text-sm font-black tracking-[0.14em] uppercase bg-[#C9FF00] text-black hover:bg-[#d8ff3b] transition flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              REINITIALIZE
            </button>
            <button
              onClick={() => navigate('garage')}
              className="w-full sm:flex-1 py-3 px-4 rounded-md font-display text-sm font-black tracking-[0.14em] uppercase bg-[#141720] border border-white/20 text-white hover:border-[#C9FF00] transition flex items-center justify-center gap-2"
            >
              <Wrench className="w-4 h-4 text-[#C9FF00]" />
              NEON GARAGE
            </button>
            <button
              onClick={() => navigate('home')}
              className="w-full sm:flex-1 py-3 px-4 rounded-md font-display text-sm font-black tracking-[0.14em] uppercase bg-[#11131a] border border-white/12 text-slate-300 hover:text-white hover:border-white/30 transition flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4" />
              CONTINUE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

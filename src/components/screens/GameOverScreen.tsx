import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  Award,
  Clock,
  Coins,
  Gauge,
  Home,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trophy,
  Wrench,
} from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { useProfileStore } from '../../store/useProfileStore';
import { GlassPanel } from '../ui/GlassPanel';
import { NeonButton } from '../ui/NeonButton';

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function GameOverScreen() {
  const lastRunSummary = useGameStore((s) => s.lastRunSummary);
  const restartRace = useGameStore((s) => s.restartRace);
  const navigate = useGameStore((s) => s.navigate);
  const setShowNamePrompt = useGameStore((s) => s.setShowNamePrompt);

  const hasSetPlayerName = useProfileStore((s) => s.hasSetPlayerName);
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, scale: 0.94, y: 20 },
        { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: 'power3.out' }
      );
    }
    if (!hasSetPlayerName) {
      const t = window.setTimeout(() => setShowNamePrompt(true), 600);
      return () => window.clearTimeout(t);
    }
  }, [hasSetPlayerName, setShowNamePrompt]);

  const summary = lastRunSummary ?? {
    finalScore: 0,
    distance: 0,
    survivalTimeSec: 0,
    maxSpeedKmh: 0,
    bestScore: 0,
    creditsEarned: 0,
    nearMissCount: 0,
    highestDifficultyStage: 'ROOKIE',
    ultisUsed: [],
    isNewRecord: false,
  };

  return (
    <div className="w-full h-full flex items-center justify-center p-4 pt-24 pb-8 overflow-y-auto cyber-scroll bg-[#080811] bg-[radial-gradient(circle_at_center,_rgba(255,49,49,0.14)_0%,_rgba(168,85,247,0.1)_35%,_rgba(8,8,17,0.98)_75%)]">
      <div ref={cardRef} className="w-full max-w-2xl">
        <GlassPanel accent="pink" className="p-6 sm:p-8 text-center border-[#FF3131]/40">
          {summary.isNewRecord && (
            <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#FBBF24]/20 border border-[#FBBF24]/60 text-[#FBBF24] font-display text-xs font-bold tracking-[0.2em] mb-3 animate-pulse">
              <Award className="w-4 h-4" /> NEW SECTOR RECORD
            </div>
          )}

          <div className="font-mono text-xs tracking-[0.32em] text-[#FF3131] mb-1">
            GAME OVER // NEURAL LINK SEVERED
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-black tracking-wider text-white cyber-glitch-subtle mb-5">
            SYSTEM FAILURE
          </h1>

          {/* Final Score Spotlight */}
          <div className="rounded-2xl bg-black/50 border border-[#00F5FF]/35 p-5 mb-5">
            <div className="text-xs font-mono tracking-[0.25em] text-[#00F5FF] mb-1">
              FINAL SCORE
            </div>
            <div className="font-display text-4xl sm:text-6xl font-black text-white drop-shadow-[0_0_20px_rgba(0,245,255,0.45)] tabular-nums">
              {summary.finalScore.toLocaleString()}
            </div>
          </div>

          {/* Telemetry Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5">
              <Trophy className="w-4 h-4 text-[#FBBF24] mx-auto mb-1" />
              <div className="text-[10px] font-mono text-slate-400">BEST SCORE</div>
              <div className="font-display text-base sm:text-lg font-bold text-white tabular-nums">
                {summary.bestScore.toLocaleString()}
              </div>
            </div>

            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5">
              <Clock className="w-4 h-4 text-[#00F5FF] mx-auto mb-1" />
              <div className="text-[10px] font-mono text-slate-400">SURVIVAL TIME</div>
              <div className="font-display text-base sm:text-lg font-bold text-white tabular-nums">
                {formatDuration(summary.survivalTimeSec)}
              </div>
            </div>

            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5">
              <ShieldAlert className="w-4 h-4 text-[#A855F7] mx-auto mb-1" />
              <div className="text-[10px] font-mono text-slate-400">HIGHEST STAGE</div>
              <div className="font-display text-sm sm:text-base font-bold text-[#A855F7]">
                {summary.highestDifficultyStage}
              </div>
            </div>

            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5">
              <Gauge className="w-4 h-4 text-[#FF00A8] mx-auto mb-1" />
              <div className="text-[10px] font-mono text-slate-400">MAX SPEED</div>
              <div className="font-display text-base sm:text-lg font-bold text-white tabular-nums">
                {summary.maxSpeedKmh} KM/H
              </div>
            </div>

            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5">
              <Sparkles className="w-4 h-4 text-[#00F5FF] mx-auto mb-1" />
              <div className="text-[10px] font-mono text-slate-400">ULTI USED</div>
              <div className="font-display text-sm sm:text-base font-bold text-white truncate">
                {summary.ultisUsed.length > 0 ? summary.ultisUsed.join(', ') : 'NONE'}
              </div>
            </div>

            <div className="rounded-xl bg-[#FBBF24]/10 border border-[#FBBF24]/30 p-3.5">
              <Coins className="w-4 h-4 text-[#FBBF24] mx-auto mb-1" />
              <div className="text-[10px] font-mono text-[#FBBF24]">NEON CREDITS EARNED</div>
              <div className="font-display text-base sm:text-lg font-bold text-[#FBBF24] tabular-nums">
                +{summary.creditsEarned.toLocaleString()} NC
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <NeonButton onClick={restartRace} variant="blue" size="lg" className="w-full sm:w-auto">
              <RotateCcw className="w-4 h-4" /> REINITIALIZE
            </NeonButton>
            <NeonButton
              onClick={() => navigate('garage')}
              variant="pink"
              size="lg"
              className="w-full sm:w-auto"
            >
              <Wrench className="w-4 h-4" /> RETURN TO GARAGE
            </NeonButton>
            <NeonButton
              onClick={() => navigate('home')}
              variant="ghost"
              size="lg"
              className="w-full sm:w-auto"
            >
              <Home className="w-4 h-4" /> MAIN MENU
            </NeonButton>
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}

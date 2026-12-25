import { useEffect, useState } from 'react';
import { FastForward } from 'lucide-react';
import { NVMonogram, NVWordmark } from './ui/NVLogo';

interface LoadingScreenProps {
  onComplete: () => void;
}

const BOOT_STEPS = [
  'INITIALIZING NEON VELOCITY...',
  'ESTABLISHING NEURAL LINK...',
  'CALIBRATING CYBER CIRCUITS...',
  'VELOCITY SYSTEM ONLINE.',
];

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      onComplete();
      return;
    }

    let current = 0;
    const timer = window.setInterval(() => {
      current = Math.min(100, current + 16 + Math.random() * 14);
      setProgress(Math.round(current));
      setStepIdx(Math.min(BOOT_STEPS.length - 1, Math.floor((current / 100) * BOOT_STEPS.length)));
      if (current >= 100) {
        window.clearInterval(timer);
        window.setTimeout(onComplete, 160);
      }
    }, 60);
    return () => window.clearInterval(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 bg-[#080811] flex flex-col items-center justify-center px-6">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(0, 245, 255, 0.1) 0%, rgba(168, 85, 247, 0.08) 38%, transparent 72%)',
        }}
      />

      <div className="relative z-10 w-full max-w-md text-center flex flex-col items-center">
        <NVMonogram size="lg" animated />

        <div className="mt-5 mb-1.5">
          <NVWordmark compact />
        </div>
        <div className="text-[11px] font-mono tracking-[0.26em] uppercase text-[#A855F7] mb-7">
          BEYOND THE SPEED OF LIGHT
        </div>

        <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mb-3">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#00F5FF] via-[#3B82F6] to-[#A855F7] transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="w-full flex items-center justify-between text-xs font-mono text-slate-300 mb-6">
          <span className="truncate pr-2">{BOOT_STEPS[stepIdx]}</span>
          <span className="text-[#00F5FF] font-bold tabular-nums">{progress}%</span>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-mono text-slate-400 hover:text-white transition"
        >
          <FastForward className="w-3 h-3 text-[#00F5FF]" /> SKIP
        </button>
      </div>
    </div>
  );
}

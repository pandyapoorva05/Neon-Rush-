import { Cpu, Flame, Gamepad2, Radio, ShieldAlert, Sparkles, Zap } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { GlassPanel } from '../ui/GlassPanel';
import { NeonButton } from '../ui/NeonButton';

export function AboutScreen() {
  const startRace = useGameStore((s) => s.startRace);
  const navigate = useGameStore((s) => s.navigate);

  return (
    <div className="w-full h-full bg-[#080811] overflow-y-auto cyber-scroll pt-24 pb-12 px-4 sm:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <div className="font-mono text-xs tracking-[0.3em] text-[#FF00A8] mb-1">
            MANUAL // BEYOND THE SPEED OF LIGHT
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-black tracking-wider text-white">
            HOW TO PLAY NEON VELOCITY
          </h1>
        </div>

        {/* Lore Section */}
        <GlassPanel className="p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-[#00F5FF] mb-3">
            THE CYBER CIRCUITS
          </h2>
          <p className="text-slate-300 leading-relaxed mb-3">
            Welcome to <strong className="text-white">NEON VELOCITY</strong> — the future has no
            speed limit. Carve through high-voltage Cyber Circuits, begin in{' '}
            <span className="text-[#3B82F6] font-semibold">ROOKIE</span> stage, and push past 120
            seconds to break into <span className="text-[#FF3131] font-semibold">BEYOND LIGHT</span>{' '}
            velocity.
          </p>
          <p className="text-slate-400 text-sm leading-relaxed">
            Collect glowing cyan and gold orbs to earn{' '}
            <strong className="text-[#FBBF24]">Neon Credits</strong>, climb the{' '}
            <strong className="text-[#00F5FF]">Velocity Rankings</strong>, upgrade machines in the{' '}
            <strong className="text-[#A855F7]">Neon Garage</strong>, and unleash{' '}
            <strong className="text-[#FF00A8]">Cyber Overdrive</strong>.
          </p>
        </GlassPanel>

        {/* Controls & Mechanics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <GlassPanel className="p-6">
            <div className="flex items-center gap-2 text-[#00F5FF] font-display font-bold text-lg mb-4">
              <Gamepad2 className="w-5 h-5" /> CONTROLS
            </div>
            <div className="space-y-2.5 text-sm">
              {[
                ['W / ↑', 'Accelerate'],
                ['S / ↓', 'Brake / Slow Down'],
                ['A / D or ← / →', 'Steer Left / Right'],
                ['SPACE', 'Activate Nitro Boost'],
                ['E / SHIFT', 'Activate Cyber Overdrive (ULTI)'],
                ['ESC', 'Pause / Resume Race'],
                ['MOBILE / TOUCH', 'Multi-touch pedals, steering & ULTI'],
              ].map(([key, desc]) => (
                <div
                  key={key}
                  className="flex items-center justify-between py-1.5 border-b border-white/10"
                >
                  <span className="font-mono text-xs px-2.5 py-1 rounded bg-white/10 text-white">
                    {key}
                  </span>
                  <span className="text-slate-300">{desc}</span>
                </div>
              ))}
            </div>
          </GlassPanel>

          <GlassPanel accent="pink" className="p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#FF00A8] font-display font-bold text-lg">
              <Zap className="w-5 h-5" /> SYSTEMS & PROGRESSION
            </div>
            <div className="space-y-3 text-sm text-slate-300">
              <div className="flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-[#A855F7] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">Cyber Overdrive:</strong> Charge from 0% via
                  distance, score, orbs, and 400m objectives. Choose from 6 ultimates including
                  unlockable <strong className="text-[#FF00A8]">Velocity Break</strong>.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Flame className="w-4 h-4 text-[#00F5FF] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">6 Velocity Stages:</strong> Progress smoothly from
                  Rookie → Neon Runner → Cyber Rider → Hyper Velocity → Overdrive → Beyond Light.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">Near-Miss & Orbs:</strong> Skim traffic for bonus
                  score and +14% nitro, and collect orbs for Neon Credits and Ulti energy.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Radio className="w-4 h-4 text-[#3B82F6] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">Dynamic Audio:</strong> Real-time Web Audio
                  synthwave music that intensifies at higher difficulty stages.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Cpu className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">Zero External Assets:</strong> 100% procedural 3D
                  cars, grids, barriers, and synthesized audio.
                </span>
              </div>
            </div>
          </GlassPanel>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <NeonButton onClick={startRace} variant="blue" size="lg">
            ENTER THE OVERDRIVE
          </NeonButton>
          <NeonButton onClick={() => navigate('garage')} variant="pink" size="lg">
            OPEN NEON GARAGE
          </NeonButton>
        </div>
      </div>
    </div>
  );
}

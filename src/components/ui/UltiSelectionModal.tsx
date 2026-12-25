import { useState } from 'react';
import {
  Check,
  Clock,
  Coins,
  Lock,
  Magnet,
  Shield,
  Sparkles,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import { audioManager } from '../../audio/AudioManager';
import { ULTI_MODES, UltiId } from '../../config/ultis';
import { useGameStore } from '../../store/useGameStore';
import { useProfileStore } from '../../store/useProfileStore';

export function UltiIcon({ id, className = 'w-5 h-5' }: { id: UltiId; className?: string }) {
  switch (id) {
    case 'flash':
      return <Zap className={className} />;
    case 'neural-shield':
      return <Shield className={className} />;
    case 'time-glitch':
      return <Clock className={className} />;
    case 'data-magnet':
      return <Magnet className={className} />;
    case 'score-hack':
      return <TrendingUp className={className} />;
    case 'system-overdrive':
      return <Sparkles className={className} />;
  }
}

export function UltiSelectionModal() {
  const showUltiModal = useGameStore((s) => s.showUltiModal);
  const setShowUltiModal = useGameStore((s) => s.setShowUltiModal);

  const selectedUltiId = useProfileStore((s) => s.selectedUltiId);
  const unlockedUltiIds = useProfileStore((s) => s.unlockedUltiIds);
  const credits = useProfileStore((s) => s.credits);
  const selectUlti = useProfileStore((s) => s.selectUlti);
  const unlockUlti = useProfileStore((s) => s.unlockUlti);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!showUltiModal) return null;

  const handleCardAction = (id: UltiId, unlockCost: number) => {
    const isUnlocked = unlockedUltiIds.includes(id);
    if (isUnlocked) {
      audioManager.playUiClick();
      selectUlti(id);
      return;
    }

    if (credits < unlockCost) {
      setErrorMsg(
        `Need ${(unlockCost - credits).toLocaleString()} more Neon Credits to unlock Velocity Break`
      );
      window.setTimeout(() => setErrorMsg(null), 2400);
      return;
    }

    const ok = unlockUlti(id);
    if (ok) {
      audioManager.playUnlock();
      setErrorMsg(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-6">
      <div className="studio-panel max-w-5xl w-full max-h-[90vh] rounded-2xl border border-[#A855F7]/35 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-7 py-4 border-b border-white/10">
          <div>
            <div className="text-[11px] font-mono tracking-[0.22em] uppercase text-[#00F5FF]">
              NEON VELOCITY // CYBER OVERDRIVE
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-wide text-white">
              SELECT YOUR ULTIMATE
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.05] border border-white/10 text-xs font-mono text-slate-200 tabular-nums">
              <Coins className="w-3.5 h-3.5 text-[#FBBF24]" />
              <span>{credits.toLocaleString()} NC</span>
            </div>

            <button
              type="button"
              onClick={() => {
                audioManager.playUiClick();
                setShowUltiModal(false);
              }}
              aria-label="Close Ulti Selection"
              className="p-2 rounded-lg bg-white/[0.05] border border-white/10 text-slate-300 hover:text-white hover:border-white/30 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="mx-5 sm:mx-7 mt-3 px-4 py-2 rounded-xl bg-[#FF3131]/15 border border-[#FF3131]/40 text-xs font-medium text-[#FF3131] text-center">
            {errorMsg}
          </div>
        )}

        {/* Symmetrical 2x3 Grid for 6 Cyber Overdrive Abilities */}
        <div className="p-5 sm:p-7 overflow-y-auto cyber-scroll grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ULTI_MODES.map((ulti) => {
            const isUnlocked = unlockedUltiIds.includes(ulti.id);
            const isSelected = selectedUltiId === ulti.id;

            return (
              <button
                key={ulti.id}
                type="button"
                onClick={() => handleCardAction(ulti.id, ulti.unlockCost)}
                onMouseEnter={() => audioManager.playUiHover()}
                className={`relative text-left rounded-xl p-4 border transition-all duration-200 flex flex-col justify-between min-h-[205px] ${
                  isSelected
                    ? 'bg-white/[0.07]'
                    : 'bg-[#080811]/85 border-white/10 hover:border-white/25 hover:bg-white/[0.04]'
                }`}
                style={{
                  borderColor: isSelected ? ulti.color : undefined,
                  boxShadow: isSelected ? `0 0 24px ${ulti.color}38` : undefined,
                }}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center border"
                      style={{
                        backgroundColor: `${ulti.color}1f`,
                        borderColor: `${ulti.color}66`,
                        color: ulti.color,
                      }}
                    >
                      <UltiIcon id={ulti.id} className="w-5 h-5" />
                    </div>

                    {isSelected ? (
                      <span
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase"
                        style={{
                          backgroundColor: `${ulti.color}26`,
                          color: ulti.color,
                        }}
                      >
                        <Check className="w-3 h-3" /> EQUIPPED
                      </span>
                    ) : !isUnlocked ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FF00A8]/15 border border-[#FF00A8]/45 text-[10px] font-bold text-[#FF00A8]">
                        <Lock className="w-3 h-3" /> {ulti.unlockCost} NC
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono uppercase text-slate-400">
                        {ulti.id === 'system-overdrive' ? 'SIGNATURE' : 'READY'}
                      </span>
                    )}
                  </div>

                  <div className="font-display text-sm font-bold tracking-wide text-white mb-0.5">
                    {ulti.name}
                  </div>
                  <div className="text-[11px] font-medium mb-2" style={{ color: ulti.color }}>
                    {ulti.tagline}
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed mb-4">
                    {ulti.description}
                  </p>
                </div>

                {/* Duration & Energy Cost Footer */}
                <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-300">
                    DURATION <strong className="text-white">{ulti.durationSec.toFixed(0)}s</strong>
                  </span>
                  <span style={{ color: ulti.color }}>
                    COST <strong>{ulti.energyCost}%</strong>
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-7 py-3.5 border-t border-white/10 flex items-center justify-between text-xs text-slate-400 bg-black/30">
          <span>Press [E], [SHIFT], or tap the glowing ULTI button during gameplay.</span>
          <button
            type="button"
            onClick={() => {
              audioManager.playUiClick();
              setShowUltiModal(false);
            }}
            className="px-4 py-1.5 rounded-lg bg-[#00F5FF] hover:bg-[#38bdf8] text-[#080811] font-display text-xs font-bold transition"
          >
            DONE
          </button>
        </div>
      </div>
    </div>
  );
}

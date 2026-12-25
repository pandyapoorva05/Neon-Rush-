import { useEffect, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Flame } from 'lucide-react';
import { getUltiById } from '../../config/ultis';
import { liveInputState } from '../../game/input';
import { useGameStore } from '../../store/useGameStore';
import { useProfileStore } from '../../store/useProfileStore';
import { isTouchDevice } from '../../utils/webgl';
import { UltiIcon } from '../ui/UltiSelectionModal';

interface TouchButtonProps {
  label: string;
  inputKey: keyof typeof liveInputState;
  className?: string;
  children: React.ReactNode;
}

function TouchPadButton({ label, inputKey, className = '', children }: TouchButtonProps) {
  const [pressed, setPressed] = useState(false);

  const setActive = (val: boolean) => {
    liveInputState[inputKey] = val;
    setPressed(val);
  };

  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(e) => {
        e.preventDefault();
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
        setActive(true);
      }}
      onPointerUp={(e) => {
        e.preventDefault();
        setActive(false);
      }}
      onPointerCancel={() => setActive(false)}
      onLostPointerCapture={() => setActive(false)}
      onContextMenu={(e) => e.preventDefault()}
      className={`touch-none select-none flex items-center justify-center rounded-2xl border backdrop-blur-md transition-transform active:scale-95 ${
        pressed
          ? 'bg-[#00d4ff]/35 border-[#00d4ff] shadow-[0_0_20px_rgba(0,212,255,0.6)] text-white'
          : 'bg-black/45 border-white/20 text-slate-200'
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function TouchControls() {
  const [showTouch, setShowTouch] = useState(false);
  const ultiReady = useGameStore((s) => s.hud.ultiReady);
  const requestUltiActivate = useGameStore((s) => s.requestUltiActivate);
  const selectedUltiId = useProfileStore((s) => s.selectedUltiId);
  const equippedUlti = getUltiById(selectedUltiId);

  useEffect(() => {
    const check = () => setShowTouch(isTouchDevice());
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  if (!showTouch) return null;

  return (
    <div className="fixed inset-x-0 bottom-24 sm:bottom-28 z-20 px-4 flex items-end justify-between pointer-events-none">
      {/* Left Side: Steer Left / Right */}
      <div className="flex items-center gap-3 pointer-events-auto">
        <TouchPadButton label="Steer Left" inputKey="left" className="w-16 h-16">
          <ArrowLeft className="w-7 h-7" />
        </TouchPadButton>
        <TouchPadButton label="Steer Right" inputKey="right" className="w-16 h-16">
          <ArrowRight className="w-7 h-7" />
        </TouchPadButton>
      </div>

      {/* Right Side: Ulti, Brake, Nitro, Accelerate */}
      <div className="flex items-end gap-2.5 pointer-events-auto">
        <button
          type="button"
          aria-label="Activate Ulti Mode"
          disabled={!ultiReady}
          onPointerDown={(e) => {
            e.preventDefault();
            if (ultiReady) requestUltiActivate();
          }}
          className={`touch-none select-none w-14 h-14 rounded-2xl border backdrop-blur-md flex flex-col items-center justify-center transition ${
            ultiReady ? 'animate-pulse text-white' : 'bg-black/40 border-white/15 text-slate-500 opacity-60'
          }`}
          style={{
            borderColor: ultiReady ? equippedUlti.color : undefined,
            backgroundColor: ultiReady ? `${equippedUlti.color}33` : undefined,
            boxShadow: ultiReady ? `0 0 18px ${equippedUlti.color}88` : undefined,
          }}
        >
          <UltiIcon id={equippedUlti.id} className="w-5 h-5" />
          <span className="text-[9px] font-display font-bold mt-0.5">ULTI</span>
        </button>

        <TouchPadButton label="Brake" inputKey="brake" className="w-14 h-14">
          <ArrowDown className="w-6 h-6 text-[#ff2a8a]" />
        </TouchPadButton>
        <TouchPadButton label="Nitro Boost" inputKey="nitro" className="w-16 h-16 border-[#9d00ff]/60">
          <Flame className="w-7 h-7 text-[#00d4ff]" />
        </TouchPadButton>
        <TouchPadButton label="Accelerate" inputKey="accelerate" className="w-16 h-20">
          <ArrowUp className="w-7 h-7 text-[#00ff9d]" />
        </TouchPadButton>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import gsap from 'gsap';
import { ArrowRight, CheckCircle2, Eye } from 'lucide-react';
import { audioManager } from '../../audio/AudioManager';
import { getCarById, getClassMeta } from '../../config/cars';
import { QUALITY_CONFIGS } from '../../config/theme';
import { GarageScene } from '../../scenes/GarageScene';
import { useGameStore } from '../../store/useGameStore';
import { useProfileStore } from '../../store/useProfileStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { checkWebGLSupport } from '../../utils/webgl';

function formatCarNumber(num: string | number): string {
  return String(num).padStart(2, '0');
}

export function UnlockRewardModal() {
  const pendingRewardCarIds = useGameStore((s) => s.pendingRewardCarIds);
  const dismissCurrentReward = useGameStore((s) => s.dismissCurrentReward);
  const openGarageCar = useGameStore((s) => s.openGarageCar);
  const selectedColorByCar = useProfileStore((s) => s.selectedColorByCar);
  const resolvedQuality = useSettingsStore((s) => s.resolvedQuality);
  const qualityCfg = QUALITY_CONFIGS[resolvedQuality];
  const webgl = useMemo(() => checkWebGLSupport(), []);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const activeCarId = pendingRewardCarIds[0] ?? null;

  const car = useMemo(() => (activeCarId ? getCarById(activeCarId) : null), [activeCarId]);
  const classMeta = useMemo(() => (car ? getClassMeta(car.vehicleClass) : null), [car]);

  useEffect(() => {
    if (!activeCarId || !cardRef.current) return;
    audioManager.playUnlock();
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    gsap.fromTo(
      cardRef.current,
      { opacity: 0, y: 18, scale: 0.97 },
      { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'power3.out' }
    );
  }, [activeCarId]);

  if (!car || !classMeta) return null;

  const remainingQueued = pendingRewardCarIds.length - 1;
  const colorIdx = selectedColorByCar[car.id] ?? 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/88 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="New Vehicle Unlocked"
    >
      <div
        ref={cardRef}
        className="w-full max-w-2xl bg-[#0b0c12] border border-white/15 rounded-xl overflow-hidden shadow-2xl"
      >
        {/* Top Acid-Green Editorial Accent Bar */}
        <div className="h-1 w-full bg-[#C9FF00]" />

        <div className="p-6 sm:p-8 space-y-5">
          {/* Header Meta */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
            <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-[0.24em] text-[#C9FF00] uppercase">
              <CheckCircle2 className="w-4 h-4" />
              NEW VEHICLE UNLOCKED
            </div>
            {remainingQueued > 0 && (
              <span className="px-2.5 py-0.5 rounded bg-white/10 font-mono text-[11px] text-slate-300">
                +{remainingQueued} MORE IN QUEUE
              </span>
            )}
          </div>

          {/* Automotive Reveal Copy */}
          <div>
            <div className="text-xs font-mono tracking-[0.22em] text-slate-400 uppercase">
              {car.manufacturer}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-black tracking-wide text-white mt-1">
              {formatCarNumber(car.number)} — {car.name}
            </h2>
            <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs font-mono">
              <span className="text-[#C9FF00] font-bold tracking-widest uppercase">
                {classMeta.label}
              </span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-300">
                {car.unlockPoints.toLocaleString()} CAREER POINTS ACHIEVED
              </span>
            </div>
          </div>

          {/* Clean Studio Reveal Viewport */}
          <div className="relative h-56 sm:h-64 rounded-lg overflow-hidden border border-white/10 bg-[#090a0f]">
            {webgl.supported ? (
              <Canvas
                dpr={qualityCfg.dpr}
                gl={{ antialias: qualityCfg.antialias, powerPreference: 'high-performance' }}
                camera={{ position: [4.8, 2.2, 5.4], fov: 40, near: 0.2, far: 100 }}
              >
                <GarageScene car={car} colorIndex={colorIdx} isUnlocked />
              </Canvas>
            ) : (
              <div className="w-full h-full flex items-center justify-center p-6 text-center">
                <div>
                  <div className="font-display text-2xl font-black text-white">{car.name}</div>
                  <div className="text-xs font-mono text-slate-400 mt-1">{car.description}</div>
                </div>
              </div>
            )}
            <div className="pointer-events-none absolute bottom-2.5 left-3 px-2.5 py-1 rounded bg-black/70 border border-white/10 text-[10px] font-mono text-slate-300">
              {car.specialCharacteristic}
            </div>
          </div>

          {/* Compact 5-Stat Strip */}
          <div className="grid grid-cols-5 gap-2 text-center">
            {[
              { k: 'SPD', v: car.stats.topSpeed },
              { k: 'ACC', v: car.stats.acceleration },
              { k: 'HDL', v: car.stats.handling },
              { k: 'ENG', v: car.stats.energyEfficiency },
              { k: 'DUR', v: car.stats.durability },
            ].map((s) => (
              <div
                key={s.k}
                className="py-2 px-1 rounded bg-[#12141c] border border-white/10"
              >
                <div className="text-[10px] font-mono text-slate-400">{s.k}</div>
                <div className="font-display text-sm sm:text-base font-black text-white mt-0.5">
                  {s.v}
                </div>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
            <button
              onClick={() => {
                audioManager.playUiClick();
                openGarageCar(car.id);
              }}
              className="w-full sm:flex-1 py-3 px-4 rounded-md font-display text-xs sm:text-sm font-black tracking-[0.14em] uppercase bg-[#141720] border border-white/20 text-white hover:border-[#C9FF00] transition flex items-center justify-center gap-2"
            >
              <Eye className="w-4 h-4 text-[#C9FF00]" />
              VIEW VEHICLE
            </button>
            <button
              onClick={() => {
                audioManager.playUiClick();
                dismissCurrentReward();
              }}
              className="w-full sm:flex-1 py-3 px-4 rounded-md font-display text-xs sm:text-sm font-black tracking-[0.14em] uppercase bg-[#C9FF00] text-black hover:bg-[#d8ff3b] transition flex items-center justify-center gap-2"
            >
              {remainingQueued > 0 ? 'NEXT REWARD' : 'CONTINUE'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

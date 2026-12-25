import { useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Check, Coins, Lock, Play, Rotate3d } from 'lucide-react';
import { audioManager } from '../../audio/AudioManager';
import { CARS } from '../../config/cars';
import { QUALITY_CONFIGS } from '../../config/theme';
import { GarageScene } from '../../scenes/GarageScene';
import { useGameStore } from '../../store/useGameStore';
import { useProfileStore } from '../../store/useProfileStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { checkWebGLSupport } from '../../utils/webgl';
import { WebGLFallback } from '../ErrorBoundary';
import { GlassPanel } from '../ui/GlassPanel';
import { NeonButton } from '../ui/NeonButton';
import { StatBar } from '../ui/StatBar';

export function GarageScreen() {
  const selectedCarId = useProfileStore((s) => s.selectedCarId);
  const unlockedCarIds = useProfileStore((s) => s.unlockedCarIds);
  const selectedColorByCar = useProfileStore((s) => s.selectedColorByCar);
  const credits = useProfileStore((s) => s.credits);
  const selectCar = useProfileStore((s) => s.selectCar);
  const unlockCar = useProfileStore((s) => s.unlockCar);
  const setCarColor = useProfileStore((s) => s.setCarColor);
  const startRace = useGameStore((s) => s.startRace);

  const resolvedQuality = useSettingsStore((s) => s.resolvedQuality);
  const qualityCfg = QUALITY_CONFIGS[resolvedQuality];
  const webgl = useMemo(() => checkWebGLSupport(), []);

  const [viewedCarId, setViewedCarId] = useState(selectedCarId);
  const [unlockError, setUnlockError] = useState<string | null>(null);

  const viewedCar = useMemo(
    () => CARS.find((c) => c.id === viewedCarId) ?? CARS[0],
    [viewedCarId]
  );
  const isUnlocked = unlockedCarIds.includes(viewedCar.id);
  const isSelected = selectedCarId === viewedCar.id;
  const colorIdx = selectedColorByCar[viewedCar.id] ?? 0;

  const handleUnlock = () => {
    if (credits < viewedCar.price) {
      setUnlockError(`Need ${(viewedCar.price - credits).toLocaleString()} more Neon Credits`);
      window.setTimeout(() => setUnlockError(null), 2200);
      return;
    }
    const ok = unlockCar(viewedCar.id);
    if (ok) {
      audioManager.playUnlock();
      setUnlockError(null);
    }
  };

  return (
    <div className="relative w-full h-full bg-[#080811] flex flex-col lg:flex-row pt-16 sm:pt-20 overflow-hidden">
      {/* 3D Showroom Viewport */}
      <div className="relative flex-1 min-h-[300px] lg:h-full">
        {webgl.supported ? (
          <Canvas
            dpr={qualityCfg.dpr}
            gl={{ antialias: qualityCfg.antialias, powerPreference: 'high-performance' }}
            camera={{ position: [4.6, 2.5, 5.6], fov: 44, near: 0.2, far: 100 }}
          >
            <GarageScene car={viewedCar} colorIndex={colorIdx} />
          </Canvas>
        ) : (
          <WebGLFallback reason={webgl.reason} />
        )}

        {/* Drag hint badge */}
        <div className="pointer-events-none absolute bottom-4 left-4 glass-panel px-3 py-1.5 rounded-full flex items-center gap-2 text-xs font-mono text-slate-300">
          <Rotate3d className="w-4 h-4 text-[#00d4ff]" />
          DRAG TO ROTATE 360° • SCROLL TO ZOOM
        </div>

        {/* Car Tabs along bottom/top */}
        <div className="absolute top-3 left-4 right-4 flex flex-wrap gap-2">
          {CARS.map((c) => {
            const owned = unlockedCarIds.includes(c.id);
            const active = viewedCar.id === c.id;
            return (
              <button
                key={c.id}
                onClick={() => {
                  audioManager.playUiClick();
                  setViewedCarId(c.id);
                  setUnlockError(null);
                }}
                className={`px-3.5 py-2 rounded-xl font-display text-xs font-bold tracking-wider flex items-center gap-1.5 border backdrop-blur-md transition ${
                  active
                    ? 'bg-[#00d4ff]/25 border-[#00d4ff] text-white shadow-[0_0_16px_rgba(0,212,255,0.4)]'
                    : 'bg-black/55 border-white/15 text-slate-300 hover:border-white/35'
                }`}
              >
                {!owned && <Lock className="w-3 h-3 text-[#ffb800]" />}
                <span>{c.name}</span>
                {selectedCarId === c.id && <Check className="w-3.5 h-3.5 text-[#00ff9d]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Spec & Customization Panel */}
      <div className="w-full lg:w-[400px] xl:w-[430px] p-4 sm:p-6 overflow-y-auto cyber-scroll border-t lg:border-t-0 lg:border-l border-white/10 bg-[#080811]/92 backdrop-blur-xl">
        <div className="flex items-start justify-between gap-2 mb-1">
          <div>
            <div className="font-mono text-[11px] tracking-[0.25em] text-[#00F5FF]">
              NEON GARAGE // {viewedCar.codename}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-black tracking-wider text-white">
              {viewedCar.name}
            </h2>
          </div>
          <div className="px-2.5 py-1 rounded-lg bg-[#FBBF24]/15 border border-[#FBBF24]/40 text-xs font-mono text-[#FBBF24] flex items-center gap-1">
            <Coins className="w-3.5 h-3.5" />
            {credits.toLocaleString()} NC
          </div>
        </div>

        <p className="text-slate-300 text-sm mb-5 leading-relaxed">{viewedCar.description}</p>

        {/* Stat Bars */}
        <GlassPanel className="p-4 space-y-3 mb-5">
          <StatBar label="Top Speed" value={viewedCar.stats.topSpeed} color="#00d4ff" />
          <StatBar label="Acceleration" value={viewedCar.stats.acceleration} color="#00ff9d" />
          <StatBar label="Handling" value={viewedCar.stats.handling} color="#9d00ff" />
          <StatBar label="Nitro Boost" value={viewedCar.stats.nitro} color="#ff2a8a" />
        </GlassPanel>

        {/* Color Variants */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-xs font-mono tracking-wider text-slate-400 mb-2">
            <span>LIVERY FINISH</span>
            <span className="text-white">{viewedCar.colors[colorIdx]?.name}</span>
          </div>
          <div className="grid grid-cols-4 gap-2.5">
            {viewedCar.colors.map((variant, idx) => (
              <button
                key={variant.name}
                onClick={() => {
                  audioManager.playUiClick();
                  setCarColor(viewedCar.id, idx);
                }}
                title={variant.name}
                className={`h-10 rounded-xl border-2 flex items-center justify-center transition ${
                  colorIdx === idx
                    ? 'border-white scale-105 shadow-[0_0_16px_rgba(255,255,255,0.4)]'
                    : 'border-white/20 opacity-80 hover:opacity-100'
                }`}
                style={{
                  background: `linear-gradient(135deg, ${variant.body} 45%, ${variant.accent} 100%)`,
                }}
              >
                {colorIdx === idx && <Check className="w-4 h-4 text-white drop-shadow" />}
              </button>
            ))}
          </div>
        </div>

        {unlockError && (
          <div className="mb-3 px-3 py-2 rounded-xl bg-[#ff2a8a]/15 border border-[#ff2a8a]/50 text-xs font-mono text-[#ff2a8a] text-center">
            {unlockError}
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-3">
          {!isUnlocked ? (
            <NeonButton onClick={handleUnlock} variant="pink" size="lg" className="w-full">
              <Lock className="w-4 h-4" />
              UNLOCK FOR {viewedCar.price.toLocaleString()} NC
            </NeonButton>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <NeonButton
                onClick={() => selectCar(viewedCar.id)}
                variant={isSelected ? 'ghost' : 'blue'}
                size="md"
                disabled={isSelected}
              >
                {isSelected ? (
                  <>
                    <Check className="w-4 h-4 text-[#00ff9d]" /> SELECTED
                  </>
                ) : (
                  'SELECT CAR'
                )}
              </NeonButton>
              <NeonButton
                onClick={() => {
                  selectCar(viewedCar.id);
                  startRace();
                }}
                variant="pink"
                size="md"
              >
                <Play className="w-4 h-4 fill-current" /> RACE NOW
              </NeonButton>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

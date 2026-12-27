import { useEffect, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Check, Lock, Play, Rotate3d, ShieldAlert, Trophy, Zap } from 'lucide-react';
import { audioManager } from '../../audio/AudioManager';
import {
  CARS,
  VEHICLE_CLASSES,
  VehicleClassId,
  getCarById,
  getCarsByClass,
  getClassMeta,
} from '../../config/cars';
import { QUALITY_CONFIGS } from '../../config/theme';
import { GarageScene } from '../../scenes/GarageScene';
import { useGameStore } from '../../store/useGameStore';
import { getNextUnlockCandidate, useProfileStore } from '../../store/useProfileStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { checkWebGLSupport } from '../../utils/webgl';
import { WebGLFallback } from '../ErrorBoundary';

function formatCarNumber(num: string | number): string {
  return String(num).padStart(2, '0');
}

export function GarageScreen() {
  const selectedCarId = useProfileStore((s) => s.selectedCarId);
  const unlockedCarIds = useProfileStore((s) => s.unlockedCarIds);
  const selectedColorByCar = useProfileStore((s) => s.selectedColorByCar);
  const careerPoints = useProfileStore((s) => s.careerPoints);
  const selectCar = useProfileStore((s) => s.selectCar);
  const setCarColor = useProfileStore((s) => s.setCarColor);

  const startRace = useGameStore((s) => s.startRace);
  const garageInspectCarId = useGameStore((s) => s.garageInspectCarId);
  const setGarageInspectCarId = useGameStore((s) => s.setGarageInspectCarId);

  const resolvedQuality = useSettingsStore((s) => s.resolvedQuality);
  const qualityCfg = QUALITY_CONFIGS[resolvedQuality];
  const webgl = useMemo(() => checkWebGLSupport(), []);

  const initialCar = useMemo(
    () => getCarById(garageInspectCarId ?? selectedCarId),
    [garageInspectCarId, selectedCarId]
  );

  const [activeClass, setActiveClass] = useState<VehicleClassId>(initialCar.vehicleClass);
  const [viewedCarId, setViewedCarId] = useState<string>(initialCar.id);
  const [selectionDeniedMsg, setSelectionDeniedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (garageInspectCarId) {
      const target = getCarById(garageInspectCarId);
      setActiveClass(target.vehicleClass);
      setViewedCarId(target.id);
      setGarageInspectCarId(null);
    }
  }, [garageInspectCarId, setGarageInspectCarId]);

  const classVehicles = useMemo(() => getCarsByClass(activeClass), [activeClass]);
  const viewedCar = useMemo(() => getCarById(viewedCarId), [viewedCarId]);
  const viewedClassMeta = useMemo(() => getClassMeta(viewedCar.vehicleClass), [viewedCar.vehicleClass]);

  const isUnlocked = unlockedCarIds.includes(viewedCar.id);
  const isSelected = selectedCarId === viewedCar.id;
  const colorIdx = selectedColorByCar[viewedCar.id] ?? 0;

  const nextUnlock = useMemo(
    () => getNextUnlockCandidate(careerPoints, unlockedCarIds),
    [careerPoints, unlockedCarIds]
  );

  const overallProgressPct = useMemo(() => {
    if (!nextUnlock) return 100;
    const prevThreshold = CARS.filter(
      (c) => c.unlockPoints < nextUnlock.car.unlockPoints && unlockedCarIds.includes(c.id)
    ).reduce((max, c) => Math.max(max, c.unlockPoints), 0);
    const span = Math.max(1, nextUnlock.car.unlockPoints - prevThreshold);
    const gained = Math.max(0, careerPoints - prevThreshold);
    return Math.min(100, Math.round((gained / span) * 100));
  }, [careerPoints, nextUnlock, unlockedCarIds]);

  const remainingPointsForViewed = Math.max(0, viewedCar.unlockPoints - careerPoints);
  const viewedProgressPct =
    viewedCar.unlockPoints === 0
      ? 100
      : Math.min(100, Math.round((careerPoints / viewedCar.unlockPoints) * 100));

  const handleSelectClass = (classId: VehicleClassId) => {
    audioManager.playUiClick();
    setActiveClass(classId);
    setSelectionDeniedMsg(null);
    const carsInClass = getCarsByClass(classId);
    if (!carsInClass.some((c) => c.id === viewedCarId)) {
      const selectedInClass = carsInClass.find((c) => c.id === selectedCarId);
      setViewedCarId((selectedInClass ?? carsInClass[0]).id);
    }
  };

  const handleSelectVehicle = () => {
    if (!isUnlocked) {
      setSelectionDeniedMsg(
        `Locked — Earn ${remainingPointsForViewed.toLocaleString()} more career points to unlock.`
      );
      window.setTimeout(() => setSelectionDeniedMsg(null), 2400);
      return;
    }
    const ok = selectCar(viewedCar.id);
    if (ok) {
      audioManager.playUnlock();
      setSelectionDeniedMsg(null);
    }
  };

  const statRows = [
    { key: 'SPD', label: 'Maximum Speed', value: viewedCar.stats.topSpeed },
    { key: 'ACC', label: 'Acceleration', value: viewedCar.stats.acceleration },
    { key: 'HDL', label: 'Handling', value: viewedCar.stats.handling },
    { key: 'ENG', label: 'Overdrive Eff.', value: viewedCar.stats.energyEfficiency },
    { key: 'DUR', label: 'Durability', value: viewedCar.stats.durability },
  ];

  return (
    <div className="relative w-full h-full bg-[#090a0f] text-slate-100 flex flex-col pt-16 sm:pt-20 overflow-hidden">
      {/* Editorial Top Summary Bar */}
      <div className="shrink-0 border-b border-white/10 bg-[#0d0f15]/95 px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-4">
            <div>
              <div className="text-[10px] font-mono tracking-[0.26em] text-[#C9FF00] uppercase">
                VXR MOTORSPORT COLLECTION
              </div>
              <h1 className="font-display text-lg sm:text-xl font-black tracking-[0.14em] text-white uppercase">
                NEON GARAGE
              </h1>
            </div>
            <div className="hidden sm:block h-8 w-px bg-white/10" />
            <div className="flex items-center gap-4 sm:gap-6">
              <div>
                <div className="text-[10px] font-mono tracking-widest text-slate-500">UNLOCKED</div>
                <div className="font-display text-sm sm:text-base font-black text-white">
                  {unlockedCarIds.length}{' '}
                  <span className="text-slate-500 font-semibold">/ {CARS.length}</span>
                </div>
              </div>
              <div>
                <div className="text-[10px] font-mono tracking-widest text-slate-500">
                  CAREER POINTS
                </div>
                <div className="font-display text-sm sm:text-base font-black text-[#C9FF00]">
                  {careerPoints.toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          {/* Next Unlock Career Progress */}
          <div className="w-full md:w-80 lg:w-96 bg-[#13161f] border border-white/10 rounded-lg px-3.5 py-2">
            {nextUnlock ? (
              <>
                <div className="flex items-center justify-between text-[11px] font-mono mb-1.5">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5 text-[#C9FF00]" />
                    NEXT: <strong className="text-white">{formatCarNumber(nextUnlock.car.number)} — {nextUnlock.car.name}</strong>
                  </span>
                  <span className="text-[#C9FF00] font-bold">
                    -{nextUnlock.remainingPoints.toLocaleString()} PTS
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-[#C9FF00] transition-all duration-300"
                    style={{ width: `${overallProgressPct}%` }}
                  />
                </div>
              </>
            ) : (
              <div className="flex items-center justify-between text-xs font-mono text-[#C9FF00]">
                <span>ALL 24 COLLECTION VEHICLES UNLOCKED</span>
                <Check className="w-4 h-4" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Class Navigation Tabs */}
      <div className="shrink-0 border-b border-white/10 bg-[#0b0c12] px-4 sm:px-6 lg:px-8 py-2 overflow-x-auto">
        <div className="max-w-[1440px] mx-auto flex items-center gap-1.5 min-w-max">
          {VEHICLE_CLASSES.map((cls) => {
            const carsInCls = getCarsByClass(cls.id);
            const ownedCount = carsInCls.filter((c) => unlockedCarIds.includes(c.id)).length;
            const active = activeClass === cls.id;
            return (
              <button
                key={cls.id}
                onClick={() => handleSelectClass(cls.id)}
                className={`px-3.5 py-2 rounded-md border text-left transition flex items-center gap-2.5 ${
                  active
                    ? 'bg-[#C9FF00]/12 border-[#C9FF00] text-white'
                    : 'bg-[#12141c] border-white/10 text-slate-400 hover:border-white/25 hover:text-slate-200'
                }`}
              >
                <span
                  className={`font-mono text-[10px] font-bold tracking-widest ${
                    active ? 'text-[#C9FF00]' : 'text-slate-500'
                  }`}
                >
                  {cls.tierCode}
                </span>
                <span className="font-display text-xs font-bold tracking-wider uppercase">
                  {cls.shortLabel}
                </span>
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-black/40 text-slate-300">
                  {ownedCount}/{carsInCls.length}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden max-w-[1440px] w-full mx-auto">
        {/* Left: 3D Showroom & 4-Vehicle Class Selector */}
        <div className="flex-1 flex flex-col min-h-[340px] lg:min-h-0 border-b lg:border-b-0 lg:border-r border-white/10">
          <div className="relative flex-1 min-h-[250px] sm:min-h-[320px] bg-[#090a0f]">
            {webgl.supported ? (
              <Canvas
                dpr={qualityCfg.dpr}
                gl={{ antialias: qualityCfg.antialias, powerPreference: 'high-performance' }}
                camera={{ position: [5.4, 2.6, 6.2], fov: 42, near: 0.2, far: 120 }}
              >
                <GarageScene car={viewedCar} colorIndex={colorIdx} isUnlocked={isUnlocked} />
              </Canvas>
            ) : (
              <WebGLFallback reason={webgl.reason} />
            )}

            {/* Top-left editorial vehicle watermark */}
            <div className="pointer-events-none absolute top-4 left-5">
              <div className="text-[10px] font-mono tracking-[0.24em] text-slate-400 uppercase">
                {viewedCar.manufacturer}
              </div>
              <div className="flex items-baseline gap-2.5 mt-0.5">
                <span className="font-mono text-sm font-bold text-[#C9FF00]">
                  {formatCarNumber(viewedCar.number)}
                </span>
                <span className="font-display text-2xl sm:text-3xl font-black tracking-wider text-white">
                  {viewedCar.name}
                </span>
              </div>
            </div>

            {/* Locked Overlay Pill in Showroom */}
            {!isUnlocked && (
              <div className="pointer-events-none absolute top-4 right-5 px-3 py-1.5 rounded bg-black/75 border border-white/15 flex items-center gap-2 text-xs font-mono text-slate-300">
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                LOCKED — SHOWROOM PREVIEW
              </div>
            )}

            {/* Drag hint */}
            <div className="pointer-events-none absolute bottom-3 left-5 px-3 py-1 rounded bg-black/60 border border-white/10 flex items-center gap-2 text-[11px] font-mono text-slate-400">
              <Rotate3d className="w-3.5 h-3.5 text-[#C9FF00]" />
              DRAG 360° • SCROLL TO ZOOM
            </div>
          </div>

          {/* Class Vehicle Cards (4 slots per tier) */}
          <div className="shrink-0 bg-[#0b0d13] border-t border-white/10 p-3 sm:p-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {classVehicles.map((c) => {
                const owned = unlockedCarIds.includes(c.id);
                const active = viewedCar.id === c.id;
                const equipped = selectedCarId === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => {
                      audioManager.playUiClick();
                      setViewedCarId(c.id);
                      setSelectionDeniedMsg(null);
                    }}
                    className={`p-3 rounded-lg border text-left transition flex flex-col justify-between gap-2 ${
                      active
                        ? 'bg-[#171b26] border-[#C9FF00]'
                        : 'bg-[#101219] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-[11px] font-bold ${
                          active ? 'text-[#C9FF00]' : 'text-slate-500'
                        }`}
                      >
                        {formatCarNumber(c.number)}
                      </span>
                      {equipped ? (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#C9FF00] text-black">
                          ACTIVE
                        </span>
                      ) : owned ? (
                        <Check className="w-3.5 h-3.5 text-[#C9FF00]" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-slate-500" />
                      )}
                    </div>
                    <div>
                      <div className="font-display text-xs sm:text-sm font-black tracking-wide text-white truncate">
                        {c.name}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                        {c.unlockPoints === 0
                          ? 'STARTER UNIT'
                          : `${c.unlockPoints.toLocaleString()} PTS`}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Technical Specifications & Selection Controls */}
        <aside className="w-full lg:w-[440px] shrink-0 bg-[#0d0f15] p-5 sm:p-6 overflow-y-auto flex flex-col justify-between gap-5">
          <div className="space-y-5">
            {/* Header Block */}
            <div className="border-b border-white/10 pb-4">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[11px] font-mono tracking-[0.2em] text-slate-400 uppercase">
                  {viewedClassMeta.tierCode} — {viewedClassMeta.label}
                </span>
                {isSelected ? (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#C9FF00]/15 text-[#C9FF00] border border-[#C9FF00]/40">
                    EQUIPPED
                  </span>
                ) : isUnlocked ? (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/10 text-slate-200 border border-white/15">
                    AVAILABLE
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/10 text-amber-300 border border-amber-400/30 flex items-center gap-1">
                    <Lock className="w-3 h-3" /> LOCKED
                  </span>
                )}
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-black tracking-wide text-white">
                {formatCarNumber(viewedCar.number)} — {viewedCar.name}
              </h2>
              <div className="text-xs font-mono text-slate-400 mt-0.5">
                {viewedCar.manufacturer} • {viewedCar.tagline}
              </div>
              <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                {viewedCar.description}
              </p>

              <div className="mt-3 px-3 py-2 rounded bg-[#13161f] border border-white/10 flex items-center gap-2 text-xs font-mono text-slate-200">
                <Zap className="w-3.5 h-3.5 text-[#C9FF00] shrink-0" />
                <span>{viewedCar.specialCharacteristic}</span>
              </div>
            </div>

            {/* 5 Performance Statistics (SPD / ACC / HDL / ENG / DUR) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px] font-mono tracking-[0.2em] text-slate-400 uppercase">
                <span>PERFORMANCE TELEMETRY</span>
                <span>SCALE 0–100</span>
              </div>
              <div className="space-y-2.5">
                {statRows.map((stat) => (
                  <div key={stat.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-300">
                        <strong className="text-white">{stat.key}</strong>{' '}
                        <span className="text-slate-500">— {stat.label}</span>
                      </span>
                      <span className="font-bold text-white">{stat.value}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${stat.value}%`,
                          backgroundColor: isUnlocked ? '#C9FF00' : '#64748b',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Livery Finish Variants (Unlocked) OR Unlock Requirement Panel (Locked) */}
            {isUnlocked ? (
              <div className="pt-2 border-t border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono tracking-[0.2em] text-slate-400 uppercase">
                    FACTORY FINISH
                  </span>
                  <span className="text-xs font-mono text-slate-300">
                    {viewedCar.colors[colorIdx]?.name}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {viewedCar.colors.map((variant, idx) => {
                    const active = colorIdx === idx;
                    return (
                      <button
                        key={variant.name}
                        onClick={() => {
                          audioManager.playUiClick();
                          setCarColor(viewedCar.id, idx);
                        }}
                        title={variant.name}
                        className={`w-9 h-9 rounded-md border-2 transition flex items-center justify-center ${
                          active ? 'border-[#C9FF00] scale-105' : 'border-white/20 hover:border-white/45'
                        }`}
                        style={{ backgroundColor: variant.body }}
                      >
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: variant.accent }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-[#12151e] border border-white/12 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Required:</span>
                  <span className="text-white font-bold">
                    {viewedCar.unlockPoints.toLocaleString()} career points
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Current:</span>
                  <span className="text-slate-200 font-bold">
                    {careerPoints.toLocaleString()} career points
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Remaining:</span>
                  <span className="text-[#C9FF00] font-bold">
                    {remainingPointsForViewed.toLocaleString()} career points
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-black/60 overflow-hidden border border-white/10 mt-1">
                  <div
                    className="h-full bg-[#C9FF00] transition-all duration-300"
                    style={{ width: `${viewedProgressPct}%` }}
                  />
                </div>
              </div>
            )}

            {selectionDeniedMsg && (
              <div className="px-3 py-2 rounded bg-amber-500/10 border border-amber-400/30 text-amber-200 text-xs font-mono flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{selectionDeniedMsg}</span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5 pt-3 border-t border-white/10">
            {isUnlocked ? (
              <>
                <button
                  onClick={handleSelectVehicle}
                  disabled={isSelected}
                  className={`w-full py-3 px-4 rounded-md font-display text-sm font-black tracking-[0.14em] uppercase transition flex items-center justify-center gap-2 ${
                    isSelected
                      ? 'bg-[#171b26] border border-[#C9FF00]/60 text-[#C9FF00] cursor-default'
                      : 'bg-[#C9FF00] text-black hover:bg-[#d8ff3b] cursor-pointer'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  {isSelected ? 'CURRENTLY SELECTED' : 'SELECT VEHICLE'}
                </button>
                <button
                  onClick={() => {
                    audioManager.playUiClick();
                    if (!isSelected) selectCar(viewedCar.id);
                    startRace();
                  }}
                  className="w-full py-3 px-4 rounded-md font-display text-sm font-black tracking-[0.14em] uppercase bg-[#141720] border border-white/20 text-white hover:border-[#C9FF00] transition flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4 text-[#C9FF00]" />
                  ENTER THE OVERDRIVE
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled
                aria-disabled="true"
                onClick={handleSelectVehicle}
                className="w-full py-3 px-4 rounded-md font-display text-sm font-black tracking-[0.14em] uppercase bg-[#14161e] border border-white/10 text-slate-500 cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" />
                LOCKED
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

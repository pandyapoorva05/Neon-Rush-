import { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Check, Play, Trophy, Zap } from 'lucide-react';
import { audioManager } from '../../audio/AudioManager';
import { QUALITY_CONFIGS } from '../../config/theme';
import { getTrackById, TRACKS } from '../../config/tracks';
import { getUltiById } from '../../config/ultis';
import { TrackPreviewScene } from '../../scenes/TrackPreviewScene';
import { useGameStore } from '../../store/useGameStore';
import { useProfileStore } from '../../store/useProfileStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { checkWebGLSupport } from '../../utils/webgl';
import { GlassPanel } from '../ui/GlassPanel';
import { NeonButton } from '../ui/NeonButton';
import { UltiIcon } from '../ui/UltiSelectionModal';

export function TracksScreen() {
  const selectedTrackId = useProfileStore((s) => s.selectedTrackId);
  const selectedUltiId = useProfileStore((s) => s.selectedUltiId);
  const selectTrack = useProfileStore((s) => s.selectTrack);
  const bestScoreByTrack = useProfileStore((s) => s.bestScoreByTrack);
  const startRace = useGameStore((s) => s.startRace);
  const setShowUltiModal = useGameStore((s) => s.setShowUltiModal);

  const resolvedQuality = useSettingsStore((s) => s.resolvedQuality);
  const qualityCfg = QUALITY_CONFIGS[resolvedQuality];
  const webgl = useMemo(() => checkWebGLSupport(), []);

  const activeTrack = getTrackById(selectedTrackId);
  const activeUlti = getUltiById(selectedUltiId);

  return (
    <div className="relative w-full h-full bg-[#05050a] overflow-y-auto cyber-scroll">
      {/* Live 3D Background Preview of Selected Track */}
      {webgl.supported && (
        <div className="fixed inset-0 z-0 opacity-60 pointer-events-none">
          <Canvas
            dpr={qualityCfg.dpr}
            gl={{ antialias: qualityCfg.antialias }}
            camera={{ position: [0, 3.6, 8], fov: 60, near: 0.2, far: 300 }}
          >
            <TrackPreviewScene track={activeTrack} />
          </Canvas>
        </div>
      )}
      <div className="fixed inset-0 z-0 bg-gradient-to-b from-[#05050a]/80 via-[#05050a]/55 to-[#05050a]/95 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 pt-24 pb-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="font-mono text-xs tracking-[0.3em] text-[#00F5FF] mb-1">
              NEON VELOCITY // TRACKS
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-wider text-white">
              CYBER CIRCUITS
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <NeonButton onClick={() => setShowUltiModal(true)} variant="blue" size="lg">
              <UltiIcon id={activeUlti.id} className="w-4 h-4" /> ULTI: {activeUlti.shortName}
            </NeonButton>
            <NeonButton onClick={startRace} variant="pink" size="lg">
              <Play className="w-4 h-4 fill-current" /> LAUNCH {activeTrack.name}
            </NeonButton>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TRACKS.map((track) => {
            const isSelected = track.id === selectedTrackId;
            const best = bestScoreByTrack[track.id] ?? 0;

            return (
              <GlassPanel
                key={track.id}
                onClick={() => {
                  audioManager.playUiClick();
                  selectTrack(track.id);
                }}
                className={`p-5 cursor-pointer transition-all duration-300 flex flex-col justify-between ${
                  isSelected
                    ? 'border-[#00d4ff] shadow-[0_0_28px_rgba(0,212,255,0.3)] -translate-y-1'
                    : 'hover:border-white/35'
                }`}
              >
                <div>
                  {/* Stylized Track Atmosphere Banner */}
                  <div
                    className="relative h-40 rounded-xl overflow-hidden mb-4 border border-white/15 flex flex-col justify-end p-3.5"
                    style={{
                      background: `radial-gradient(circle at 50% 25%, ${track.palette.primary}44, ${track.palette.skyBottom} 65%, ${track.palette.skyTop} 100%)`,
                    }}
                  >
                    {/* Procedural Horizon Perspective Grid */}
                    <div
                      className="absolute inset-x-0 bottom-0 h-20 opacity-65"
                      style={{
                        backgroundImage: `linear-gradient(${track.palette.secondary}55 1px, transparent 1px), linear-gradient(90deg, ${track.palette.primary}55 1px, transparent 1px)`,
                        backgroundSize: '20px 14px',
                        transform: 'perspective(120px) rotateX(48deg)',
                        transformOrigin: 'bottom',
                      }}
                    />
                    <div className="relative z-10 flex items-center justify-between">
                      <span
                        className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-widest border"
                        style={{
                          color: '#fff',
                          backgroundColor: `${track.palette.primary}33`,
                          borderColor: track.palette.primary,
                        }}
                      >
                        {track.difficultyLabel}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-black/60 border border-white/20 text-[10px] font-mono text-[#00ff9d]">
                        {track.scoreMultiplier.toFixed(2)}x SCORE
                      </span>
                    </div>
                  </div>

                  <div className="font-mono text-[10px] tracking-[0.2em] text-slate-400">
                    {track.subtitle}
                  </div>
                  <h2 className="font-display text-2xl font-black tracking-wider text-white mt-0.5 mb-2">
                    {track.name}
                  </h2>
                  <p className="text-slate-300 text-sm leading-relaxed mb-5">
                    {track.description}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-white/10">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="flex items-center gap-1.5 text-slate-400">
                      <Trophy className="w-3.5 h-3.5 text-[#ffb800]" /> BEST SCORE
                    </span>
                    <span className="font-bold text-white">{best.toLocaleString()}</span>
                  </div>

                  <div className="flex gap-2">
                    <NeonButton
                      variant={isSelected ? 'ghost' : 'blue'}
                      size="sm"
                      className="flex-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        selectTrack(track.id);
                      }}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#00ff9d]" /> ACTIVE
                        </>
                      ) : (
                        'SELECT'
                      )}
                    </NeonButton>
                    <NeonButton
                      variant="pink"
                      size="sm"
                      className="flex-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        selectTrack(track.id);
                        startRace();
                      }}
                    >
                      <Zap className="w-3.5 h-3.5" /> RACE
                    </NeonButton>
                  </div>
                </div>
              </GlassPanel>
            );
          })}
        </div>
      </div>
    </div>
  );
}

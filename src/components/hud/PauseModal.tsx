import { Home, Play, RotateCcw, Sliders, Volume2, VolumeX } from 'lucide-react';
import { audioManager } from '../../audio/AudioManager';
import { useGameStore } from '../../store/useGameStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { GlassPanel } from '../ui/GlassPanel';
import { NeonButton } from '../ui/NeonButton';

export function PauseModal() {
  const gamePhase = useGameStore((s) => s.gamePhase);
  const resumeGame = useGameStore((s) => s.resumeGame);
  const restartRace = useGameStore((s) => s.restartRace);
  const navigate = useGameStore((s) => s.navigate);
  const setShowSettingsModal = useGameStore((s) => s.setShowSettingsModal);

  const muted = useSettingsStore((s) => s.muted);
  const toggleMuted = useSettingsStore((s) => s.toggleMuted);

  if (gamePhase !== 'paused') return null;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
      <GlassPanel className="max-w-sm w-full p-7 text-center border-[#A855F7]/45">
        <div className="font-mono text-xs tracking-[0.3em] text-[#00F5FF] mb-1">
          SIMULATION SUSPENDED
        </div>
        <h2 className="font-display text-3xl font-black tracking-wider text-white mb-6">
          RACE PAUSED
        </h2>

        <div className="space-y-3">
          <NeonButton onClick={resumeGame} variant="blue" size="lg" className="w-full">
            <Play className="w-4 h-4" /> RESUME
          </NeonButton>

          <NeonButton onClick={restartRace} variant="pink" size="md" className="w-full">
            <RotateCcw className="w-4 h-4" /> REINITIALIZE
          </NeonButton>

          <div className="grid grid-cols-2 gap-2.5">
            <NeonButton
              onClick={() => {
                audioManager.unlock();
                toggleMuted();
              }}
              variant="ghost"
              size="sm"
            >
              {muted ? (
                <VolumeX className="w-3.5 h-3.5 text-[#FF3131]" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-[#00F5FF]" />
              )}
              {muted ? 'UNMUTE' : 'MUTE'}
            </NeonButton>

            <NeonButton
              onClick={() => setShowSettingsModal(true)}
              variant="ghost"
              size="sm"
            >
              <Sliders className="w-3.5 h-3.5 text-[#A855F7]" /> SETTINGS
            </NeonButton>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <NeonButton onClick={() => navigate('garage')} variant="ghost" size="sm">
              NEON GARAGE
            </NeonButton>
            <NeonButton onClick={() => navigate('home')} variant="ghost" size="sm">
              <Home className="w-3.5 h-3.5" /> MAIN MENU
            </NeonButton>
          </div>
        </div>
      </GlassPanel>
    </div>
  );
}

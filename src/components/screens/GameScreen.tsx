import { useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { QUALITY_CONFIGS } from '../../config/theme';
import { liveInputState, resetInputState } from '../../game/input';
import { GameScene } from '../../scenes/GameScene';
import { useGameStore } from '../../store/useGameStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { checkWebGLSupport } from '../../utils/webgl';
import { WebGLFallback } from '../ErrorBoundary';
import { GameHUD } from '../hud/GameHUD';
import { PauseModal } from '../hud/PauseModal';
import { TouchControls } from '../hud/TouchControls';

export function GameScreen() {
  const resolvedQuality = useSettingsStore((s) => s.resolvedQuality);
  const qualityCfg = QUALITY_CONFIGS[resolvedQuality];
  const webgl = useMemo(() => checkWebGLSupport(), []);

  // Keyboard bindings for driving + ESC pause toggle
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        const { gamePhase, pauseGame, resumeGame } = useGameStore.getState();
        if (gamePhase === 'playing') pauseGame();
        else if (gamePhase === 'paused') resumeGame();
        return;
      }

      if (e.code === 'KeyW' || e.code === 'ArrowUp') liveInputState.accelerate = true;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') liveInputState.brake = true;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') liveInputState.left = true;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') liveInputState.right = true;
      if (e.code === 'Space') {
        e.preventDefault();
        liveInputState.nitro = true;
      }
      if (e.code === 'KeyE' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        liveInputState.ulti = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') liveInputState.accelerate = false;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') liveInputState.brake = false;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') liveInputState.left = false;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') liveInputState.right = false;
      if (e.code === 'Space') liveInputState.nitro = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      resetInputState();
    };
  }, []);

  if (!webgl.supported) {
    return (
      <div className="w-full h-full pt-16">
        <WebGLFallback reason={webgl.reason} />
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[#05050a] overflow-hidden">
      <Canvas
        dpr={qualityCfg.dpr}
        shadows={qualityCfg.shadows}
        gl={{ antialias: qualityCfg.antialias, powerPreference: 'high-performance' }}
        camera={{ fov: 62, near: 0.2, far: 380, position: [1.1, 3.3, 7.6] }}
      >
        <GameScene />
      </Canvas>
      <GameHUD />
      <TouchControls />
      <PauseModal />
    </div>
  );
}

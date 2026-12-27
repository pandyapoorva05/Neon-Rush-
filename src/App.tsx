import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { audioManager } from './audio/AudioManager';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoadingScreen } from './components/LoadingScreen';
import { Navbar } from './components/layout/Navbar';
import { PlayerNameModal } from './components/ui/PlayerNameModal';
import { SettingsModal } from './components/ui/SettingsModal';
import { UltiSelectionModal } from './components/ui/UltiSelectionModal';
import { UnlockRewardModal } from './components/ui/UnlockRewardModal';
import { useGameStore } from './store/useGameStore';
import { useSettingsStore } from './store/useSettingsStore';
import { HomeScreen } from './components/screens/HomeScreen';
import { GarageScreen } from './components/screens/GarageScreen';
import { TracksScreen } from './components/screens/TracksScreen';
import { GameScreen } from './components/screens/GameScreen';
import { GameOverScreen } from './components/screens/GameOverScreen';
import { LeaderboardScreen } from './components/screens/LeaderboardScreen';
import { AboutScreen } from './components/screens/AboutScreen';

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const route = useGameStore((s) => s.route);
  const pauseGame = useGameStore((s) => s.pauseGame);
  const muted = useSettingsStore((s) => s.muted);
  const musicEnabled = useSettingsStore((s) => s.musicEnabled);
  const sfxEnabled = useSettingsStore((s) => s.sfxEnabled);
  const musicVolume = useSettingsStore((s) => s.musicVolume);
  const sfxVolume = useSettingsStore((s) => s.sfxVolume);
  const screenRef = useRef<HTMLDivElement | null>(null);

  // Unlock Web Audio on first user interaction
  useEffect(() => {
    const handleFirstInteraction = () => {
      audioManager.unlock();
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
    window.addEventListener('pointerdown', handleFirstInteraction, { passive: true });
    window.addEventListener('keydown', handleFirstInteraction);
    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, []);

  // Sync all audio settings
  useEffect(() => {
    audioManager.syncSettings();
  }, [muted, musicEnabled, sfxEnabled, musicVolume, sfxVolume]);

  // Pause automatically when tab loses focus
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden) {
        pauseGame();
      }
    };
    const onBlur = () => {
      pauseGame();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onBlur);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', onBlur);
    };
  }, [pauseGame]);

  // GSAP transition between routes
  useEffect(() => {
    if (!loaded || !screenRef.current) return;
    gsap.fromTo(
      screenRef.current,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', clearProps: 'transform' }
    );
  }, [route, loaded]);

  return (
    <ErrorBoundary>
      {!loaded && <LoadingScreen onComplete={() => setLoaded(true)} />}
      <div className="relative w-screen h-screen bg-[#080811] overflow-hidden">
        <Navbar />
        <main ref={screenRef} className="w-full h-full">
          {route === 'home' && <HomeScreen />}
          {route === 'garage' && <GarageScreen />}
          {route === 'tracks' && <TracksScreen />}
          {route === 'game' && <GameScreen />}
          {route === 'gameover' && <GameOverScreen />}
          {route === 'leaderboard' && <LeaderboardScreen />}
          {route === 'about' && <AboutScreen />}
        </main>
        <PlayerNameModal />
        <UltiSelectionModal />
        <SettingsModal />
        <UnlockRewardModal />
      </div>
    </ErrorBoundary>
  );
}

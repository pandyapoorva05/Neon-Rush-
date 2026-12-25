import { useState } from 'react';
import { Coins, Menu, Sliders, Volume2, VolumeX, X } from 'lucide-react';
import { audioManager } from '../../audio/AudioManager';
import { useCountUp } from '../../hooks/useCountUp';
import { AppRoute, useGameStore } from '../../store/useGameStore';
import { useProfileStore } from '../../store/useProfileStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { NVMonogram, NVWordmark } from '../ui/NVLogo';

const NAV_ITEMS: { route: AppRoute; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'garage', label: 'Neon Garage' },
  { route: 'tracks', label: 'Cyber Circuits' },
  { route: 'leaderboard', label: 'Rankings' },
  { route: 'about', label: 'How To Play' },
];

export function Navbar() {
  const route = useGameStore((s) => s.route);
  const navigate = useGameStore((s) => s.navigate);
  const setShowNamePrompt = useGameStore((s) => s.setShowNamePrompt);
  const setShowSettingsModal = useGameStore((s) => s.setShowSettingsModal);
  const credits = useProfileStore((s) => s.credits);
  const playerName = useProfileStore((s) => s.playerName);
  const muted = useSettingsStore((s) => s.muted);
  const toggleMuted = useSettingsStore((s) => s.toggleMuted);

  const animatedCredits = useCountUp(credits, 550);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (route === 'game') return null;

  const handleNav = (target: AppRoute) => {
    audioManager.playUiClick();
    navigate(target);
    setMobileOpen(false);
  };

  const handleToggleMute = () => {
    audioManager.unlock();
    toggleMuted();
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 px-4 sm:px-6 lg:px-8 pt-3.5 pointer-events-none">
      <div className="max-w-7xl mx-auto studio-panel rounded-xl px-4 sm:px-5 h-14 flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-4 pointer-events-auto border-[#00F5FF]/20">
        {/* Left: Brand Logo & NV Monogram */}
        <div className="flex items-center justify-start">
          <button
            onClick={() => handleNav('home')}
            onMouseEnter={() => audioManager.playUiHover()}
            className="flex items-center gap-2.5 group focus:outline-none"
          >
            <NVMonogram size="sm" />
            <div className="flex flex-col items-start leading-none">
              <NVWordmark compact />
              <span className="hidden xl:block text-[9px] font-mono tracking-[0.24em] text-slate-400 mt-0.5">
                BEYOND LIGHT // 2099
              </span>
            </div>
          </button>
        </div>

        {/* Center: Evenly Spaced Navigation Links */}
        <nav className="hidden lg:flex items-center justify-center gap-1">
          {NAV_ITEMS.map(({ route: itemRoute, label }) => {
            const active = route === itemRoute;
            return (
              <button
                key={itemRoute}
                onClick={() => handleNav(itemRoute)}
                onMouseEnter={() => audioManager.playUiHover()}
                className={`relative px-3 py-1.5 rounded-lg text-xs font-medium tracking-wide whitespace-nowrap transition-all duration-200 ${
                  active
                    ? 'text-[#F1F5FF] bg-[#00F5FF]/10 border border-[#00F5FF]/30'
                    : 'text-slate-400 border border-transparent hover:text-[#F1F5FF] hover:bg-white/[0.05]'
                }`}
              >
                {label}
                <span
                  className={`absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#00F5FF] to-[#A855F7] transition-transform duration-200 origin-center ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Right: Integrated Game HUD Controls */}
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={() => {
              audioManager.playUiClick();
              setShowNamePrompt(true);
            }}
            title="Change Velocity Driver Callsign"
            className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#080811]/70 border border-white/10 hover:border-[#00F5FF]/55 text-xs font-mono text-slate-200 transition-colors"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#00F5FF] animate-pulse" />
            <span className="tracking-wider">{playerName}</span>
          </button>

          <div
            title="Neon Credits"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#080811]/70 border border-[#FBBF24]/25 text-xs font-mono text-[#FBBF24] tabular-nums"
          >
            <Coins className="w-3.5 h-3.5" />
            <span>{animatedCredits.toLocaleString()}</span>
            <span className="hidden sm:inline text-[10px] opacity-80">NC</span>
          </div>

          <button
            onClick={() => {
              audioManager.playUiClick();
              setShowSettingsModal(true);
            }}
            aria-label="Open Settings"
            title="Settings"
            className="hidden sm:flex p-2 rounded-lg bg-[#080811]/70 border border-white/10 hover:border-[#A855F7]/65 text-slate-300 hover:text-white transition-colors"
          >
            <Sliders className="w-4 h-4" />
          </button>

          <button
            onClick={handleToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            title={muted ? 'Unmute Audio' : 'Mute Audio'}
            className={`p-2 rounded-lg border transition-colors ${
              muted
                ? 'bg-[#FF3131]/15 border-[#FF3131]/45 text-[#FF3131]'
                : 'bg-[#00F5FF]/10 border-[#00F5FF]/35 text-[#00F5FF] hover:bg-[#00F5FF]/20'
            }`}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={() => {
              audioManager.playUiClick();
              setMobileOpen((v) => !v);
            }}
            aria-label="Toggle Menu"
            className="lg:hidden p-2 rounded-lg bg-[#080811]/70 border border-white/15 text-slate-200 hover:text-white transition-colors"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Dropdown */}
      {mobileOpen && (
        <div className="lg:hidden mt-2 max-w-7xl mx-auto studio-panel rounded-xl p-2.5 space-y-1 pointer-events-auto">
          {NAV_ITEMS.map(({ route: itemRoute, label }) => {
            const active = route === itemRoute;
            return (
              <button
                key={itemRoute}
                onClick={() => handleNav(itemRoute)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium tracking-wide transition-colors ${
                  active
                    ? 'bg-[#A855F7]/20 text-[#00F5FF] border border-[#00F5FF]/35'
                    : 'text-slate-300 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                <span>{label}</span>
                {active && <span className="w-1.5 h-1.5 rounded-full bg-[#00F5FF]" />}
              </button>
            );
          })}
          <div className="flex items-center justify-between pt-2 mt-1 border-t border-white/10 px-2 text-xs">
            <button
              onClick={() => {
                setShowNamePrompt(true);
                setMobileOpen(false);
              }}
              className="text-slate-300 hover:text-[#00F5FF] transition-colors"
            >
              Tag: <span className="text-white font-medium">{playerName}</span>
            </button>
            <button
              onClick={() => {
                setShowSettingsModal(true);
                setMobileOpen(false);
              }}
              className="text-[#A855F7] hover:text-white font-medium transition-colors"
            >
              Settings
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

import { useState } from 'react';
import { UserCheck } from 'lucide-react';
import { useProfileStore } from '../../store/useProfileStore';
import { useGameStore } from '../../store/useGameStore';
import { GlassPanel } from './GlassPanel';
import { NeonButton } from './NeonButton';

export function PlayerNameModal() {
  const playerName = useProfileStore((s) => s.playerName);
  const setPlayerName = useProfileStore((s) => s.setPlayerName);
  const showNamePrompt = useGameStore((s) => s.showNamePrompt);
  const setShowNamePrompt = useGameStore((s) => s.setShowNamePrompt);
  const [value, setValue] = useState(playerName);

  if (!showNamePrompt) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPlayerName(value);
    setShowNamePrompt(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
      <GlassPanel className="max-w-md w-full p-6 border-[#00d4ff]/40">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2.5 rounded-xl bg-[#00d4ff]/15 border border-[#00d4ff]/40">
            <UserCheck className="w-5 h-5 text-[#00d4ff]" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold tracking-wider text-white">
              DRIVER CALLSIGN
            </h3>
            <p className="text-xs text-slate-400">
              Register your tag for Neon Velocity — Velocity Rankings
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <input
            type="text"
            maxLength={14}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="ENTER CALLSIGN..."
            autoFocus
            className="w-full rounded-xl bg-black/50 border border-[#00d4ff]/40 px-4 py-3 font-mono text-base uppercase tracking-widest text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00d4ff] focus:shadow-[0_0_16px_rgba(0,212,255,0.3)]"
          />
          <div className="flex items-center justify-end gap-3">
            <NeonButton
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowNamePrompt(false)}
            >
              CANCEL
            </NeonButton>
            <NeonButton type="submit" variant="blue" size="sm">
              CONFIRM TAG
            </NeonButton>
          </div>
        </form>
      </GlassPanel>
    </div>
  );
}

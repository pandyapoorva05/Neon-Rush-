import { useMemo, useState } from 'react';
import { Edit3, Trophy } from 'lucide-react';
import { audioManager } from '../../audio/AudioManager';
import { getCarById } from '../../config/cars';
import { getTrackById, TrackId, TRACKS } from '../../config/tracks';
import { useGameStore } from '../../store/useGameStore';
import { useProfileStore } from '../../store/useProfileStore';
import { GlassPanel } from '../ui/GlassPanel';
import { NeonButton } from '../ui/NeonButton';

type TrackFilter = 'all' | TrackId;

export function LeaderboardScreen() {
  const leaderboard = useProfileStore((s) => s.leaderboard);
  const playerName = useProfileStore((s) => s.playerName);
  const totalDistance = useProfileStore((s) => s.totalDistance);
  const bestSpeedKmh = useProfileStore((s) => s.bestSpeedKmh);
  const setShowNamePrompt = useGameStore((s) => s.setShowNamePrompt);
  const startRace = useGameStore((s) => s.startRace);

  const [filter, setFilter] = useState<TrackFilter>('all');

  const filtered = useMemo(() => {
    const list =
      filter === 'all' ? leaderboard : leaderboard.filter((entry) => entry.trackId === filter);
    return [...list].sort((a, b) => b.score - a.score);
  }, [leaderboard, filter]);

  return (
    <div className="w-full h-full bg-[#080811] overflow-y-auto cyber-scroll pt-24 pb-12 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="font-mono text-xs tracking-[0.3em] text-[#A855F7] mb-1">
              NEON VELOCITY // HALL OF FAME
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-wider text-white">
              VELOCITY RANKINGS
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <GlassPanel className="px-4 py-2 flex items-center gap-3">
              <div>
                <div className="text-[10px] font-mono text-slate-400">DRIVER TAG</div>
                <div className="font-mono text-sm font-bold text-[#00d4ff]">{playerName}</div>
              </div>
              <button
                onClick={() => {
                  audioManager.playUiClick();
                  setShowNamePrompt(true);
                }}
                aria-label="Edit player name"
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-200 transition"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            </GlassPanel>

            <NeonButton onClick={startRace} variant="pink" size="md">
              SET NEW RECORD
            </NeonButton>
          </div>
        </div>

        {/* Career Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          <GlassPanel className="p-4">
            <div className="text-[10px] font-mono text-slate-400">CAREER DISTANCE</div>
            <div className="font-display text-xl font-bold text-white">
              {totalDistance.toLocaleString()} m
            </div>
          </GlassPanel>
          <GlassPanel className="p-4">
            <div className="text-[10px] font-mono text-slate-400">PEAK VELOCITY</div>
            <div className="font-display text-xl font-bold text-[#00d4ff]">
              {bestSpeedKmh} KM/H
            </div>
          </GlassPanel>
          <GlassPanel className="p-4 col-span-2 sm:col-span-1">
            <div className="text-[10px] font-mono text-slate-400">TRACKED RECORDS</div>
            <div className="font-display text-xl font-bold text-[#ff2a8a]">
              {filtered.length} RUNS
            </div>
          </GlassPanel>
        </div>

        {/* Track Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-5">
          <button
            onClick={() => {
              audioManager.playUiClick();
              setFilter('all');
            }}
            className={`px-4 py-2 rounded-xl font-display text-xs font-bold tracking-wider border transition ${
              filter === 'all'
                ? 'bg-[#00d4ff]/20 border-[#00d4ff] text-[#00d4ff]'
                : 'bg-white/5 border-white/10 text-slate-300 hover:border-white/30'
            }`}
          >
            ALL SECTORS
          </button>
          {TRACKS.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                audioManager.playUiClick();
                setFilter(t.id);
              }}
              className={`px-4 py-2 rounded-xl font-display text-xs font-bold tracking-wider border transition ${
                filter === t.id
                  ? 'bg-[#00d4ff]/20 border-[#00d4ff] text-[#00d4ff]'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:border-white/30'
              }`}
            >
              {t.name}
            </button>
          ))}
        </div>

        {/* Leaderboard Table */}
        <GlassPanel className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-[11px] font-mono tracking-widest text-slate-400 uppercase bg-white/[0.02]">
                  <th className="py-3.5 px-4">Velocity Rank</th>
                  <th className="py-3.5 px-4">Driver</th>
                  <th className="py-3.5 px-4">Cyber Circuit</th>
                  <th className="py-3.5 px-4">Machine</th>
                  <th className="py-3.5 px-4 text-right">High Score</th>
                  <th className="py-3.5 px-4 text-right">Distance</th>
                  <th className="py-3.5 px-4 text-right">Best Speed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {filtered.map((entry, idx) => {
                  const track = getTrackById(entry.trackId);
                  const car = getCarById(entry.carId);
                  return (
                    <tr
                      key={entry.id}
                      className={`transition-colors ${
                        entry.isPlayer
                          ? 'bg-[#00d4ff]/10 hover:bg-[#00d4ff]/15'
                          : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <td className="py-3.5 px-4 font-display font-bold">
                        {idx === 0 ? (
                          <span className="inline-flex items-center gap-1 text-[#ffb800]">
                            <Trophy className="w-4 h-4" /> #1
                          </span>
                        ) : (
                          <span className="text-slate-300">#{idx + 1}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-white">
                        {entry.playerName}
                        {entry.isPlayer && (
                          <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-[#00d4ff]/20 text-[#00d4ff]">
                            YOU
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-300">{track.name}</td>
                      <td className="py-3.5 px-4 text-slate-300">{car.name}</td>
                      <td className="py-3.5 px-4 text-right font-display font-bold text-[#00d4ff]">
                        {entry.score.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-200">
                        {entry.distance.toLocaleString()} m
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-[#ff2a8a]">
                        {entry.maxSpeedKmh} KM/H
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}

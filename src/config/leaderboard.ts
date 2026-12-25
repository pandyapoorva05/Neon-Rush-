import { TrackId } from './tracks';

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  distance: number; // meters
  maxSpeedKmh: number;
  trackId: TrackId;
  carId: string;
  createdAt: string;
  isPlayer?: boolean;
}

export interface LeaderboardStorageAdapter {
  getEntries(): LeaderboardEntry[];
  saveEntries(entries: LeaderboardEntry[]): void;
  addEntry(entry: LeaderboardEntry): LeaderboardEntry[];
  clearPlayerEntries(): void;
}

export const SEED_LEADERBOARD_ENTRIES: LeaderboardEntry[] = [
  {
    id: 'seed-1',
    playerName: 'KAI_ZERO',
    score: 28450,
    distance: 6420,
    maxSpeedKmh: 356,
    trackId: 'midnight-highway',
    carId: 'titan-apex',
    createdAt: '2026-11-18T22:15:00.000Z',
  },
  {
    id: 'seed-2',
    playerName: 'NYX_VALKYRIE',
    score: 21900,
    distance: 5180,
    maxSpeedKmh: 332,
    trackId: 'cyber-tunnel',
    carId: 'hyperion-ev',
    createdAt: '2026-11-24T01:40:00.000Z',
  },
  {
    id: 'seed-3',
    playerName: 'SOLARIS_99',
    score: 16750,
    distance: 4110,
    maxSpeedKmh: 318,
    trackId: 'neon-city',
    carId: 'phantom-gt',
    createdAt: '2026-12-01T19:05:00.000Z',
  },
  {
    id: 'seed-4',
    playerName: 'VEX_DRIFT',
    score: 11200,
    distance: 2940,
    maxSpeedKmh: 289,
    trackId: 'neon-city',
    carId: 'vortex-x',
    createdAt: '2026-12-04T23:50:00.000Z',
  },
  {
    id: 'seed-5',
    playerName: 'ECHO_BYTE',
    score: 8400,
    distance: 2210,
    maxSpeedKmh: 274,
    trackId: 'cyber-tunnel',
    carId: 'vortex-x',
    createdAt: '2026-12-07T03:12:00.000Z',
  },
];

const LEADERBOARD_KEY = 'neon_rush_leaderboard_v1';

export class LocalStorageLeaderboardAdapter implements LeaderboardStorageAdapter {
  private readonly maxEntries = 30;

  getEntries(): LeaderboardEntry[] {
    try {
      const raw = window.localStorage.getItem(LEADERBOARD_KEY);
      if (!raw) {
        this.saveEntries(SEED_LEADERBOARD_ENTRIES);
        return [...SEED_LEADERBOARD_ENTRIES];
      }
      const parsed = JSON.parse(raw) as LeaderboardEntry[];
      if (!Array.isArray(parsed) || parsed.length === 0) {
        this.saveEntries(SEED_LEADERBOARD_ENTRIES);
        return [...SEED_LEADERBOARD_ENTRIES];
      }
      return parsed.sort((a, b) => b.score - a.score);
    } catch {
      return [...SEED_LEADERBOARD_ENTRIES];
    }
  }

  saveEntries(entries: LeaderboardEntry[]): void {
    try {
      const sorted = [...entries].sort((a, b) => b.score - a.score).slice(0, this.maxEntries);
      window.localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(sorted));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  addEntry(entry: LeaderboardEntry): LeaderboardEntry[] {
    const current = this.getEntries();
    const updated = [...current, entry]
      .sort((a, b) => b.score - a.score)
      .slice(0, this.maxEntries);
    this.saveEntries(updated);
    return updated;
  }

  clearPlayerEntries(): void {
    this.saveEntries(SEED_LEADERBOARD_ENTRIES);
  }
}

export const leaderboardAdapter: LeaderboardStorageAdapter = new LocalStorageLeaderboardAdapter();

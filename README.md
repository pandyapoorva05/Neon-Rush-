# NEON VELOCITY — 3D Cyberpunk Racing Game

**NEON VELOCITY** (*Beyond The Speed Of Light*) is a playable 3D cyberpunk arcade highway racer built with React, Three.js (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`), GSAP, Tailwind CSS, Zustand, and the Web Audio API. Every vehicle, road surface, skyscraper, hologram, particle, and sound effect is generated procedurally in-browser with zero external audio or 3D model files.

---

## Setup & Running

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

---

## Controls

### Desktop
| Key | Action |
| --- | --- |
| `W` / `↑` | Accelerate |
| `S` / `↓` | Brake / Slow Down |
| `A` / `←` | Steer Left |
| `D` / `→` | Steer Right |
| `SPACE` | Nitro Boost |
| `ESC` | Pause / Resume Race |

### Mobile / Touch
- Multi-touch on-screen controls (Steer Left/Right, Brake, Nitro, Accelerate) appear automatically on touch-capable devices.

---

## Architecture Overview

```text
src/
  audio/
    AudioManager.ts        # Web Audio API synthwave music, speed-reactive engine, SFX, mute
  cars/
    CarModel.tsx           # Procedural 3D meshes for 4 chassis silhouettes + color liveries
  components/
    ErrorBoundary.tsx      # React ErrorBoundary + WebGL unsupported fallback UI
    LoadingScreen.tsx      # Boot loader with progress bar
    hud/                   # GameHUD, PauseModal, TouchControls
    layout/                # Persistent responsive Navbar
    screens/               # Home, Garage, Tracks, Game, GameOver, Leaderboard, About
    ui/                    # GlassPanel, NeonButton, StatBar, PlayerNameModal
  config/
    cars.ts                # Car specs, prices, stats, physics profiles, color variants
    leaderboard.ts         # LeaderboardStorageAdapter + localStorage implementation + rival seeds
    theme.ts               # Color tokens & Low/Med/High quality presets
    tracks.ts              # Track environments, palettes, fog, multipliers
  game/
    collision.ts           # AABB crash + near-miss detection
    constants.ts           # 4-lane dimensions, pool sizes, unit conversions
    input.ts               # Mutable input state shared between keyboard & touch
    physics.ts             # Frame-rate independent acceleration, drag, steering, nitro, body roll
    scoring.ts             # Distance + speed multiplier + near-miss + nitro bonuses & credits
    traffic.ts             # Object-pooled traffic/barrier spawner with guaranteed open corridor
    types.ts               # Simulation interfaces
  scenes/
    GameScene.tsx          # Core R3F useFrame simulation loop (zero per-frame React state updates)
    GarageScene.tsx        # 3D turntable showroom with OrbitControls
    HomeScene.tsx          # Hero car platform, skyline, particles, smoothed mouse rotation
    PostFX.tsx             # Quality-aware Bloom, Vignette, ChromaticAberration
    TrackPreviewScene.tsx  # Live 3D background preview for Tracks screen
    tracks/
      TrackEnvironment.tsx # Chunk-recycled highway & track-specific 3D dressing
  store/
    useGameStore.ts        # Routing, run lifecycle, countdown, HUD snapshot
    useProfileStore.ts     # Credits, unlocked cars, selected car/track, career stats, leaderboard
    useSettingsStore.ts    # Mute toggle, graphics quality preset
  utils/
    storage.ts             # Safe localStorage helpers
    textures.ts            # Procedural Canvas2D textures (wet road, windows, billboards, particles)
    webgl.ts               # WebGL capability check + device quality auto-detection
```

---

## How to Extend

### Adding a New Car
1. Add a new `CarChassisType` union member in `src/config/cars.ts` (or reuse an existing chassis).
2. Append a new `CarConfig` object to `CARS` with display `stats` (`topSpeed`, `acceleration`, `handling`, `nitro`), gameplay `physics`, `price`, and `colors`.
3. Add the corresponding procedural geometry branch inside `src/cars/CarModel.tsx`.

### Adding a New Track
1. Add a new `TrackId` union member and `TrackConfig` entry in `src/config/tracks.ts` defining palette, fog distances, and multipliers.
2. Add the track's procedural chunk scenery block in `src/scenes/tracks/TrackEnvironment.tsx`.

### Swapping Leaderboard Storage
Implement `LeaderboardStorageAdapter` from `src/config/leaderboard.ts` (e.g., backed by a REST API) and export it as `leaderboardAdapter`.

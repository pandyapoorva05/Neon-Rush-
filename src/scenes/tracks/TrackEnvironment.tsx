import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TrackConfig } from '../../config/tracks';
import { CHUNK_COUNT, CHUNK_LENGTH, ROAD_WIDTH } from '../../game/constants';
import {
  getBillboardTexture,
  getBuildingWindowTexture,
  getCyberGridTexture,
  getRoadRoughnessTexture,
  getRoadTexture,
} from '../../utils/textures';

interface TrackEnvironmentProps {
  track: TrackConfig;
  speedRef: React.MutableRefObject<number>;
  pausedRef: React.MutableRefObject<boolean>;
}

const TOTAL_SPAN = CHUNK_COUNT * CHUNK_LENGTH;

export function TrackEnvironment({ track, speedRef, pausedRef }: TrackEnvironmentProps) {
  const chunkGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const chunkZPositions = useRef<number[]>(
    Array.from({ length: CHUNK_COUNT }, (_, i) => -i * CHUNK_LENGTH)
  );

  const textures = useMemo(() => {
    const roadMap = getRoadTexture(track.palette.laneLine, track.palette.edgeGlow);
    const roadRough = getRoadRoughnessTexture();
    const buildingMap = getBuildingWindowTexture(track.palette.primary, track.palette.secondary);
    const cyberGridMap = getCyberGridTexture('#A855F7', '#00F5FF');
    const billboards = [
      getBillboardTexture(0, track.palette.primary, track.palette.secondary),
      getBillboardTexture(1, track.palette.primary, track.palette.secondary),
      getBillboardTexture(2, track.palette.primary, track.palette.secondary),
      getBillboardTexture(3, track.palette.primary, track.palette.secondary),
    ];
    return { roadMap, roadRough, buildingMap, cyberGridMap, billboards };
  }, [track]);

  // Deterministic building layouts per chunk
  const chunkConfigs = useMemo(() => {
    return Array.from({ length: CHUNK_COUNT }, (_, i) => {
      const seed = (i + 1) * 137;
      const leftH1 = 18 + ((seed * 7) % 28);
      const leftH2 = 24 + ((seed * 13) % 34);
      const rightH1 = 20 + ((seed * 11) % 30);
      const rightH2 = 22 + ((seed * 17) % 36);
      return {
        leftH1,
        leftH2,
        rightH1,
        rightH2,
        hasBillboard: i % 2 === 0,
        billboardIdx: i % 4,
        billboardSide: i % 4 === 0 ? -1 : 1,
      };
    });
  }, []);

  useFrame((_, delta) => {
    if (pausedRef.current) return;
    const dt = Math.min(delta, 0.05);
    const dz = speedRef.current * dt;

    for (let i = 0; i < CHUNK_COUNT; i++) {
      let z = chunkZPositions.current[i] + dz;
      if (z > CHUNK_LENGTH) {
        z -= TOTAL_SPAN;
      }
      chunkZPositions.current[i] = z;
      const grp = chunkGroupRefs.current[i];
      if (grp) {
        grp.position.z = z;
      }
    }
  });

  return (
    <group>
      {/* Distant Horizon Glow Backdrop */}
      <mesh position={[0, 14, -275]}>
        <planeGeometry args={[460, 140]} />
        <meshBasicMaterial color={track.palette.skyBottom} fog={false} />
      </mesh>
      <mesh position={[0, 5, -265]}>
        <circleGeometry args={[36, 32]} />
        <meshBasicMaterial color={track.palette.primary} transparent opacity={0.18} fog={false} />
      </mesh>

      {chunkConfigs.map((cfg, i) => (
        <group
          key={i}
          ref={(el) => {
            chunkGroupRefs.current[i] = el;
          }}
          position={[0, 0, -i * CHUNK_LENGTH]}
        >
          {/* Wet Reflective Highway Surface */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
            <planeGeometry args={[ROAD_WIDTH, CHUNK_LENGTH]} />
            <meshStandardMaterial
              map={textures.roadMap}
              roughnessMap={textures.roadRough}
              roughness={0.28}
              metalness={0.55}
              emissive={track.palette.secondary}
              emissiveMap={textures.roadMap}
              emissiveIntensity={0.45}
            />
          </mesh>

          {/* Left & Right Glowing Curb Rails */}
          <mesh position={[-ROAD_WIDTH / 2 - 0.22, 0.35, 0]}>
            <boxGeometry args={[0.4, 0.7, CHUNK_LENGTH]} />
            <meshStandardMaterial color="#0b0d1a" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh position={[ROAD_WIDTH / 2 + 0.22, 0.35, 0]}>
            <boxGeometry args={[0.4, 0.7, CHUNK_LENGTH]} />
            <meshStandardMaterial color="#0b0d1a" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh position={[-ROAD_WIDTH / 2 - 0.02, 0.58, 0]}>
            <boxGeometry args={[0.08, 0.08, CHUNK_LENGTH]} />
            <meshBasicMaterial color={track.palette.edgeGlow} />
          </mesh>
          <mesh position={[ROAD_WIDTH / 2 + 0.02, 0.58, 0]}>
            <boxGeometry args={[0.08, 0.08, CHUNK_LENGTH]} />
            <meshBasicMaterial color={track.palette.edgeGlow} />
          </mesh>

          {/* TRACK 1: NEON CITY */}
          {track.id === 'neon-city' && (
            <group>
              {/* Glowing Cyberpunk Grid Flanks */}
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-18.5, -0.04, 0]}>
                <planeGeometry args={[22, CHUNK_LENGTH]} />
                <meshBasicMaterial map={textures.cyberGridMap} />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[18.5, -0.04, 0]}>
                <planeGeometry args={[22, CHUNK_LENGTH]} />
                <meshBasicMaterial map={textures.cyberGridMap} />
              </mesh>
              {/* Animated Laser Edge Beams */}
              <mesh position={[-8.8, 1.35, 0]}>
                <boxGeometry args={[0.06, 0.06, 16]} />
                <meshBasicMaterial color="#00F5FF" />
              </mesh>
              <mesh position={[8.8, 1.35, 0]}>
                <boxGeometry args={[0.06, 0.06, 16]} />
                <meshBasicMaterial color="#A855F7" />
              </mesh>

              {/* Left Skyscrapers */}
              <mesh position={[-15.5, cfg.leftH1 / 2, -10]}>
                <boxGeometry args={[9, cfg.leftH1, 14]} />
                <meshStandardMaterial
                  map={textures.buildingMap}
                  emissive="#ffffff"
                  emissiveMap={textures.buildingMap}
                  emissiveIntensity={0.85}
                  roughness={0.4}
                />
              </mesh>
              <mesh position={[-16.5, cfg.leftH2 / 2, 11]}>
                <boxGeometry args={[10, cfg.leftH2, 15]} />
                <meshStandardMaterial
                  map={textures.buildingMap}
                  emissive="#ffffff"
                  emissiveMap={textures.buildingMap}
                  emissiveIntensity={0.75}
                  roughness={0.4}
                />
              </mesh>

              {/* Right Skyscrapers */}
              <mesh position={[15.5, cfg.rightH1 / 2, -9]}>
                <boxGeometry args={[9, cfg.rightH1, 14]} />
                <meshStandardMaterial
                  map={textures.buildingMap}
                  emissive="#ffffff"
                  emissiveMap={textures.buildingMap}
                  emissiveIntensity={0.85}
                  roughness={0.4}
                />
              </mesh>
              <mesh position={[16.5, cfg.rightH2 / 2, 12]}>
                <boxGeometry args={[10, cfg.rightH2, 15]} />
                <meshStandardMaterial
                  map={textures.buildingMap}
                  emissive="#ffffff"
                  emissiveMap={textures.buildingMap}
                  emissiveIntensity={0.75}
                  roughness={0.4}
                />
              </mesh>

              {/* Street Lamps */}
              {[-12, 10].map((lz) => (
                <group key={lz}>
                  <mesh position={[-8.1, 3.2, lz]}>
                    <boxGeometry args={[0.14, 6.4, 0.14]} />
                    <meshStandardMaterial color="#151828" />
                  </mesh>
                  <mesh position={[-7.2, 6.3, lz]}>
                    <boxGeometry args={[2.0, 0.14, 0.25]} />
                    <meshBasicMaterial color={track.palette.secondary} />
                  </mesh>
                  <mesh position={[8.1, 3.2, lz]}>
                    <boxGeometry args={[0.14, 6.4, 0.14]} />
                    <meshStandardMaterial color="#151828" />
                  </mesh>
                  <mesh position={[7.2, 6.3, lz]}>
                    <boxGeometry args={[2.0, 0.14, 0.25]} />
                    <meshBasicMaterial color={track.palette.primary} />
                  </mesh>
                </group>
              ))}

              {/* Holographic Billboards */}
              {cfg.hasBillboard && (
                <mesh
                  position={[cfg.billboardSide * 9.8, 9.5, 0]}
                  rotation={[0, cfg.billboardSide * -0.35, 0]}
                >
                  <planeGeometry args={[7.2, 2.7]} />
                  <meshBasicMaterial
                    map={textures.billboards[cfg.billboardIdx]}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              )}
            </group>
          )}

          {/* TRACK 2: CYBER TUNNEL */}
          {track.id === 'cyber-tunnel' && (
            <group>
              {/* Enclosed Dark Ribbed Tunnel Shell */}
              <mesh position={[0, 5.2, 0]} rotation={[0, 0, Math.PI / 8]}>
                <cylinderGeometry args={[11.2, 11.2, CHUNK_LENGTH, 8, 1, true]} />
                <meshStandardMaterial
                  color="#070514"
                  roughness={0.4}
                  metalness={0.65}
                  side={THREE.BackSide}
                />
              </mesh>
              {/* Glowing Speed Rings */}
              {[-14.6, 0, 14.6].map((rz, rIdx) => (
                <group key={rz} position={[0, 4.4, rz]}>
                  <mesh>
                    <torusGeometry args={[10.4, 0.16, 8, 24]} />
                    <meshBasicMaterial
                      color={rIdx % 2 === 0 ? track.palette.primary : track.palette.secondary}
                    />
                  </mesh>
                  {/* Side Conduit Bars */}
                  <mesh position={[-8.8, -1.6, 0]}>
                    <boxGeometry args={[0.25, 0.25, 13]} />
                    <meshBasicMaterial color={track.palette.secondary} />
                  </mesh>
                  <mesh position={[8.8, -1.6, 0]}>
                    <boxGeometry args={[0.25, 0.25, 13]} />
                    <meshBasicMaterial color={track.palette.primary} />
                  </mesh>
                </group>
              ))}
            </group>
          )}

          {/* TRACK 3: MIDNIGHT HIGHWAY */}
          {track.id === 'midnight-highway' && (
            <group>
              {/* Elevated Viaduct Under-Deck & Support Pillars */}
              <mesh position={[0, -0.45, 0]}>
                <boxGeometry args={[ROAD_WIDTH + 1.2, 0.8, CHUNK_LENGTH]} />
                <meshStandardMaterial color="#060b16" metalness={0.7} roughness={0.4} />
              </mesh>
              <mesh position={[-5.2, -14, 0]}>
                <boxGeometry args={[1.4, 27, 1.8]} />
                <meshStandardMaterial color="#070d1b" roughness={0.6} />
              </mesh>
              <mesh position={[5.2, -14, 0]}>
                <boxGeometry args={[1.4, 27, 1.8]} />
                <meshStandardMaterial color="#070d1b" roughness={0.6} />
              </mesh>

              {/* Overhead Blue Highway Gantry Arch every other chunk */}
              {i % 2 === 0 && (
                <group position={[0, 0, 0]}>
                  <mesh position={[-7.8, 4.5, 0]}>
                    <boxGeometry args={[0.35, 9, 0.35]} />
                    <meshStandardMaterial color="#0f172a" />
                  </mesh>
                  <mesh position={[7.8, 4.5, 0]}>
                    <boxGeometry args={[0.35, 9, 0.35]} />
                    <meshStandardMaterial color="#0f172a" />
                  </mesh>
                  <mesh position={[0, 8.9, 0]}>
                    <boxGeometry args={[16.2, 0.45, 0.5]} />
                    <meshStandardMaterial color="#0f172a" />
                  </mesh>
                  <mesh position={[0, 8.65, 0]}>
                    <boxGeometry args={[15.2, 0.1, 0.55]} />
                    <meshBasicMaterial color={track.palette.primary} />
                  </mesh>
                </group>
              )}

              {/* Lower Megacity Rooftops Below Viaduct */}
              <mesh position={[-22, -14, -8]}>
                <boxGeometry args={[14, 22 + (i % 3) * 5, 18]} />
                <meshStandardMaterial
                  map={textures.buildingMap}
                  emissive="#38bdf8"
                  emissiveMap={textures.buildingMap}
                  emissiveIntensity={0.65}
                />
              </mesh>
              <mesh position={[22, -15, 10]}>
                <boxGeometry args={[14, 20 + ((i + 1) % 3) * 6, 18]} />
                <meshStandardMaterial
                  map={textures.buildingMap}
                  emissive="#00d4ff"
                  emissiveMap={textures.buildingMap}
                  emissiveIntensity={0.65}
                />
              </mesh>
            </group>
          )}
        </group>
      ))}
    </group>
  );
}

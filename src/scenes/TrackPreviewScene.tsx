import { useRef } from 'react';
import { TrackConfig } from '../config/tracks';
import { PostFX } from './PostFX';
import { TrackEnvironment } from './tracks/TrackEnvironment';

interface TrackPreviewSceneProps {
  track: TrackConfig;
}

export function TrackPreviewScene({ track }: TrackPreviewSceneProps) {
  const speedRef = useRef(36);
  const pausedRef = useRef(false);

  return (
    <>
      <color attach="background" args={[track.palette.skyTop]} />
      <fog attach="fog" args={[track.palette.fog, track.fogNear * 0.6, track.fogFar * 0.85]} />
      <ambientLight intensity={0.7} color={track.palette.ambientLight} />
      <directionalLight position={[10, 20, 8]} intensity={1.1} color="#dbeafe" />
      <pointLight position={[0, 8, -12]} intensity={2.2} distance={50} color={track.palette.primary} />
      <TrackEnvironment track={track} speedRef={speedRef} pausedRef={pausedRef} />
      <PostFX boostFactor={0.15} />
    </>
  );
}

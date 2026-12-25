import { useMemo } from 'react';
import { Bloom, ChromaticAberration, EffectComposer, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { QUALITY_CONFIGS } from '../config/theme';
import { useSettingsStore } from '../store/useSettingsStore';

interface PostFXProps {
  boostFactor?: number; // 0..1
  crashFactor?: number; // 0..1
}

export function PostFX({ boostFactor = 0, crashFactor = 0 }: PostFXProps) {
  const resolvedQuality = useSettingsStore((s) => s.resolvedQuality);
  const cfg = QUALITY_CONFIGS[resolvedQuality];

  const offset = useMemo(() => {
    const mag = 0.0006 + boostFactor * 0.0022 + crashFactor * 0.0045;
    return new THREE.Vector2(mag, mag * 0.7);
  }, [boostFactor, crashFactor]);

  if (!cfg.bloomEnabled) return null;

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        intensity={cfg.bloomIntensity + boostFactor * 0.45}
        luminanceThreshold={0.72}
        luminanceSmoothing={0.35}
        mipmapBlur
      />
      <Vignette eskil={false} offset={0.22} darkness={0.55 + crashFactor * 0.25} />
      {cfg.chromaticAberration ? (
        <ChromaticAberration offset={offset} radialModulation={false} modulationOffset={0.15} />
      ) : (
        <></>
      )}
    </EffectComposer>
  );
}

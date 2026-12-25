import { QualityPreset, ResolvedQuality } from '../config/theme';

export interface WebGLCheckResult {
  supported: boolean;
  renderer?: string;
  reason?: string;
}

let cachedWebGLResult: WebGLCheckResult | null = null;

export function checkWebGLSupport(): WebGLCheckResult {
  if (cachedWebGLResult) return cachedWebGLResult;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

    if (!gl) {
      cachedWebGLResult = {
        supported: false,
        reason: 'WebGL context could not be initialized on this browser or device.',
      };
      return cachedWebGLResult;
    }

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL))
      : undefined;

    cachedWebGLResult = {
      supported: true,
      renderer,
    };
    return cachedWebGLResult;
  } catch (err) {
    cachedWebGLResult = {
      supported: false,
      reason: err instanceof Error ? err.message : 'Unknown WebGL initialization error.',
    };
    return cachedWebGLResult;
  }
}

export function isTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    window.matchMedia('(pointer: coarse)').matches
  );
}

export function detectAutoQuality(): ResolvedQuality {
  if (typeof window === 'undefined') return 'medium';
  const cores = navigator.hardwareConcurrency || 4;
  const mobile = isTouchDevice() || window.innerWidth < 768;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;

  if (mobile) {
    return cores >= 6 && memory >= 4 ? 'medium' : 'low';
  }
  if (cores <= 2 || memory <= 2) return 'low';
  if (cores <= 4) return 'medium';
  return 'high';
}

export function resolveQuality(preset: QualityPreset): ResolvedQuality {
  if (preset === 'auto') return detectAutoQuality();
  return preset;
}

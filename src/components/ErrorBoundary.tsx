import React from 'react';
import { AlertTriangle, RefreshCw, ShieldAlert } from 'lucide-react';
import { NeonButton } from './ui/NeonButton';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected rendering error.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('[NEON VELOCITY ErrorBoundary]', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-[#05050a] flex items-center justify-center p-6">
          <div className="glass-panel-pink max-w-lg w-full rounded-2xl p-8 text-center">
            <AlertTriangle className="w-12 h-12 text-[#ff2a8a] mx-auto mb-4" />
            <h1 className="font-display text-2xl font-bold tracking-wider text-white mb-2">
              RENDER PIPELINE INTERRUPTED
            </h1>
            <p className="text-slate-300 text-sm mb-4">
              {this.state.message}
            </p>
            <NeonButton onClick={() => window.location.reload()} variant="pink">
              <RefreshCw className="w-4 h-4" /> REBOOT SYSTEM
            </NeonButton>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function WebGLFallback({ reason }: { reason?: string }) {
  return (
    <div className="w-full h-full min-h-[380px] flex items-center justify-center p-6 bg-[radial-gradient(circle_at_top,_rgba(0,212,255,0.12),_#05050a_65%)]">
      <div className="glass-panel max-w-xl w-full rounded-2xl p-8 text-center border border-[#00d4ff]/30">
        <ShieldAlert className="w-12 h-12 text-[#00d4ff] mx-auto mb-4" />
        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wider text-white mb-2">
          WEBGL HARDWARE ACCELERATION REQUIRED
        </h2>
        <p className="text-slate-300 text-sm leading-relaxed mb-4">
          NEON VELOCITY requires WebGL to render the 3D cyberpunk highway, dynamic lighting, and
          procedural vehicles. Your current browser environment has WebGL disabled or unavailable.
        </p>
        {reason && (
          <div className="text-xs font-mono text-[#ff2a8a] bg-black/40 border border-[#ff2a8a]/25 rounded-lg p-3 mb-5">
            DIAGNOSTIC: {reason}
          </div>
        )}
        <div className="text-left text-xs text-slate-400 space-y-1.5 bg-black/30 rounded-xl p-4 border border-white/10">
          <p className="text-slate-200 font-semibold mb-1">To enable 3D rendering:</p>
          <p>• Enable hardware acceleration in browser settings.</p>
          <p>• Ensure WebGL is not blocked by flags or privacy extensions.</p>
          <p>• Navigation, Garage specs, Leaderboard, and Audio remain accessible above.</p>
        </div>
      </div>
    </div>
  );
}

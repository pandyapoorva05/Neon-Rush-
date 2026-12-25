interface StatBarProps {
  label: string;
  value: number; // 0-100
  color?: string;
}

export function StatBar({ label, value, color = '#00d4ff' }: StatBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs font-mono tracking-wider">
        <span className="text-slate-300 uppercase">{label}</span>
        <span className="font-bold text-white">{clamped}</span>
      </div>
      <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden border border-white/10">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${clamped}%`,
            background: `linear-gradient(90deg, ${color}, #9d00ff)`,
            boxShadow: `0 0 12px ${color}`,
          }}
        />
      </div>
    </div>
  );
}

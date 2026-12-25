interface NVMonogramProps {
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

const SIZE_MAP = {
  sm: 'w-8 h-8',
  md: 'w-11 h-11',
  lg: 'w-16 h-16',
};

export function NVMonogram({ size = 'sm', animated = false }: NVMonogramProps) {
  return (
    <div
      className={`relative ${SIZE_MAP[size]} rounded-lg bg-[#080811] border border-[#00F5FF]/55 flex items-center justify-center shadow-[0_0_18px_rgba(0,245,255,0.28)] overflow-hidden ${
        animated ? 'animate-pulse' : ''
      }`}
    >
      <svg viewBox="0 0 64 64" fill="none" className="w-[82%] h-[82%]" aria-hidden="true">
        <defs>
          <linearGradient id="nvLogoGrad" x1="6" y1="8" x2="58" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00F5FF" />
            <stop offset="55%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#A855F7" />
          </linearGradient>
        </defs>
        <path
          d="M9 46 L16 18 H23 L29 34 L33 18 H39 L32 46 H25 L19 30 L15 46 Z"
          fill="url(#nvLogoGrad)"
        />
        <path d="M36 18 H43 L44 36 L52 18 H58 L46 46 H39 Z" fill="#00F5FF" />
        <path d="M8 52 H52" stroke="#FF00A8" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
      </svg>
    </div>
  );
}

interface NVWordmarkProps {
  compact?: boolean;
}

export function NVWordmark({ compact = false }: NVWordmarkProps) {
  return (
    <span
      className={`inline-flex items-baseline gap-1.5 font-display font-black italic -skew-x-6 tracking-[0.14em] ${
        compact ? 'text-sm sm:text-base' : 'text-3xl sm:text-5xl'
      }`}
    >
      <span className="text-[#00F5FF] drop-shadow-[0_0_14px_rgba(0,245,255,0.5)]">NEON</span>
      <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3B82F6] via-[#A855F7] to-[#FF00A8]">
        VELOCITY
      </span>
    </span>
  );
}

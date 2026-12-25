import React from 'react';
import { audioManager } from '../../audio/AudioManager';

interface NeonButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'blue' | 'pink' | 'purple' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

const VARIANT_CLASSES: Record<NonNullable<NeonButtonProps['variant']>, string> = {
  blue: 'bg-gradient-to-r from-[#00d4ff]/20 to-[#0077ff]/20 border-[#00d4ff]/70 text-white hover:from-[#00d4ff]/35 hover:to-[#0077ff]/35 hover:shadow-[0_0_24px_rgba(0,212,255,0.5)]',
  pink: 'bg-gradient-to-r from-[#ff2a8a]/25 to-[#9d00ff]/25 border-[#ff2a8a]/75 text-white hover:from-[#ff2a8a]/40 hover:to-[#9d00ff]/40 hover:shadow-[0_0_24px_rgba(255,42,138,0.5)]',
  purple: 'bg-gradient-to-r from-[#9d00ff]/25 to-[#00d4ff]/20 border-[#9d00ff]/75 text-white hover:from-[#9d00ff]/40 hover:to-[#00d4ff]/35 hover:shadow-[0_0_24px_rgba(157,0,255,0.5)]',
  ghost: 'bg-white/5 border-white/15 text-slate-200 hover:bg-white/10 hover:border-[#00d4ff]/50',
};

const SIZE_CLASSES: Record<NonNullable<NeonButtonProps['size']>, string> = {
  sm: 'px-3.5 py-1.5 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3.5 text-base',
};

export function NeonButton({
  variant = 'blue',
  size = 'md',
  className = '',
  onClick,
  onMouseEnter,
  disabled,
  children,
  ...rest
}: NeonButtonProps) {
  return (
    <button
      disabled={disabled}
      onMouseEnter={(e) => {
        if (!disabled) audioManager.playUiHover();
        onMouseEnter?.(e);
      }}
      onClick={(e) => {
        if (!disabled) audioManager.playUiClick();
        onClick?.(e);
      }}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border font-display font-bold tracking-wider uppercase transition-all duration-200 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

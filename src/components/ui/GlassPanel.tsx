import React from 'react';

interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  accent?: 'blue' | 'pink';
}

export function GlassPanel({
  accent = 'blue',
  className = '',
  children,
  ...rest
}: GlassPanelProps) {
  const base = accent === 'pink' ? 'glass-panel-pink' : 'glass-panel';
  return (
    <div className={`${base} rounded-2xl ${className}`} {...rest}>
      {children}
    </div>
  );
}

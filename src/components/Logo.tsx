import React from 'react';

interface LogoProps {
  className?: string;
  showBadge?: boolean;
}

export function Logo({ className = '', showBadge = true }: LogoProps) {
  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      <div className="relative w-7 h-7 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 40 40" className="w-full h-full" fill="none" aria-hidden="true">
          <circle cx="20" cy="20" r="16" stroke="var(--theme-gold)" strokeWidth="1.2" strokeOpacity="0.85" />
          <polygon points="20,4 36,20 20,36 4,20" stroke="var(--theme-gold)" strokeWidth="1.2" />
          <polygon points="20,10 30,20 20,30 10,20" stroke="var(--theme-cyan)" strokeWidth="1" strokeOpacity="0.85" />
          <path d="M20 2V7M20 33V38M2 20H7M33 20H38" stroke="var(--theme-gold)" strokeWidth="1.2" />
          <circle cx="20" cy="20" r="2.2" fill="var(--theme-cyan)" />
        </svg>
      </div>
      <span className="font-display font-bold uppercase text-[var(--theme-text)] leading-none text-lg tracking-[0.24em]">
        ELUVIX
      </span>
      {showBadge && (
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--theme-cyan)] border border-[var(--theme-gold-border)] bg-[var(--theme-surface)] px-1.5 py-0.5 leading-none">
          BLOG
        </span>
      )}
    </div>
  );
}

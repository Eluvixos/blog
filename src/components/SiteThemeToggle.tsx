'use client';

import React, { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

type SiteThemeMode = 'dark' | 'light';
const SITE_THEME_KEY = 'eluvix_site_theme';

function applySiteTheme(mode: SiteThemeMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-site-theme', mode);
  if (mode === 'light') {
    root.classList.add('light');
    root.classList.remove('dark');
  } else {
    root.classList.add('dark');
    root.classList.remove('light');
  }
}

export function SiteThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<SiteThemeMode>('dark');

  useEffect(() => {
    let initial: SiteThemeMode = 'dark';
    try {
      initial = localStorage.getItem(SITE_THEME_KEY) === 'light' ? 'light' : 'dark';
    } catch {
      initial = 'dark';
    }
    applySiteTheme(initial);
    setMode(initial);
    setMounted(true);

    const onStorage = (e: StorageEvent) => {
      if (e.key === SITE_THEME_KEY) {
        const next: SiteThemeMode = e.newValue === 'light' ? 'light' : 'dark';
        applySiteTheme(next);
        setMode(next);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggle = () => {
    const next: SiteThemeMode = mode === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(SITE_THEME_KEY, next);
    } catch {
      // ignore storage restrictions
    }
    applySiteTheme(next);
    setMode(next);
  };

  const isLight = mounted && mode === 'light';
  const label = isLight ? 'Switch to dark theme' : 'Switch to light theme';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      aria-pressed={isLight}
      title={label}
      className="inline-flex items-center gap-1.5 border border-[var(--theme-border)] bg-[var(--theme-surface)] hover:border-[var(--theme-cyan)] text-[var(--theme-text)] hover:text-[var(--theme-cyan)] px-2.5 py-1.5 text-[11px] font-mono tracking-[0.04em] transition-colors cursor-pointer whitespace-nowrap"
    >
      {isLight ? (
        <>
          <Moon className="w-3.5 h-3.5 text-[var(--theme-cyan)]" aria-hidden="true" />
          <span className="hidden sm:inline">Dark</span>
        </>
      ) : (
        <>
          <Sun className="w-3.5 h-3.5 text-[var(--theme-gold)]" aria-hidden="true" />
          <span className="hidden sm:inline">Light</span>
        </>
      )}
    </button>
  );
}

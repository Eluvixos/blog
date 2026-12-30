import React from 'react';
import Link from 'next/link';
import { Rss } from 'lucide-react';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="border-t border-[var(--theme-gold-border)] bg-[var(--theme-bg-footer)]">
      <div className="mx-auto max-w-[1280px] px-6 md:px-10 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div className="space-y-2.5">
          <Link href="/" aria-label="Eluvix Blog home">
            <Logo />
          </Link>
          <p className="text-sm text-[var(--theme-text-muted)] max-w-md">
            Engineering dispatches from the sovereign Eluvix stack — Brain v2.0, Router, EluvixOS, and Permafrost.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--theme-text-secondary)]">
          <a href="https://eluvix.com" className="hover:text-[var(--theme-cyan)] transition-colors">eluvix.com</a>
          <a href="https://docs.eluvix.com" className="hover:text-[var(--theme-cyan)] transition-colors">Docs</a>
          <a href="https://github.com/Eluvixos" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--theme-cyan)] transition-colors">GitHub</a>
          <a href="https://nonplayer.bot/p/eluvix" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--theme-cyan)] transition-colors">@eluvix</a>
          <a href="/rss.xml" className="inline-flex items-center gap-1.5 text-[var(--theme-gold)] hover:text-[var(--theme-cyan)] transition-colors">
            <Rss className="w-3 h-3" aria-hidden="true" />
            RSS
          </a>
          <a href="/atom.xml" className="hover:text-[var(--theme-cyan)] transition-colors">Atom</a>
        </div>
      </div>
      <div className="border-t border-[var(--theme-border)] py-4 px-6 md:px-10">
        <div className="mx-auto max-w-[1280px] flex flex-col sm:flex-row items-center justify-between gap-2 font-mono text-[11px] text-[var(--theme-text-muted)]">
          <span>© 2026 Eluvix · Zero-secret public publishing</span>
          <span>blog.eluvix.com · Eluvixos/blog</span>
        </div>
      </div>
    </footer>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Menu, Rss, X } from 'lucide-react';
import { Logo } from './Logo';
import { SiteThemeToggle } from './SiteThemeToggle';

const CROSS_SITE_LINKS = [
  { label: 'eluvix.com', href: 'https://eluvix.com' },
  { label: 'Eluvix AI', href: 'https://eluvix.com/eluvix/' },
  { label: 'Router', href: 'https://eluvix.com/router/' },
  { label: 'EluvixOS', href: 'https://eluvix.com/os/' },
  { label: 'Permafrost', href: 'https://eluvix.com/permafrost/' },
  { label: 'Docs', href: 'https://eluvix.com/docs/' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setMobileOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full h-[54px] bg-[var(--theme-header-bg)] backdrop-blur-sm border-b border-[var(--theme-gold-border)]">
      <div className="mx-auto max-w-[1440px] flex h-[54px] items-center justify-between px-4 md:px-10 gap-4">
        <Link href="/" className="transition-opacity hover:opacity-90 shrink-0" aria-label="Eluvix Blog home">
          <Logo />
        </Link>

        <nav
          aria-label="Ecosystem navigation"
          className="hidden lg:flex items-center gap-6 text-[12px] tracking-[0.06em] font-mono text-[var(--theme-text-secondary)]"
        >
          {CROSS_SITE_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-[var(--theme-cyan)] transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <a
            href="/rss.xml"
            className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono tracking-[0.06em] text-[var(--theme-gold)] border border-[var(--theme-gold-border)] bg-[var(--theme-surface)] hover:border-[var(--theme-gold)] px-2.5 py-1.5 transition-colors"
            title="Subscribe via RSS 2.0"
          >
            <Rss className="w-3 h-3" aria-hidden="true" />
            RSS
          </a>
          <a
            href="https://github.com/Eluvixos"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center text-[12px] font-mono tracking-[0.04em] text-[var(--theme-text-secondary)] hover:text-[var(--theme-cyan)] transition-colors"
          >
            GitHub
          </a>
          <SiteThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="lg:hidden p-1.5 flex items-center justify-center border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-gold)] cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-x-0 top-[54px] z-50 lg:hidden bg-[var(--theme-bg)] border-b border-[var(--theme-gold-border)] px-5 py-5 font-mono">
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 text-xs uppercase border border-[var(--theme-gold-border)] bg-[var(--theme-surface)] text-[var(--theme-gold)]"
            >
              All Posts
            </Link>
            {CROSS_SITE_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="px-3 py-2.5 text-xs uppercase border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text)] hover:border-[var(--theme-cyan)] hover:text-[var(--theme-cyan)] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-[var(--theme-border)] flex flex-wrap gap-5 text-xs text-[var(--theme-text-muted)]">
            <a href="/rss.xml" className="hover:text-[var(--theme-gold)]">RSS Feed</a>
            <a href="/atom.xml" className="hover:text-[var(--theme-gold)]">Atom Feed</a>
            <a href="https://github.com/Eluvixos" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--theme-cyan)]">
              github.com/Eluvixos
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

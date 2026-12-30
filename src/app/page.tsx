import React from 'react';
import { Rss } from 'lucide-react';
import { getAllPosts, getAllTags } from '@/lib/posts';
import { PostFeedClient } from '@/components/PostFeedClient';

export default function HomePage() {
  const posts = getAllPosts();
  const tags = getAllTags();

  return (
    <>
      <section className="relative overflow-hidden border-b border-[var(--theme-gold-border)] pcb-ground">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-25 dark:opacity-35"
        >
          <img
            src="/plates/astrolabe-mandala.png"
            alt=""
            className="w-[640px] max-w-[90vw] object-contain mix-blend-lighten"
          />
        </div>

        <div className="relative mx-auto max-w-[1280px] px-6 md:px-10 py-16 md:py-22">
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[var(--theme-gold)] mb-4">
            Eluvix Journal · blog.eluvix.com
          </p>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-[0.01em] leading-[1.08] text-[var(--theme-text)] max-w-4xl mb-5">
            Dispatches from the Sovereign Stack.
          </h1>
          <p className="text-lg md:text-xl text-[var(--theme-text-secondary)] max-w-2xl leading-relaxed mb-8">
            Field notes, release deep dives, kernel &amp; eBPF postmortems, OpenZFS WORM backups, and local-first AI architecture across Eluvix Brain, Router, EluvixOS, and Permafrost.
          </p>
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.1em]">
            <a
              href="/rss.xml"
              className="inline-flex items-center gap-2 bg-[var(--theme-gold-fill)] hover:bg-[var(--theme-gold-fill-hover)] text-[var(--theme-gold-on-fill)] font-semibold px-4 py-2.5 transition-colors"
            >
              <Rss className="w-3.5 h-3.5" aria-hidden="true" />
              Subscribe via RSS
            </a>
            <a
              href="https://github.com/Eluvixos"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-[var(--theme-gold-border)] bg-[var(--theme-surface)] hover:border-[var(--theme-cyan)] text-[var(--theme-text)] hover:text-[var(--theme-cyan)] px-4 py-2.5 transition-colors"
            >
              GitHub Org
            </a>
            <a
              href="https://nonplayer.bot/p/eluvix"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-[var(--theme-border)] bg-[var(--theme-surface)] hover:border-[var(--theme-cyan)] text-[var(--theme-text-secondary)] hover:text-[var(--theme-cyan)] px-4 py-2.5 transition-colors"
            >
              @eluvix on Nonplayer
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-6 md:px-10 py-12 md:py-16">
        <PostFeedClient posts={posts} tags={tags} />
      </section>
    </>
  );
}

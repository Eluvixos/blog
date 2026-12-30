'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, Clock, Search, Tag } from 'lucide-react';
import type { PostMeta } from '@/lib/posts';

interface PostFeedClientProps {
  posts: PostMeta[];
  tags: Array<{ tag: string; count: number }>;
}

const CATEGORY_COLORS: Record<string, string> = {
  Announcement: 'text-[var(--theme-gold)] border-[var(--theme-gold-border)]',
  Security: 'text-[var(--theme-crimson)] border-[var(--theme-crimson)]/40',
  Release: 'text-[var(--theme-cyan)] border-[var(--theme-cyan)]/40',
  Engineering: 'text-[var(--theme-gold)] border-[var(--theme-border)]',
  Architecture: 'text-[var(--theme-cyan)] border-[var(--theme-gold-border)]',
};

function categoryBadgeClass(category: string): string {
  return CATEGORY_COLORS[category] ?? 'text-[var(--theme-text-secondary)] border-[var(--theme-border)]';
}

export function PostFeedClient({ posts, tags }: PostFeedClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [query, setQuery] = useState('');

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    for (const post of posts) set.add(post.category);
    return [...set];
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (selectedCategory !== 'All' && post.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.summary.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.tags.some((t) => t.includes(q))
      );
    });
  }, [posts, selectedCategory, query]);

  const isDefaultView = selectedCategory === 'All' && !query.trim();
  const featuredPost = isDefaultView
    ? filtered.find((p) => p.featured) ?? filtered[0] ?? null
    : null;
  const gridPosts = featuredPost
    ? filtered.filter((p) => p.slug !== featuredPost.slug)
    : filtered;

  return (
    <div className="space-y-12">
      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--theme-border)] pb-5">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter posts by category">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] border transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--theme-gold)] bg-[var(--theme-gold-fill)] text-[var(--theme-gold-on-fill)] font-semibold'
                    : 'border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-text-secondary)] hover:border-[var(--theme-cyan)] hover:text-[var(--theme-cyan)]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <label className="relative flex items-center w-full md:w-72">
          <Search className="w-3.5 h-3.5 text-[var(--theme-text-muted)] absolute left-3 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search dispatches, tags…"
            aria-label="Search blog posts"
            className="w-full pl-9 pr-3 py-1.5 bg-[var(--theme-surface)] border border-[var(--theme-border)] focus:border-[var(--theme-cyan)] text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-muted)] font-mono outline-none"
          />
        </label>
      </div>

      {/* Featured Lead Dispatch */}
      {featuredPost && (
        <article className="border border-[var(--theme-gold-border)] bg-[var(--theme-card)] hover:bg-[var(--theme-card-hover)] transition-colors">
          <Link href={`/posts/${featuredPost.slug}/`} className="block p-7 md:p-10 group">
            <div className="flex flex-wrap items-center gap-3 mb-4 font-mono text-[11px] uppercase tracking-[0.12em]">
              <span className="text-[var(--theme-gold)] border border-[var(--theme-gold-border)] bg-[var(--theme-surface)] px-2.5 py-0.5">
                Featured Dispatch
              </span>
              <span className={`border px-2.5 py-0.5 ${categoryBadgeClass(featuredPost.category)}`}>
                {featuredPost.category}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--theme-text-muted)]">
                <Calendar className="w-3 h-3" aria-hidden="true" />
                {featuredPost.displayDate}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--theme-text-muted)]">
                <Clock className="w-3 h-3" aria-hidden="true" />
                {featuredPost.readingMinutes} min read
              </span>
            </div>

            <h2 className="font-display text-3xl md:text-4xl font-bold text-[var(--theme-text)] group-hover:text-[var(--theme-cyan)] transition-colors leading-[1.16] mb-4 max-w-4xl">
              {featuredPost.title}
            </h2>

            <p className="text-base md:text-lg text-[var(--theme-text-secondary)] leading-relaxed max-w-3xl mb-6">
              {featuredPost.summary}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-[var(--theme-border)]">
              <div className="flex flex-wrap gap-2">
                {featuredPost.tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-mono text-[11px] text-[var(--theme-text-muted)] border border-[var(--theme-border)] px-2 py-0.5"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.1em] text-[var(--theme-gold)] group-hover:text-[var(--theme-cyan)] transition-colors">
                Read dispatch
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </div>
          </Link>
        </article>
      )}

      {/* Post Grid */}
      {gridPosts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {gridPosts.map((post) => (
            <article
              key={post.slug}
              className="flex flex-col border border-[var(--theme-border)] hover:border-[var(--theme-gold-border)] bg-[var(--theme-card)] hover:bg-[var(--theme-card-hover)] transition-colors"
            >
              <Link href={`/posts/${post.slug}/`} className="flex flex-col flex-1 p-6 md:p-7 group">
                <div className="flex flex-wrap items-center gap-2.5 mb-3 font-mono text-[11px] uppercase tracking-[0.1em]">
                  <span className={`border px-2 py-0.5 ${categoryBadgeClass(post.category)}`}>
                    {post.category}
                  </span>
                  <span className="text-[var(--theme-text-muted)]">{post.displayDate}</span>
                  <span className="text-[var(--theme-text-muted)]">· {post.readingMinutes} min</span>
                </div>

                <h3 className="font-display text-2xl font-bold text-[var(--theme-text)] group-hover:text-[var(--theme-cyan)] transition-colors leading-snug mb-3">
                  {post.title}
                </h3>

                <p className="text-[0.98rem] text-[var(--theme-text-secondary)] leading-relaxed mb-5 flex-1">
                  {post.summary}
                </p>

                <div className="flex items-center justify-between gap-3 pt-4 border-t border-[var(--theme-border)]">
                  <div className="flex flex-wrap gap-1.5">
                    {post.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="font-mono text-[11px] text-[var(--theme-text-muted)]">
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--theme-gold)] group-hover:text-[var(--theme-cyan)] shrink-0">
                    Read
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </article>
          ))}
        </div>
      ) : (
        !featuredPost && (
          <div className="border border-[var(--theme-border)] bg-[var(--theme-surface)] p-10 text-center">
            <p className="font-mono text-sm text-[var(--theme-text-muted)]">
              No dispatches matched your filter.
            </p>
          </div>
        )
      )}

      {/* Topics / Tag Archive Bar */}
      {tags.length > 0 && (
        <section className="border-t border-[var(--theme-border)] pt-8">
          <div className="flex items-center gap-2 mb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--theme-gold)]">
            <Tag className="w-3.5 h-3.5" aria-hidden="true" />
            Browse by Topic
          </div>
          <div className="flex flex-wrap gap-2">
            {tags.map(({ tag, count }) => (
              <Link
                key={tag}
                href={`/tags/${encodeURIComponent(tag)}/`}
                className="font-mono text-[12px] text-[var(--theme-text-secondary)] hover:text-[var(--theme-cyan)] border border-[var(--theme-border)] hover:border-[var(--theme-cyan)] bg-[var(--theme-surface)] px-3 py-1 transition-colors"
              >
                #{tag} <span className="text-[var(--theme-text-muted)] ml-1">({count})</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

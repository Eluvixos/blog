import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Tag } from 'lucide-react';
import { getAllPosts, getAllTags } from '@/lib/posts';

export function generateStaticParams() {
  return getAllTags().map(({ tag }) => ({ tag }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag } = await params;
  const decoded = decodeURIComponent(tag);
  return {
    title: `#${decoded}`,
    description: `All Eluvix Journal dispatches tagged #${decoded}.`,
  };
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = await params;
  const decoded = decodeURIComponent(tag).toLowerCase();
  const posts = getAllPosts().filter((p) => p.tags.includes(decoded));

  return (
    <div className="mx-auto max-w-[1280px] px-6 md:px-10 py-12 md:py-16">
      <div className="mb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.1em] text-[var(--theme-gold)] hover:text-[var(--theme-cyan)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          All Dispatches
        </Link>
      </div>

      <header className="border-b border-[var(--theme-gold-border)] pb-6 mb-10">
        <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--theme-cyan)] mb-2">
          <Tag className="w-3.5 h-3.5" aria-hidden="true" />
          Topic Archive
        </div>
        <h1 className="font-display text-4xl font-bold text-[var(--theme-text)]">
          #{decoded}
        </h1>
        <p className="font-mono text-xs text-[var(--theme-text-muted)] mt-2">
          {posts.length} {posts.length === 1 ? 'dispatch' : 'dispatches'}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {posts.map((post) => (
          <article
            key={post.slug}
            className="border border-[var(--theme-border)] hover:border-[var(--theme-gold-border)] bg-[var(--theme-card)] hover:bg-[var(--theme-card-hover)] transition-colors"
          >
            <Link href={`/posts/${post.slug}/`} className="block p-6 md:p-7 group">
              <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--theme-text-muted)] mb-3">
                <span className="text-[var(--theme-gold)]">{post.category}</span>
                <span>· {post.displayDate}</span>
                <span>· {post.readingMinutes} min</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[var(--theme-text)] group-hover:text-[var(--theme-cyan)] transition-colors mb-3">
                {post.title}
              </h2>
              <p className="text-[var(--theme-text-secondary)] leading-relaxed mb-4">
                {post.summary}
              </p>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--theme-gold)] group-hover:text-[var(--theme-cyan)]">
                Read dispatch
                <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </span>
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}

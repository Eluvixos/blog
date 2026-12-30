import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Calendar, Clock, User } from 'lucide-react';
import { getAdjacentPosts, getAllPosts, getPostBySlug } from '@/lib/posts';

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.summary,
    openGraph: {
      title: post.title,
      description: post.summary,
      type: 'article',
      url: `https://blog.eluvix.com/posts/${post.slug}/`,
      publishedTime: `${post.date}T00:00:00Z`,
      authors: [post.author],
      tags: post.tags,
      images: [{ url: '/og-image.png?v=1', width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.summary,
      images: [{ url: '/og-image.png?v=1', width: 1200, height: 630, alt: post.title }],
    },
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const { prev, next } = getAdjacentPosts(post.slug);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.summary,
    datePublished: `${post.date}T00:00:00Z`,
    author: { '@type': 'Organization', name: post.author },
    publisher: { '@type': 'Organization', name: 'Eluvix', url: 'https://eluvix.com' },
    mainEntityOfPage: `https://blog.eluvix.com/posts/${post.slug}/`,
    keywords: post.tags.join(', '),
  };

  return (
    <article className="mx-auto max-w-[1280px] px-6 md:px-10 py-10 md:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.1em] text-[var(--theme-gold)] hover:text-[var(--theme-cyan)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          All Dispatches
        </Link>
      </div>

      <header className="border-b border-[var(--theme-gold-border)] pb-8 mb-10 max-w-4xl">
        <div className="flex flex-wrap items-center gap-3 mb-4 font-mono text-[11px] uppercase tracking-[0.12em]">
          <span className="border border-[var(--theme-gold-border)] bg-[var(--theme-surface)] text-[var(--theme-gold)] px-2.5 py-0.5">
            {post.category}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[var(--theme-text-muted)]">
            <Calendar className="w-3 h-3" aria-hidden="true" />
            <time dateTime={post.date}>{post.displayDate}</time>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[var(--theme-text-muted)]">
            <Clock className="w-3 h-3" aria-hidden="true" />
            {post.readingMinutes} min read
          </span>
          <span className="inline-flex items-center gap-1.5 text-[var(--theme-text-muted)]">
            <User className="w-3 h-3" aria-hidden="true" />
            {post.author}
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold leading-[1.12] text-[var(--theme-text)] mb-5">
          {post.title}
        </h1>

        <p className="text-lg md:text-xl text-[var(--theme-text-secondary)] leading-relaxed">
          {post.summary}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_240px] gap-12 items-start">
        <div>
          <div
            className="prose-eluvix max-w-[72ch]"
            dangerouslySetInnerHTML={{ __html: post.html }}
          />

          {post.tags.length > 0 && (
            <div className="mt-12 pt-6 border-t border-[var(--theme-border)] flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--theme-text-muted)] mr-2">
                Topics:
              </span>
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/tags/${encodeURIComponent(tag)}/`}
                  className="font-mono text-[12px] border border-[var(--theme-border)] hover:border-[var(--theme-cyan)] bg-[var(--theme-surface)] text-[var(--theme-text-secondary)] hover:text-[var(--theme-cyan)] px-2.5 py-0.5 transition-colors"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          {(prev || next) && (
            <nav
              aria-label="Adjacent posts"
              className="mt-10 pt-8 border-t border-[var(--theme-gold-border)] grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {prev ? (
                <Link
                  href={`/posts/${prev.slug}/`}
                  className="border border-[var(--theme-border)] hover:border-[var(--theme-cyan)] bg-[var(--theme-card)] p-5 transition-colors group"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--theme-text-muted)] mb-2">
                    <ArrowLeft className="w-3 h-3" aria-hidden="true" />
                    Previous
                  </span>
                  <div className="font-display text-lg font-semibold text-[var(--theme-text)] group-hover:text-[var(--theme-cyan)] transition-colors">
                    {prev.title}
                  </div>
                </Link>
              ) : (
                <div />
              )}
              {next ? (
                <Link
                  href={`/posts/${next.slug}/`}
                  className="border border-[var(--theme-border)] hover:border-[var(--theme-cyan)] bg-[var(--theme-card)] p-5 transition-colors group text-left sm:text-right"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--theme-text-muted)] mb-2">
                    Next
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </span>
                  <div className="font-display text-lg font-semibold text-[var(--theme-text)] group-hover:text-[var(--theme-cyan)] transition-colors">
                    {next.title}
                  </div>
                </Link>
              ) : (
                <div />
              )}
            </nav>
          )}
        </div>

        {post.toc.length > 0 && (
          <aside className="hidden lg:block sticky top-[82px] border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--theme-gold)] mb-3">
              On This Page
            </div>
            <ul className="space-y-2 text-[13px] leading-snug">
              {post.toc.map((item) => (
                <li key={item.id} className={item.level === 3 ? 'pl-3' : ''}>
                  <a
                    href={`#${item.id}`}
                    className="text-[var(--theme-text-secondary)] hover:text-[var(--theme-cyan)] transition-colors"
                  >
                    {item.text}
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </article>
  );
}

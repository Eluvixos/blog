import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { Marked } from 'marked';

export interface PostTocItem {
  id: string;
  text: string;
  level: number;
}

export interface PostMeta {
  slug: string;
  title: string;
  date: string;
  displayDate: string;
  summary: string;
  author: string;
  category: string;
  tags: string[];
  featured: boolean;
  draft: boolean;
  readingMinutes: number;
}

export interface PostDetail extends PostMeta {
  html: string;
  toc: PostTocItem[];
}

const POSTS_DIR = path.join(process.cwd(), 'content', 'posts');

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

function formatDisplayDate(raw: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
  if (!match) return raw;
  const dt = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return Number.isNaN(dt.getTime()) ? raw : DATE_FORMATTER.format(dt);
}

function slugFromFilename(filename: string): string {
  return filename
    .replace(/\.mdx?$/i, '')
    .replace(/^\d{4}-\d{2}-\d{2}-/, '');
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function computeReadingMinutes(markdown: string): number {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[`*_#[\]()>|-]/g, ' ')
    .trim();
  const words = plain ? plain.split(/\s+/).length : 0;
  return Math.max(1, Math.ceil(words / 220));
}

function normalizePostMeta(filename: string, data: Record<string, unknown>, content: string): PostMeta {
  const dateRaw = data.date instanceof Date
    ? data.date.toISOString().slice(0, 10)
    : String(data.date ?? '1970-01-01').slice(0, 10);
  const tags = Array.isArray(data.tags)
    ? data.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
    : [];

  return {
    slug: typeof data.slug === 'string' && data.slug.trim() ? data.slug.trim() : slugFromFilename(filename),
    title: String(data.title ?? filename),
    date: dateRaw,
    displayDate: formatDisplayDate(dateRaw),
    summary: String(data.summary ?? '').trim(),
    author: String(data.author ?? 'Eluvix Engineering').trim(),
    category: String(data.category ?? 'Engineering').trim(),
    tags,
    featured: Boolean(data.featured),
    draft: Boolean(data.draft),
    readingMinutes: computeReadingMinutes(content),
  };
}

function renderMarkdown(markdown: string): { html: string; toc: PostTocItem[] } {
  const toc: PostTocItem[] = [];
  const usedIds = new Map<string, number>();

  const instance = new Marked({
    gfm: true,
    breaks: false,
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        const plain = text.replace(/<[^>]+>/g, '').trim();
        let id = slugifyHeading(plain) || 'section';
        const seen = usedIds.get(id) ?? 0;
        usedIds.set(id, seen + 1);
        if (seen > 0) id = `${id}-${seen + 1}`;
        if (depth === 2 || depth === 3) {
          toc.push({ id, text: plain, level: depth });
        }
        return `<h${depth} id="${id}"><a href="#${id}" class="no-underline hover:underline" style="color:inherit;text-decoration-color:var(--theme-gold-border)">${text}</a></h${depth}>\n`;
      },
    },
  });

  const html = instance.parse(markdown) as string;
  return { html, toc };
}

function listPostFiles(): string[] {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs
    .readdirSync(POSTS_DIR)
    .filter((f) => /\.mdx?$/i.test(f))
    .sort();
}

export function getAllPosts(): PostMeta[] {
  const includeDrafts = process.env.NODE_ENV !== 'production';
  const posts = listPostFiles()
    .map((filename) => {
      const fullPath = path.join(POSTS_DIR, filename);
      const raw = fs.readFileSync(fullPath, 'utf8');
      const { data, content } = matter(raw);
      return normalizePostMeta(filename, data as Record<string, unknown>, content);
    })
    .filter((post) => includeDrafts || !post.draft)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.title.localeCompare(b.title)));
  return posts;
}

export function getPostBySlug(slug: string): PostDetail | null {
  const files = listPostFiles();
  for (const filename of files) {
    const fullPath = path.join(POSTS_DIR, filename);
    const raw = fs.readFileSync(fullPath, 'utf8');
    const { data, content } = matter(raw);
    const meta = normalizePostMeta(filename, data as Record<string, unknown>, content);
    if (meta.slug === slug) {
      if (process.env.NODE_ENV === 'production' && meta.draft) return null;
      const { html, toc } = renderMarkdown(content);
      return { ...meta, html, toc };
    }
  }
  return null;
}

export function getAllTags(): Array<{ tag: string; count: number }> {
  const counts = new Map<string, number>();
  for (const post of getAllPosts()) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function getAdjacentPosts(slug: string): { prev: PostMeta | null; next: PostMeta | null } {
  const posts = getAllPosts();
  const idx = posts.findIndex((p) => p.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    next: idx > 0 ? posts[idx - 1] : null,
    prev: idx < posts.length - 1 ? posts[idx + 1] : null,
  };
}

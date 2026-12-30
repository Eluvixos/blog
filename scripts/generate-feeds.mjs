import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const SITE_URL = 'https://blog.eluvix.com';
const SITE_TITLE = 'Eluvix Journal';
const SITE_DESCRIPTION =
  'Engineering dispatches from the sovereign Eluvix stack — Brain v2.0, Router, EluvixOS, and Permafrost.';

const ROOT = process.cwd();
const POSTS_DIR = path.join(ROOT, 'content', 'posts');
const PUBLIC_DIR = path.join(ROOT, 'public');

function escapeXml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function slugFromFilename(filename) {
  return filename
    .replace(/\.mdx?$/i, '')
    .replace(/^\d{4}-\d{2}-\d{2}-/, '');
}

function loadPosts() {
  if (!fs.existsSync(POSTS_DIR)) return [];
  const files = fs.readdirSync(POSTS_DIR).filter((f) => /\.mdx?$/i.test(f)).sort();
  return files
    .map((filename) => {
      const raw = fs.readFileSync(path.join(POSTS_DIR, filename), 'utf8');
      const { data } = matter(raw);
      const date = data.date instanceof Date
        ? data.date.toISOString().slice(0, 10)
        : String(data.date ?? '1970-01-01').slice(0, 10);
      const tags = Array.isArray(data.tags)
        ? data.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
        : [];
      return {
        slug: typeof data.slug === 'string' && data.slug.trim() ? data.slug.trim() : slugFromFilename(filename),
        title: String(data.title ?? filename),
        date,
        summary: String(data.summary ?? '').trim(),
        author: String(data.author ?? 'Eluvix Engineering').trim(),
        category: String(data.category ?? 'Engineering').trim(),
        tags,
        draft: Boolean(data.draft),
      };
    })
    .filter((p) => !p.draft)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.title.localeCompare(b.title)));
}

const posts = loadPosts();
const nowIso = new Date().toISOString();
const latestIso = posts[0] ? `${posts[0].date}T00:00:00Z` : nowIso;

// RSS 2.0
const rssItems = posts
  .map((p) => {
    const url = `${SITE_URL}/posts/${p.slug}/`;
    const pubDate = new Date(`${p.date}T00:00:00Z`).toUTCString();
    const cats = [p.category, ...p.tags].map((c) => `      <category>${escapeXml(c)}</category>`).join('\n');
    return `    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${escapeXml(pubDate)}</pubDate>
      <description>${escapeXml(p.summary)}</description>
${cats}
    </item>`;
  })
  .join('\n');

const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_TITLE)}</title>
    <link>${SITE_URL}/</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>en-us</language>
    <lastBuildDate>${escapeXml(new Date(latestIso).toUTCString())}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/>
${rssItems}
  </channel>
</rss>
`;

// Atom 1.0
const atomEntries = posts
  .map((p) => {
    const url = `${SITE_URL}/posts/${p.slug}/`;
    const updated = `${p.date}T00:00:00Z`;
    return `  <entry>
    <title>${escapeXml(p.title)}</title>
    <link href="${escapeXml(url)}"/>
    <id>${escapeXml(url)}</id>
    <updated>${escapeXml(updated)}</updated>
    <summary>${escapeXml(p.summary)}</summary>
    <author><name>${escapeXml(p.author)}</name></author>
  </entry>`;
  })
  .join('\n');

const atomXml = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(SITE_TITLE)}</title>
  <subtitle>${escapeXml(SITE_DESCRIPTION)}</subtitle>
  <link href="${SITE_URL}/"/>
  <link href="${SITE_URL}/atom.xml" rel="self" type="application/atom+xml"/>
  <id>${SITE_URL}/</id>
  <updated>${escapeXml(latestIso)}</updated>
${atomEntries}
</feed>
`;

// Sitemap
const tagSet = new Set();
for (const p of posts) for (const t of p.tags) tagSet.add(t);
const sitemapUrls = [
  { loc: `${SITE_URL}/`, lastmod: latestIso.slice(0, 10) },
  ...posts.map((p) => ({ loc: `${SITE_URL}/posts/${p.slug}/`, lastmod: p.date })),
  ...[...tagSet].sort().map((t) => ({ loc: `${SITE_URL}/tags/${encodeURIComponent(t)}/`, lastmod: latestIso.slice(0, 10) })),
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>
`;

fs.mkdirSync(PUBLIC_DIR, { recursive: true });
fs.writeFileSync(path.join(PUBLIC_DIR, 'rss.xml'), rssXml, 'utf8');
fs.writeFileSync(path.join(PUBLIC_DIR, 'atom.xml'), atomXml, 'utf8');
fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
console.log(`Generated rss.xml, atom.xml, and sitemap.xml for ${posts.length} post(s) and ${tagSet.size} tag(s).`);

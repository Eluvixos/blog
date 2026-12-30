import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const title = args.find((a) => !a.startsWith('--'));
if (!title) {
  console.error('Usage: pnpm new-post "Post Title" [--category Engineering] [--tags eluvix,ebpf]');
  process.exit(1);
}

function readFlag(name, fallback) {
  const idx = args.indexOf(name);
  if (idx === -1 || idx + 1 >= args.length) return fallback;
  return args[idx + 1];
}

const category = readFlag('--category', 'Engineering');
const tagsRaw = readFlag('--tags', 'eluvix');
const tags = tagsRaw
  .split(',')
  .map((t) => t.trim().toLowerCase())
  .filter(Boolean);

const today = new Date().toISOString().slice(0, 10);
const slug = title
  .toLowerCase()
  .replace(/[^a-z0-9\s-]/g, '')
  .trim()
  .replace(/\s+/g, '-')
  .replace(/-+/g, '-');

const filename = `${today}-${slug}.md`;
const outPath = path.join(process.cwd(), 'content', 'posts', filename);

if (fs.existsSync(outPath)) {
  console.error(`Post already exists: ${outPath}`);
  process.exit(1);
}

const frontmatter = `---
title: "${title.replaceAll('"', '\\"')}"
date: "${today}"
summary: "One-sentence summary of what changed and why operators should care."
author: "Eluvix Engineering"
category: "${category}"
tags: [${tags.map((t) => `"${t}"`).join(', ')}]
featured: false
draft: true
---

Write your dispatch here. Remove \`draft: true\` when ready to publish.
`;

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, frontmatter, 'utf8');
console.log(`Created ${outPath}`);

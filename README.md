# Eluvix Journal (`blog.eluvix.com`)

Official engineering blog for **Eluvix Brain v2.0**, **Eluvix Router**, **EluvixOS**, and **Eluvix Permafrost**.

Built as a static Next.js 16 + Tailwind CSS v4 site deployed to GitHub Pages on every push to `main`.

## Local Development

```bash
pnpm install
pnpm dev          # http://localhost:3002
```

## Writing a New Post

Scaffold a new Markdown post in `content/posts/`:

```bash
pnpm new-post "My Dispatch Title" --category Engineering --tags eluvixos,ebpf
```

Edit the generated `content/posts/YYYY-MM-DD-my-dispatch-title.md` file:
- Posts with `draft: true` appear in `pnpm dev` and are excluded from production builds and RSS/Atom/sitemap feeds.
- Remove `draft: true` when ready to publish.

## Build & Verification

```bash
pnpm typecheck
pnpm build        # Runs prebuild feed generation (rss.xml, atom.xml, sitemap.xml) + next build -> ./out
```

## Publishing

Commit and push to `main`. GitHub Actions (`.github/workflows/deploy.yml`) builds `./out` and deploys directly to `https://blog.eluvix.com`.

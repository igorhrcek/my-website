# Igor's deck

Personal site, styled as a read-only netrunner terminal. Astro, fully static, served by Cloudflare Workers.

## Develop

```sh
direnv allow          # once: loads the Nix dev shell (bun, node, wrangler)
bun install
bun run dev           # http://localhost:4321, as it will go live
bun run dev:preview   # the same, with the hidden Blog and Projects sections and draft posts shown
bun test              # shell command tests
bun run check         # type check
```

## Where things live

| What | Where |
| --- | --- |
| ID card, links, `fetch` card | `src/data/profile.yaml` |
| `career.txt` | `src/data/career.yaml` |
| `about.txt`, `status.txt`, `stack.txt`, `secret.txt` | `src/data/files.yaml` |
| Blog posts | `src/content/blog/<slug>.md` (URL: `/blog/<slug>/`) |
| Projects | `src/content/projects/<name>.md` |
| Section switches, accent colour, scanlines, glitch, boot animation, site URL | `src/site.config.ts` |
| Shell commands | `src/lib/shell.ts` (tests in `tests/shell.test.ts`) |
| Styles | `src/styles/deck.css` |
| Social card | `scripts/og.html` → `public/og.png` (`bun run og`) |

The YAML files are checked against schemas in `src/content.config.ts`, so a typo fails the build instead of shipping a hole.

## Turning on the blog or projects

Set `features.blog` or `features.projects` to `true` in `src/site.config.ts`. While a section is off, nothing about it is built: no pages, no button, no shell command, no banner rows, no URL.

## SEO

Every page gets a title, description, Open Graph and Twitter cards. The home page carries `Person` structured data and posts carry `BlogPosting`. Also built: `robots.txt`, `llms.txt` (generated from the data files) and favicons. Canonical URLs, absolute social-image URLs and `sitemap-index.xml` appear once `url` is set in `src/site.config.ts`.

## Deploy (Cloudflare Workers, static assets)

`wrangler.jsonc` serves `dist/` with the deck's own 404 page; there is no server code.

- **From your machine:** `bunx wrangler login` once, then `bun run deploy`.
- **On every push (recommended):** Cloudflare dashboard → Workers & Pages → Create → Import a repository → this repo.
  Build command `bun run build`, deploy command `bunx wrangler deploy`. Then add your domain under the Worker's *Domains & Routes*.

`bun run preview` builds and serves the production site locally through wrangler.

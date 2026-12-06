// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import rehypeCodeblocks from './src/lib/rehype-codeblocks.mjs';
import { site } from './src/site.config.ts';

/** Blog and project pages are only routed when their switch in site.config.ts is on. */
function deckSections() {
  return {
    name: 'deck-sections',
    hooks: {
      /** @param {{ injectRoute: (r: { pattern: string, entrypoint: string }) => void }} opts */
      'astro:config:setup': ({ injectRoute }) => {
        if (site.features.blog) {
          injectRoute({ pattern: '/blog', entrypoint: './src/routes/blog/index.astro' });
          injectRoute({ pattern: '/blog/[slug]', entrypoint: './src/routes/blog/[slug].astro' });
        }
        if (site.features.projects) {
          injectRoute({ pattern: '/projects', entrypoint: './src/routes/projects/index.astro' });
        }
      },
    },
  };
}

export default defineConfig({
  site: site.url || undefined,
  output: 'static',
  markdown: {
    // Plain code in the deck's colours, like the design: no syntax theme.
    syntaxHighlight: false,
    // The remark/rehype pipeline, for the small code-block plugin.
    processor: unified({ rehypePlugins: [rehypeCodeblocks] }),
  },
  // The sitemap needs absolute URLs, so it is only built once site.url is set.
  integrations: [deckSections(), ...(site.url ? [sitemap({ filter: (page) => !page.includes('/404') })] : [])],
});

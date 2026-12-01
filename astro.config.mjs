// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { articleLastmod } from './scripts/sitemap-lastmod.mjs';

const lastmodBySlug = articleLastmod();

export default defineConfig({
  site: 'https://shimenawa.com',
  trailingSlash: 'never',
  compressHTML: true,
  build: {
    format: 'file',
    inlineStylesheets: 'always',
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.includes('/busca'),
      serialize(item) {
        const url = new URL(item.url);
        url.pathname = url.pathname.replace(/\/index\.html$/i, '/').replace(/\.html$/i, '');
        if (url.pathname.length > 1 && url.pathname.endsWith('/')) {
          url.pathname = url.pathname.slice(0, -1);
        }
        const match = url.pathname.match(/^\/artigos\/([^/]+)$/);
        if (match) {
          const lastmod = lastmodBySlug.get(match[1]);
          if (lastmod) item.lastmod = lastmod;
        }
        item.url = url.href;
        return item;
      },
    }),
  ],
});

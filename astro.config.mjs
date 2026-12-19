import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import tailwindcss from '@tailwindcss/vite';
import { rehypeWork } from './src/lib/rehype-work.ts';

export default defineConfig({
  site: (process.env.SITE_URL ?? 'https://skuzmin.dev').replace(/\/$/, ''),
  // The /work list folded into the home page's Work section; /work was in the
  // sitemap, so it redirects rather than 404s. Detail pages live at /work/:slug.
  redirects: { '/work': '/#work' },
  markdown: { processor: unified({ rehypePlugins: [rehypeWork] }) },
  vite: { plugins: [tailwindcss()] },
});

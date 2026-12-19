import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import tailwindcss from '@tailwindcss/vite';
import { rehypeWork } from './src/lib/rehype-work.ts';

export default defineConfig({
  site: (process.env.SITE_URL ?? 'https://skuzmin.dev').replace(/\/$/, ''),
  // work/arcops.html rather than work/arcops/index.html, so Cloudflare serves
  // /work/arcops as is instead of redirecting it to /work/arcops/.
  build: { format: 'file' },
  trailingSlash: 'never',
  // The /work redirect lives in public/_redirects (a real 308 on Cloudflare).
  markdown: {
    processor: unified({ rehypePlugins: [rehypeWork] }),
    // Shiki's inline github-dark background would override `.prose pre`.
    syntaxHighlight: false,
  },
  vite: { plugins: [tailwindcss()] },
});

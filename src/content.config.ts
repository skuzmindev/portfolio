import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';

// No zod schema on purpose: `toSummary()` in lib/work-content.ts already
// validates and falls back per field, and throws naming the file.
const work = defineCollection({
  loader: glob({ base: './content/work', pattern: '*.md' }),
});

export const collections = { work };

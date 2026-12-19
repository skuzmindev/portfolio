/**
 * Canonical origin. Used by `astro.config.mjs` (`site`), canonicals, the
 * sitemap and robots.txt, so they can't drift apart. Override with SITE_URL for
 * a preview deployment that should advertise its own URL.
 */
export const SITE_URL = (process.env.SITE_URL ?? 'https://skuzmin.dev').replace(
  /\/$/,
  ''
);

/** Bare host, for display. Derived so it can't drift from `SITE_URL`. */
export const SITE_DOMAIN = SITE_URL.replace(/^https?:\/\//, '');

export const SITE_NAME = 'Serhii Kuzmin';

export const OG_IMAGE_ALT = 'Serhii Kuzmin — backend and systems engineer';

// shortcut: the share card is a PNG captured from the Next build's generated
// card; regenerate it (e.g. satori) if TAGLINE or the domain changes.
export const OG_IMAGE = '/opengraph-image.png';

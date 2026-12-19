import { readFile } from 'node:fs/promises';
import path from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { SITE_DOMAIN } from '@/lib/site';
import { TAGLINE } from '@/lib/profile';

/*
 * One 1200×630 card for the whole site, rendered at build time: satori lays it
 * out to SVG, sharp rasterises it. The font is read from node_modules, not
 * fetched, because the build must not need the network. Satori reads WOFF but
 * not WOFF2, hence the .woff files.
 */
const INK = '#f8f8f2';
const PAPER = '#191e24';
const WIDTH = 1200;
const HEIGHT = 630;

// Geist at one weight, as next/og's ImageResponse drew the card before.
const font = () =>
  readFile(
    path.join(
      process.cwd(),
      'node_modules/@fontsource/geist-sans/files/geist-sans-latin-400-normal.woff'
    )
  );

/** satori takes React-shaped elements; plain objects avoid needing React. */
const el = (style: Record<string, unknown>, children: unknown) => ({
  type: 'div',
  props: { style: { display: 'flex', ...style }, children },
});

export async function GET() {
  const card = el(
    {
      width: '100%',
      height: '100%',
      // satori adds padding outside a 100% box; next/og did not.
      boxSizing: 'border-box',
      flexDirection: 'column',
      justifyContent: 'space-between',
      background: PAPER,
      color: INK,
      padding: 72,
    },
    [
      el(
        {
          fontSize: 22,
          letterSpacing: 4,
          textTransform: 'uppercase',
          color: 'rgba(248, 248, 242, 0.6)',
        },
        SITE_DOMAIN
      ),
      el({ flexDirection: 'column' }, [
        el({ fontSize: 92 }, 'Serhii Kuzmin'),
        el(
          { marginTop: 16, fontSize: 38, color: 'rgba(248, 248, 242, 0.72)' },
          TAGLINE
        ),
      ]),
    ]
  );

  const svg = await satori(card as Parameters<typeof satori>[0], {
    width: WIDTH,
    height: HEIGHT,
    fonts: [
      { name: 'Geist', data: await font(), weight: 400, style: 'normal' },
    ],
  });
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Response(new Uint8Array(png), {
    headers: { 'Content-Type': 'image/png' },
  });
}

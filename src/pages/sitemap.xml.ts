import { getAllWork } from '@/lib/work-content';
import { SITE_URL } from '@/lib/site';

export async function GET() {
  const items = await getAllWork();
  const urls = [
    `<url><loc>${SITE_URL}</loc><lastmod>${new Date().toISOString()}</lastmod><changefreq>monthly</changefreq></url>`,
    ...items.map(
      item =>
        `<url><loc>${SITE_URL}${item.url}</loc><lastmod>${new Date(item.date).toISOString()}</lastmod><changefreq>yearly</changefreq></url>`
    ),
  ];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } }
  );
}

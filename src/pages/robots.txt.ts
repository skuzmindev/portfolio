import { SITE_URL } from '@/lib/site';

export function GET() {
  return new Response(
    `User-Agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
  );
}

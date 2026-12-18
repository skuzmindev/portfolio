import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The /work list folded into the home page's Work section; /work was in the
  // sitemap, so it 308s rather than 404s. Detail pages still live at /work/:slug.
  async redirects() {
    return [{ source: '/work', destination: '/#work', permanent: true }];
  },
};

export default nextConfig;

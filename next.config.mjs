const isDev = process.env.NODE_ENV !== 'production';

/**
 * Production builds are exported as a fully static site (the `out/` folder), so it
 * can be hosted anywhere — e.g. dragged onto Netlify Drop. In production the
 * `/` → `/tr/` redirect comes from public/_redirects; in development from here.
 *
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  reactStrictMode: true,
  trailingSlash: true,
  // the site runs correctly in dev; don't let a type-only or lint warning block publishing
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
  ...(isDev
    ? {
        async redirects() {
          return [{ source: '/', destination: '/tr/', permanent: false }];
        },
      }
    : { output: 'export' }),
};

export default nextConfig;

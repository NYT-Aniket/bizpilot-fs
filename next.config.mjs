// Merge this rewrites() rule into your existing Next.js config.
const nextConfig = {
  async rewrites() {
    const backend = process.env.BACKEND_URL;
    if (!backend) return [];
    const destination = backend.replace(/\/$/, '');
    return [{ source: '/backend/:path*', destination: destination + '/:path*' }];
  },
};

// OpenNext uses this during local Worker previews; normal `next dev` stays unchanged.
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';
if (process.env.NODE_ENV === 'development') initOpenNextCloudflareForDev();

export default nextConfig;


import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://aiio.brunochikeka.com';
  return [
    '/',
    '/overview',
    '/evidence',
    '/pressure',
    '/scenario',
    '/methods',
    '/historical-analog',
    '/digest',
    '/downloads',
    '/research',
    '/status',
    '/construction',
    '/construction/pilot',
    '/delivery',
    '/project-scenario',
  ].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: path === '/digest' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : 0.7,
  }));
}

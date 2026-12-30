import createMDX from '@next/mdx';
import createNextIntlPlugin from 'next-intl/plugin';

const withMDX = createMDX({});
const withNextIntl = createNextIntlPlugin('./i18n/request.ts');
const staticSite = process.env.SITES_STATIC === '1';

export default withNextIntl(withMDX({
  ...(staticSite ? { output: 'export' } : {}),
  trailingSlash: true,
  images: { unoptimized: true },
  pageExtensions: ['js', 'jsx', 'ts', 'tsx', 'mdx'],
}));

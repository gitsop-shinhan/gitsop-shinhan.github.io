import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

interface SvgRuleCandidate {
  test?: RegExp;
  issuer?: unknown;
  exclude?: RegExp | RegExp[];
}

const isSvgRuleCandidate = (rule: unknown): rule is SvgRuleCandidate => {
  if (!rule || typeof rule !== 'object') {
    return false;
  }

  const candidate = rule as SvgRuleCandidate;
  return candidate.test instanceof RegExp && candidate.test.test('.svg');
};

const pagesBuild = process.env.PAGES_BUILD === '1';
const basePath = pagesBuild ? (process.env.PAGES_BASE_PATH ?? '/gitsop') : '';

const nextConfig: NextConfig = {
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  ...(pagesBuild && {
    output: 'export',
    trailingSlash: true,
    images: { unoptimized: true },
  }),
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
  typescript: { tsconfigPath: 'tsconfig.app.json' },
  transpilePackages: ['@gitsop/api-sdk', '@gitsop/pms-sdk', '@gitsop/mattermost-sdk'],
  experimental: {
    webpackBuildWorker: true,
  },
  webpack(config) {
    const fileLoaderRule = config.module.rules.find(isSvgRuleCandidate);

    if (fileLoaderRule && typeof fileLoaderRule === 'object') {
      config.module.rules.push(
        {
          ...fileLoaderRule,
          test: /\.svg$/i,
          resourceQuery: /url/,
        },
        {
          test: /\.svg$/i,
          issuer: 'issuer' in fileLoaderRule ? fileLoaderRule.issuer : undefined,
          resourceQuery: {
            not: [
              /url/,
            ],
          },
          use: [
            {
              loader: '@svgr/webpack',
              options: {
                icon: true,
                dimensions: false,
                svgo: true,
                svgoConfig: {
                  plugins: [
                    {
                      name: 'removeViewBox',
                      active: false,
                    },
                  ],
                },
              },
            },
          ],
        },
      );

      fileLoaderRule.exclude = /\.svg$/i;
    }

    return config;
  },
};

export default withNextIntl(nextConfig);

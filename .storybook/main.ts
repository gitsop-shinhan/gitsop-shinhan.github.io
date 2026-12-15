import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@storybook/nextjs';

interface SvgRuleCandidate {
  test?: RegExp;
  issuer?: unknown;
  exclude?: RegExp | RegExp[];
  resourceQuery?: unknown;
  use?: unknown;
}

const isSvgRuleCandidate = (rule: unknown): rule is SvgRuleCandidate => {
  if (!rule || typeof rule !== 'object') {
    return false;
  }

  const candidate = rule as SvgRuleCandidate;
  return candidate.test instanceof RegExp && candidate.test.test('.svg');
};

const isStyleIssuer = (issuer: unknown) => (
  issuer instanceof RegExp && issuer.test('test.css')
);

const usesSvgrLoader = (use: unknown) => {
  if (Array.isArray(use)) {
    return use.some((entry) => (
      !!entry && typeof entry === 'object' && 'loader' in entry && entry.loader === '@svgr/webpack'
    ));
  }

  return !!use
    && typeof use === 'object'
    && 'loader' in use
    && use.loader === '@svgr/webpack';
};

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(js|jsx|ts|tsx)'],
  staticDirs: ['../public'],
  framework: {
    name: '@storybook/nextjs',
    options: {},
  },
  webpackFinal: async (config) => {
    const configDir = path.dirname(fileURLToPath(import.meta.url));
    const svgRules = config.module?.rules?.filter(isSvgRuleCandidate) ?? [];
    const fileLoaderRule = svgRules.find((rule) => (
      !isStyleIssuer(rule.issuer)
      && rule.resourceQuery === undefined
      && !usesSvgrLoader(rule.use)
    ));

    config.resolve = config.resolve ?? {};
    config.resolve.alias = {
      ...(config.resolve.alias ?? {}),
      '@': path.resolve(configDir, '../src'),
      '@gitsop/api-sdk': path.resolve(configDir, '../lib/api-sdk/src/index.ts'),
      '@gitsop/admin-sdk': path.resolve(configDir, '../lib/admin-sdk/src/index.ts'),
      '@gitsop/pms-sdk': path.resolve(configDir, '../lib/pms-sdk/src/index.ts'),
      '@gitsop/mattermost-sdk': path.resolve(configDir, '../lib/mattermost-sdk/src/index.ts'),
    };

    if (config.module && fileLoaderRule) {
      svgRules.forEach((rule) => {
        if (
          !isStyleIssuer(rule.issuer)
          && rule.resourceQuery === undefined
          && !usesSvgrLoader(rule.use)
        ) {
          rule.exclude = /\.svg$/i;
        }
      });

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
            not: [/url/],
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
    }

    return config;
  },
};

export default config;

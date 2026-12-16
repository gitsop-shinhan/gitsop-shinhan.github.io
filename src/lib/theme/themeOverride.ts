import { clientFeedback } from '@/i18n/client-feedback';
import type { ThemeConfig } from 'antd/es/config-provider/context';

export const THEME_MODES = ['system', 'light', 'dark'] as const;
export type AppThemeMode = (typeof THEME_MODES)[number];
export const THEME_OVERRIDE_MODES = ['light', 'dark'] as const;
export type AppThemeOverrideMode = (typeof THEME_OVERRIDE_MODES)[number];

type JsonRecord = Record<string, unknown>;

const isPlainObject = (value: unknown): value is JsonRecord => {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
};

const sanitizeToken = (token: unknown): ThemeConfig['token'] | undefined => {
  if (!isPlainObject(token)) {
    return undefined;
  }

  return Object.fromEntries(
    Object.entries(token).filter(([key]) => !key.includes('.')),
  ) as ThemeConfig['token'];
};

const sanitizeComponents = (
  components: unknown,
): ThemeConfig['components'] | undefined => {
  if (!isPlainObject(components)) {
    return undefined;
  }

  return components as unknown as ThemeConfig['components'];
};

export const parseThemeOverrideJson = (rawJson: string): ThemeConfig => {
  let parsed: unknown;

  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error(clientFeedback('themeJson'));
  }

  if (!isPlainObject(parsed)) {
    throw new Error(clientFeedback('themeObject'));
  }

  const token = sanitizeToken(parsed.token);
  const components = sanitizeComponents(parsed.components);

  if (!token && !components) {
    throw new Error(clientFeedback('themeFields'));
  }

  return {
    ...(token ? { token } : {}),
    ...(components ? { components } : {}),
  };
};

export const mergeThemeConfig = (
  baseTheme: ThemeConfig,
  overrideTheme: ThemeConfig | null,
): ThemeConfig => {
  if (!overrideTheme) {
    return baseTheme;
  }

  const mergedComponents = {
    ...(baseTheme.components ?? {}),
    ...(overrideTheme.components ?? {}),
  };

  return {
    ...baseTheme,
    ...overrideTheme,
    token: {
      ...(baseTheme.token ?? {}),
      ...(overrideTheme.token ?? {}),
    },
    components: mergedComponents,
  };
};

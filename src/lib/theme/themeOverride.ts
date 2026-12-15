import type { ThemeConfig } from 'antd/es/config-provider/context';

export const THEME_MODES = ['system', 'light', 'dark'] as const;
export type AppThemeMode = (typeof THEME_MODES)[number];
export const THEME_OVERRIDE_MODES = ['light', 'dark'] as const;
export type AppThemeOverrideMode = (typeof THEME_OVERRIDE_MODES)[number];

const THEME_MODE_STORAGE_KEY = 'gitsop-theme-mode-v1';
const LEGACY_THEME_OVERRIDE_STORAGE_KEY = 'antd-theme-override-v1';
const THEME_OVERRIDE_STORAGE_KEY_BY_MODE: Record<AppThemeOverrideMode, string> = {
  light: 'antd-theme-override-light-v1',
  dark: 'antd-theme-override-dark-v1',
};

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

export const isAppThemeMode = (value: unknown): value is AppThemeMode => {
  return value === 'system' || value === 'light' || value === 'dark';
};

export const getThemeModeStorageKey = () => THEME_MODE_STORAGE_KEY;

export const getLegacyThemeOverrideStorageKey = () =>
  LEGACY_THEME_OVERRIDE_STORAGE_KEY;

export const getThemeOverrideStorageKey = (mode: AppThemeOverrideMode) =>
  THEME_OVERRIDE_STORAGE_KEY_BY_MODE[mode];

export const parseThemeOverrideJson = (rawJson: string): ThemeConfig => {
  let parsed: unknown;

  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('JSON 파싱에 실패했습니다. 문법을 확인해 주세요.');
  }

  if (!isPlainObject(parsed)) {
    throw new Error('JSON 최상위는 객체여야 합니다.');
  }

  const token = sanitizeToken(parsed.token);
  const components = sanitizeComponents(parsed.components);

  if (!token && !components) {
    throw new Error('`token` 또는 `components` 중 최소 1개는 필요합니다.');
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

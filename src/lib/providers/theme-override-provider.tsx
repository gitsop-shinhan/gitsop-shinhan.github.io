'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import type { ThemeConfig } from 'antd/es/config-provider/context';
import { App, ConfigProvider } from 'antd';
import {
  antdDarkAlgorithm,
  antdDarkTheme,
  antdLightAlgorithm,
  antdTheme,
} from '@/lib/theme/antdTheme';
import {
  AppThemeMode,
  AppThemeOverrideMode,
  mergeThemeConfig,
  parseThemeOverrideJson,
} from '@/lib/theme/themeOverride';

type OverrideThemeMap = Record<AppThemeOverrideMode, ThemeConfig | null>;
type OverrideRawJsonMap = Record<AppThemeOverrideMode, string | null>;

interface ThemeOverrideContextType {
  themeMode: AppThemeMode;
  resolvedThemeMode: AppThemeOverrideMode;
  setThemeMode: (mode: AppThemeMode) => void;
  setRouteThemeMode: (mode: AppThemeOverrideMode | null) => void;
  getOverrideRawJson: (mode: AppThemeOverrideMode) => string | null;
  saveThemeOverride: (mode: AppThemeOverrideMode, rawJson: string) => void;
  resetThemeOverride: (mode: AppThemeOverrideMode) => void;
}

const DEFAULT_THEME_MODE: AppThemeMode = 'light';
const EMPTY_OVERRIDE_THEMES: OverrideThemeMap = { light: null, dark: null };
const EMPTY_OVERRIDE_RAW_JSONS: OverrideRawJsonMap = { light: null, dark: null };

const ThemeOverrideContext = createContext<ThemeOverrideContextType | undefined>(
  undefined,
);

export function ThemeOverrideProvider({ children }: { children: ReactNode }) {
  // Always start with server-safe defaults to avoid hydration mismatch.
  const [themeMode, setThemeModeState] = useState<AppThemeMode>(DEFAULT_THEME_MODE);
  const [systemThemeMode, setSystemThemeMode] =
    useState<AppThemeOverrideMode>('light');
  const [routeThemeMode, setRouteThemeModeState] =
    useState<AppThemeOverrideMode | null>(null);
  const [overrideThemes, setOverrideThemes] =
    useState<OverrideThemeMap>(EMPTY_OVERRIDE_THEMES);
  const [overrideRawJsons, setOverrideRawJsons] =
    useState<OverrideRawJsonMap>(EMPTY_OVERRIDE_RAW_JSONS);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const updateThemeMode = () => {
      setSystemThemeMode(mediaQuery.matches ? 'dark' : 'light');
    };

    updateThemeMode();
    mediaQuery.addEventListener('change', updateThemeMode);

    return () => {
      mediaQuery.removeEventListener('change', updateThemeMode);
    };
  }, []);

  const resolvedThemeMode =
    routeThemeMode ?? (themeMode === 'system' ? systemThemeMode : themeMode);

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedThemeMode;
  }, [resolvedThemeMode]);

  const setThemeMode = useCallback((mode: AppThemeMode) => {
    setThemeModeState(mode);
  }, []);

  const setRouteThemeMode = useCallback((mode: AppThemeOverrideMode | null) => {
    setRouteThemeModeState(mode);
  }, []);

  const saveThemeOverride = useCallback((mode: AppThemeOverrideMode, rawJson: string) => {
    const parsed = parseThemeOverrideJson(rawJson);
    setOverrideThemes((prev) => ({ ...prev, [mode]: parsed }));
    setOverrideRawJsons((prev) => ({ ...prev, [mode]: rawJson }));
  }, []);

  const resetThemeOverride = useCallback((mode: AppThemeOverrideMode) => {
    setOverrideThemes((prev) => ({ ...prev, [mode]: null }));
    setOverrideRawJsons((prev) => ({ ...prev, [mode]: null }));
  }, []);

  const getOverrideRawJson = useCallback(
    (mode: AppThemeOverrideMode) => overrideRawJsons[mode],
    [overrideRawJsons],
  );

  const baseTheme = resolvedThemeMode === 'dark' ? antdDarkTheme : antdTheme;
  const overrideTheme = overrideThemes[resolvedThemeMode];

  const resolvedTheme = useMemo(() => {
    const merged = mergeThemeConfig(baseTheme, overrideTheme);

    return {
      ...merged,
      algorithm:
        resolvedThemeMode === 'dark'
          ? antdDarkAlgorithm
          : antdLightAlgorithm,
    };
  }, [baseTheme, overrideTheme, resolvedThemeMode]);

  const contextValue = useMemo(
    () => ({
      themeMode,
      resolvedThemeMode,
      setThemeMode,
      setRouteThemeMode,
      getOverrideRawJson,
      saveThemeOverride,
      resetThemeOverride,
    }),
    [
      themeMode,
      resolvedThemeMode,
      setThemeMode,
      setRouteThemeMode,
      getOverrideRawJson,
      saveThemeOverride,
      resetThemeOverride,
    ],
  );

  return (
    <ThemeOverrideContext.Provider value={contextValue}>
      <ConfigProvider theme={resolvedTheme}>
        <App>{children}</App>
      </ConfigProvider>
    </ThemeOverrideContext.Provider>
  );
}

export function useThemeOverride() {
  const context = useContext(ThemeOverrideContext);
  if (context === undefined) {
    throw new Error(
      'useThemeOverride must be used within a ThemeOverrideProvider',
    );
  }
  return context;
}

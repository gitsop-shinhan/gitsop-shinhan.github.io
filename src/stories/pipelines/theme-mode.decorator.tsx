import { type ReactNode, useEffect } from 'react';
import { ThemeOverrideProvider, useThemeOverride } from '@/lib/providers/theme-override-provider';

export type PipelineStoryThemeMode = 'light' | 'dark';

const THEME_MODE_STORAGE_KEY = 'gitsop-theme-mode-v1';

function PipelineThemeSync({ themeMode }: { themeMode: PipelineStoryThemeMode }) {
  const { setThemeMode } = useThemeOverride();

  useEffect(() => {
    const previousThemeMode = localStorage.getItem(THEME_MODE_STORAGE_KEY);
    const previousDatasetTheme = document.documentElement.dataset.theme;

    localStorage.setItem(THEME_MODE_STORAGE_KEY, themeMode);
    setThemeMode(themeMode);
    document.documentElement.dataset.theme = themeMode;

    return () => {
      if (previousThemeMode === null) {
        localStorage.removeItem(THEME_MODE_STORAGE_KEY);
      } else {
        localStorage.setItem(THEME_MODE_STORAGE_KEY, previousThemeMode);
      }

      if (previousDatasetTheme === undefined) {
        delete document.documentElement.dataset.theme;
      } else {
        document.documentElement.dataset.theme = previousDatasetTheme;
      }
    };
  }, [setThemeMode, themeMode]);

  return null;
}

export function PipelineStoryThemeDecorator({
  themeMode = 'light',
  children,
}: {
  themeMode?: PipelineStoryThemeMode;
  children: ReactNode;
}) {
  return (
    <ThemeOverrideProvider>
      <PipelineThemeSync themeMode={themeMode} />
      <div style={{ minHeight: '100vh', background: 'var(--color-bg-page)' }}>
        {children}
      </div>
    </ThemeOverrideProvider>
  );
}

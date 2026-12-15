import { type ComponentProps, useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import LoginThemeBoundary from '@/app/login/_components/LoginThemeBoundary';
import LoginScreen from '@/components/auth/login-screen';
import { ThemeOverrideProvider, useThemeOverride } from '@/lib/providers/theme-override-provider';
import { loginScreenScenarios } from '../scenarios/loginScreen.scenarios';

type StoryArgs = ComponentProps<typeof LoginScreen> & {
  themeMode?: 'light' | 'dark';
};

function LoginScreenThemeSync({ themeMode }: { themeMode: 'light' | 'dark' }) {
  const { setThemeMode } = useThemeOverride();

  useEffect(() => {
    const previousThemeMode = localStorage.getItem('gitsop-theme-mode-v1');
    const previousDatasetTheme = document.documentElement.dataset.theme;

    localStorage.setItem('gitsop-theme-mode-v1', themeMode);
    setThemeMode(themeMode);
    document.documentElement.dataset.theme = themeMode;

    return () => {
      if (previousThemeMode === null) {
        localStorage.removeItem('gitsop-theme-mode-v1');
      } else {
        localStorage.setItem('gitsop-theme-mode-v1', previousThemeMode);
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

function LoginScreenStoryShell({
  themeMode = 'light',
  ...args
}: StoryArgs) {
  return (
    <ThemeOverrideProvider>
      <LoginScreenThemeSync themeMode={themeMode} />
      <LoginThemeBoundary>
        <LoginScreen {...args} />
      </LoginThemeBoundary>
    </ThemeOverrideProvider>
  );
}

const meta = {
  title: 'Auth/LoginScreen',
  component: LoginScreenStoryShell,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof LoginScreenStoryShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: {
    ...loginScreenScenarios.happyPath,
    themeMode: 'light',
  },
};

export const HappyPathDarkEnvironment: Story = {
  args: {
    ...loginScreenScenarios.happyPath,
    themeMode: 'dark',
  },
};

export const InvalidCredentials: Story = {
  args: {
    ...loginScreenScenarios.happyPath,
    error: 'Incorrect ID or password.',
  },
};

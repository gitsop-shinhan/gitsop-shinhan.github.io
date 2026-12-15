import { type ComponentProps, useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import BackButton from '@/components/common/back-button';
import { ThemeOverrideProvider, useThemeOverride } from '@/lib/providers/theme-override-provider';
import { backButtonScenarios } from '../scenarios/backButton.scenarios';

type StoryArgs = ComponentProps<typeof BackButton> & {
  themeMode?: 'light' | 'dark';
};

function BackButtonThemeSync({ themeMode }: { themeMode: 'light' | 'dark' }) {
  const { setThemeMode } = useThemeOverride();

  useEffect(() => {
    setThemeMode(themeMode);
    document.documentElement.dataset.theme = themeMode;
    return () => {
      document.documentElement.dataset.theme = 'light';
    };
  }, [setThemeMode, themeMode]);

  return null;
}

function BackButtonStoryShell({
  themeMode = 'light',
  ...args
}: StoryArgs) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('gitsop-theme-mode-v1', themeMode);
    document.documentElement.dataset.theme = themeMode;
  }

  return (
    <ThemeOverrideProvider>
      <BackButtonThemeSync themeMode={themeMode} />
      <div
        style={{
          minHeight: '100vh',
          padding: 24,
          background: 'var(--color-bg-page)',
        }}
      >
        <BackButton {...args} />
      </div>
    </ThemeOverrideProvider>
  );
}

const meta = {
  title: 'Common/BackButton',
  component: BackButtonStoryShell,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof BackButtonStoryShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: {
    ...backButtonScenarios.happyPath,
    themeMode: 'light',
  },
};

export const HappyPathDark: Story = {
  args: {
    ...backButtonScenarios.happyPath,
    themeMode: 'dark',
  },
};

export const EmptyResult: Story = {
  args: {
    ...backButtonScenarios.emptyResult,
    themeMode: 'light',
  },
};

export const EmptyResultDark: Story = {
  args: {
    ...backButtonScenarios.emptyResult,
    themeMode: 'dark',
  },
};

export const Error: Story = {
  args: {
    ...backButtonScenarios.error,
    themeMode: 'light',
  },
};

export const SlowNetwork: Story = {
  args: {
    ...backButtonScenarios.slowNetwork,
    themeMode: 'light',
  },
};

import { type ComponentProps, useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Card } from 'antd';
import CommitListScreen from '@/components/commits/commit-list-screen';
import { ThemeOverrideProvider, useThemeOverride } from '@/lib/providers/theme-override-provider';
import { commitListScreenScenarios } from '../scenarios/commitListScreen.scenarios';

type StoryArgs = ComponentProps<typeof CommitListScreen> & {
  themeMode?: 'light' | 'dark';
};

function CommitListScreenThemeSync({ themeMode }: { themeMode: 'light' | 'dark' }) {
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

function CommitListScreenStoryShell({
  themeMode = 'light',
  ...args
}: StoryArgs) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('gitsop-theme-mode-v1', themeMode);
    document.documentElement.dataset.theme = themeMode;
  }

  return (
    <ThemeOverrideProvider>
      <CommitListScreenThemeSync themeMode={themeMode} />
      <div style={{ padding: 24, background: 'var(--color-bg-page)', minHeight: '100vh' }}>
        <Card
          variant="borderless"
          style={{ maxWidth: 1280, margin: '0 auto', background: 'transparent' }}
          styles={{ body: { padding: 0 } }}
        >
          <CommitListScreen {...args} />
        </Card>
      </div>
    </ThemeOverrideProvider>
  );
}

const meta = {
  title: 'Commits/CommitListScreen',
  component: CommitListScreenStoryShell,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof CommitListScreenStoryShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: {
    ...commitListScreenScenarios.happyPath,
    themeMode: 'light',
  },
};

export const HappyPathDark: Story = {
  args: {
    ...commitListScreenScenarios.happyPath,
    themeMode: 'dark',
  },
};

export const EmptyResult: Story = {
  args: {
    ...commitListScreenScenarios.emptyResult,
    themeMode: 'light',
  },
};

export const Error: Story = {
  args: {
    ...commitListScreenScenarios.error,
    themeMode: 'light',
  },
};

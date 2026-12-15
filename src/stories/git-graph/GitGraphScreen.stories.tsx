import { type ComponentProps, useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Card } from 'antd';
import GitGraphScreen from '@/components/git-graph/git-graph-screen';
import { ThemeOverrideProvider, useThemeOverride } from '@/lib/providers/theme-override-provider';
import { gitGraphScenarios } from '../scenarios/gitGraph.scenarios';

type StoryArgs = ComponentProps<typeof GitGraphScreen> & {
  themeMode?: 'light' | 'dark';
};

function GitGraphThemeSync({ themeMode }: { themeMode: 'light' | 'dark' }) {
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

function GitGraphStoryShell({
  themeMode = 'light',
  ...args
}: StoryArgs) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('gitsop-theme-mode-v1', themeMode);
    document.documentElement.dataset.theme = themeMode;
  }

  return (
    <ThemeOverrideProvider>
      <GitGraphThemeSync themeMode={themeMode} />
      <div style={{ padding: 24, background: 'var(--color-bg-page)', minHeight: '100vh' }}>
        <Card style={{ maxWidth: 1400, margin: '0 auto', borderRadius: 16 }}>
          <GitGraphScreen {...args} />
        </Card>
      </div>
    </ThemeOverrideProvider>
  );
}

const meta = {
  title: 'Routes/GitGraph/Screen',
  component: GitGraphStoryShell,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof GitGraphStoryShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: {
    ...gitGraphScenarios.happyPath,
    themeMode: 'light',
  },
};

export const EmptyResult: Story = {
  args: {
    ...gitGraphScenarios.emptyResult,
    themeMode: 'light',
  },
};

export const Error: Story = {
  args: {
    ...gitGraphScenarios.error,
    themeMode: 'light',
  },
};

export const DarkHappyPath: Story = {
  args: {
    ...gitGraphScenarios.happyPath,
    themeMode: 'dark',
  },
};

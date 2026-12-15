import { type ComponentProps, useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Card } from 'antd';
import CommitList from '@/components/common/commit-list';
import { ThemeOverrideProvider, useThemeOverride } from '@/lib/providers/theme-override-provider';
import { commitListScenarios } from '../scenarios/commitList.scenarios';

type StoryArgs = ComponentProps<typeof CommitList> & {
  themeMode?: 'light' | 'dark';
};

function CommitListThemeSync({ themeMode }: { themeMode: 'light' | 'dark' }) {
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

function CommitListStoryShell({
  themeMode = 'light',
  ...args
}: StoryArgs) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('gitsop-theme-mode-v1', themeMode);
    document.documentElement.dataset.theme = themeMode;
  }

  return (
    <ThemeOverrideProvider>
      <CommitListThemeSync themeMode={themeMode} />
      <div style={{ padding: 24, background: 'var(--color-bg-page)', minHeight: '100vh' }}>
        <Card
          variant="borderless"
          style={{ maxWidth: 980, margin: '0 auto', background: 'transparent' }}
          styles={{ body: { padding: 0 } }}
        >
          <CommitList {...args} />
        </Card>
      </div>
    </ThemeOverrideProvider>
  );
}

const meta = {
  title: 'Common/CommitList',
  component: CommitListStoryShell,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof CommitListStoryShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: {
    ...commitListScenarios.happyPath,
    themeMode: 'light',
  },
};

export const HappyPathDark: Story = {
  args: {
    ...commitListScenarios.happyPath,
    themeMode: 'dark',
  },
};

export const EmptyResult: Story = {
  args: {
    ...commitListScenarios.emptyResult,
    themeMode: 'light',
  },
};

export const Error: Story = {
  args: {
    ...commitListScenarios.error,
    themeMode: 'light',
  },
};

export const SlowNetwork: Story = {
  args: {
    ...commitListScenarios.slowNetwork,
    themeMode: 'light',
  },
};

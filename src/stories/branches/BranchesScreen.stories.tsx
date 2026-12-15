import { type ComponentProps, useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import BranchesScreen from '@/components/branches/branches-screen';
import { ThemeOverrideProvider, useThemeOverride } from '@/lib/providers/theme-override-provider';
import { branchesScenarios } from '../scenarios/branches.scenarios';

type StoryArgs = ComponentProps<typeof BranchesScreen> & {
  themeMode?: 'light' | 'dark';
};

function BranchesThemeSync({ themeMode }: { themeMode: 'light' | 'dark' }) {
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

function BranchesScreenStoryShell({
  themeMode = 'light',
  ...args
}: StoryArgs) {
  return (
    <ThemeOverrideProvider>
      <BranchesThemeSync themeMode={themeMode} />
      <div style={{ minHeight: '100vh', background: 'var(--color-bg-page)' }}>
        <BranchesScreen {...args} />
      </div>
    </ThemeOverrideProvider>
  );
}

const meta = {
  title: 'Routes/Branches/Screen',
  component: BranchesScreenStoryShell,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof BranchesScreenStoryShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: {
    ...branchesScenarios.happyPath,
    themeMode: 'light',
  },
};

export const HappyPathDark: Story = {
  args: {
    ...branchesScenarios.happyPath,
    themeMode: 'dark',
  },
};

export const LongList: Story = {
  args: {
    ...branchesScenarios.longList,
    themeMode: 'light',
  },
};

export const LongListDark: Story = {
  args: {
    ...branchesScenarios.longList,
    themeMode: 'dark',
  },
};

export const EmptyResult: Story = {
  args: {
    ...branchesScenarios.emptyResult,
    themeMode: 'light',
  },
};

export const EmptyResultDark: Story = {
  args: {
    ...branchesScenarios.emptyResult,
    themeMode: 'dark',
  },
};

export const Error: Story = {
  args: {
    ...branchesScenarios.error,
    themeMode: 'light',
  },
};

export const ErrorDark: Story = {
  args: {
    ...branchesScenarios.error,
    themeMode: 'dark',
  },
};

export const SlowNetwork: Story = {
  args: {
    ...branchesScenarios.slowNetwork,
    themeMode: 'light',
  },
};

export const SlowNetworkDark: Story = {
  args: {
    ...branchesScenarios.slowNetwork,
    themeMode: 'dark',
  },
};

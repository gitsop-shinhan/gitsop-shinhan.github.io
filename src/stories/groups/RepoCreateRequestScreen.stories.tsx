import { type ComponentProps, useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import RepoCreateRequestScreen from '@/components/groups/repo-create-request-screen';
import { ThemeOverrideProvider, useThemeOverride } from '@/lib/providers/theme-override-provider';
import { repoCreateRequestScenarios } from '../scenarios/repoCreateRequest.scenarios';

type StoryArgs = ComponentProps<typeof RepoCreateRequestScreen> & {
  themeMode?: 'light' | 'dark';
};

function RepoCreateRequestThemeSync({ themeMode }: { themeMode: 'light' | 'dark' }) {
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

function RepoCreateRequestScreenStoryShell({
  themeMode = 'light',
  ...args
}: StoryArgs) {
  return (
    <ThemeOverrideProvider>
      <RepoCreateRequestThemeSync themeMode={themeMode} />
      <div style={{ minHeight: '100vh', padding: 24, background: 'var(--ant-color-bg-layout)' }}>
        <RepoCreateRequestScreen {...args} />
      </div>
    </ThemeOverrideProvider>
  );
}

const meta = {
  title: 'Routes/Groups/RepoCreateRequest',
  component: RepoCreateRequestScreenStoryShell,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof RepoCreateRequestScreenStoryShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: {
    ...repoCreateRequestScenarios.happyPath,
    themeMode: 'light',
  },
};

export const ProjectSettingsRequired: Story = {
  args: {
    ...repoCreateRequestScenarios.projectSettingsRequired,
    themeMode: 'light',
  },
};

export const HappyPathDark: Story = {
  args: {
    ...repoCreateRequestScenarios.happyPath,
    themeMode: 'dark',
  },
};

export const EmptyResult: Story = {
  args: {
    ...repoCreateRequestScenarios.emptyResult,
    themeMode: 'light',
  },
};

export const EmptyResultDark: Story = {
  args: {
    ...repoCreateRequestScenarios.emptyResult,
    themeMode: 'dark',
  },
};

export const Error: Story = {
  args: {
    ...repoCreateRequestScenarios.error,
    themeMode: 'light',
  },
};

export const ErrorDark: Story = {
  args: {
    ...repoCreateRequestScenarios.error,
    themeMode: 'dark',
  },
};

export const DuplicateNameError: Story = {
  args: {
    ...repoCreateRequestScenarios.duplicateNameError,
    themeMode: 'light',
  },
};

export const DuplicateNameErrorDark: Story = {
  args: {
    ...repoCreateRequestScenarios.duplicateNameError,
    themeMode: 'dark',
  },
};

export const SlowNetwork: Story = {
  args: {
    ...repoCreateRequestScenarios.slowNetwork,
    themeMode: 'light',
  },
};

export const SlowNetworkDark: Story = {
  args: {
    ...repoCreateRequestScenarios.slowNetwork,
    themeMode: 'dark',
  },
};

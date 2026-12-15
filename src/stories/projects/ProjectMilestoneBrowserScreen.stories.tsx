import { type ComponentProps, useLayoutEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import ProjectMilestoneBrowserScreen from '@/components/projects/project-milestone-browser-screen';
import { ThemeOverrideProvider, useThemeOverride } from '@/lib/providers/theme-override-provider';
import { projectMilestoneBrowserScenarios } from '../scenarios/projectMilestoneBrowser.scenarios';

type StoryArgs = ComponentProps<typeof ProjectMilestoneBrowserScreen> & {
  themeMode?: 'light' | 'dark';
};

const THEME_MODE_STORAGE_KEY = 'gitsop-theme-mode-v1';

function ProjectMilestoneBrowserThemeSync({ themeMode }: { themeMode: 'light' | 'dark' }) {
  const { setThemeMode } = useThemeOverride();

  useLayoutEffect(() => {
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

function ProjectMilestoneBrowserStoryShell({
  themeMode = 'light',
  ...args
}: StoryArgs) {
  return (
    <ThemeOverrideProvider>
      <ProjectMilestoneBrowserThemeSync themeMode={themeMode} />
      <div style={{ minHeight: '100vh', background: 'var(--color-bg-page)' }}>
        <ProjectMilestoneBrowserScreen {...args} />
      </div>
    </ThemeOverrideProvider>
  );
}

const meta = {
  title: 'Routes/Projects/Milestone Browser Screen',
  component: ProjectMilestoneBrowserStoryShell,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof ProjectMilestoneBrowserStoryShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: {
    ...projectMilestoneBrowserScenarios.happyPath,
    themeMode: 'light',
  },
};

export const ListView: Story = {
  args: {
    ...projectMilestoneBrowserScenarios.listView,
    themeMode: 'light',
  },
};

export const DetailPanelOpen: Story = {
  args: {
    ...projectMilestoneBrowserScenarios.detailPanelOpen,
    themeMode: 'light',
  },
};

export const TicketDetailOpen: Story = {
  args: {
    ...projectMilestoneBrowserScenarios.ticketDetailOpen,
    themeMode: 'light',
  },
};

export const QuarterScale: Story = {
  args: {
    ...projectMilestoneBrowserScenarios.quarterScale,
    themeMode: 'light',
  },
};

export const YearScale: Story = {
  args: {
    ...projectMilestoneBrowserScenarios.yearScale,
    themeMode: 'light',
  },
};

export const OffscreenNavigation: Story = {
  args: {
    ...projectMilestoneBrowserScenarios.offscreenNavigation,
    themeMode: 'light',
  },
};

export const EmptyResult: Story = {
  args: {
    ...projectMilestoneBrowserScenarios.emptyResult,
    themeMode: 'light',
  },
};

export const Error: Story = {
  args: {
    ...projectMilestoneBrowserScenarios.error,
    themeMode: 'light',
  },
};

export const SlowNetwork: Story = {
  args: {
    ...projectMilestoneBrowserScenarios.slowNetwork,
    themeMode: 'light',
  },
};

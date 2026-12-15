import { type ComponentProps, useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import ProjectKanbanScreen from '@/components/projects/project-kanban-screen';
import { ThemeOverrideProvider, useThemeOverride } from '@/lib/providers/theme-override-provider';
import { projectKanbanScenarios } from '../scenarios/projectKanban.scenarios';

type StoryArgs = ComponentProps<typeof ProjectKanbanScreen> & {
  themeMode?: 'light' | 'dark';
};

function KanbanThemeSync({ themeMode }: { themeMode: 'light' | 'dark' }) {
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

function ProjectKanbanStoryShell({
  themeMode = 'light',
  ...args
}: StoryArgs) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('gitsop-theme-mode-v1', themeMode);
    document.documentElement.dataset.theme = themeMode;
  }

  return (
    <ThemeOverrideProvider>
      <KanbanThemeSync themeMode={themeMode} />
      <div style={{ minHeight: '100vh', background: 'var(--color-bg-page)' }}>
        <ProjectKanbanScreen {...args} />
      </div>
    </ThemeOverrideProvider>
  );
}

const meta = {
  title: 'Routes/Projects/Board Screen',
  component: ProjectKanbanStoryShell,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof ProjectKanbanStoryShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: {
    ...projectKanbanScenarios.happyPath,
    themeMode: 'light',
  },
};

export const HappyPathDark: Story = {
  args: {
    ...projectKanbanScenarios.happyPath,
    themeMode: 'dark',
  },
};

export const DetailOpen: Story = {
  args: {
    ...projectKanbanScenarios.detailOpen,
    themeMode: 'light',
  },
};

export const LimitReached: Story = {
  args: {
    ...projectKanbanScenarios.limitReached,
    themeMode: 'light',
  },
};

export const EmptyResult: Story = {
  args: {
    ...projectKanbanScenarios.emptyResult,
    themeMode: 'light',
  },
};

export const Error: Story = {
  args: {
    ...projectKanbanScenarios.error,
    themeMode: 'light',
  },
};

export const NoProjects: Story = {
  args: {
    ...projectKanbanScenarios.noProjects,
    themeMode: 'light',
  },
};

export const SlowNetwork: Story = {
  args: {
    ...projectKanbanScenarios.slowNetwork,
    themeMode: 'light',
  },
};

export const MovePending: Story = {
  args: {
    ...projectKanbanScenarios.movePending,
    themeMode: 'light',
  },
};

export const ExpandedColumn: Story = {
  args: {
    ...projectKanbanScenarios.expandedColumn,
    themeMode: 'light',
  },
};

export const EditingBoardTitle: Story = {
  args: {
    ...projectKanbanScenarios.editingBoardTitle,
    themeMode: 'light',
  },
};

export const MoveError: Story = {
  args: {
    ...projectKanbanScenarios.moveError,
    themeMode: 'light',
  },
};

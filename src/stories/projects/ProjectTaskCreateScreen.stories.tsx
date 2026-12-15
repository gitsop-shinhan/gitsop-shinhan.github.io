import { type ComponentProps, useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Drawer as AntDrawer } from 'antd';
import ProjectTaskCreateScreen from '@/components/projects/project-task-create-screen';
import kanbanStyles from '@/components/projects/project-kanban-screen/project-kanban-screen.module.css';
import { projectSidePanelDrawerSize } from '@/lib/constants/drawer';
import { ThemeOverrideProvider, useThemeOverride } from '@/lib/providers/theme-override-provider';
import { projectTaskCreateScenarios } from '../scenarios/projectTaskCreate.scenarios';

type StoryArgs = ComponentProps<typeof ProjectTaskCreateScreen> & {
  themeMode?: 'light' | 'dark';
};

function TaskCreateThemeSync({ themeMode }: { themeMode: 'light' | 'dark' }) {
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

function TaskCreateStoryShell({
  themeMode = 'light',
  ...args
}: StoryArgs) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('gitsop-theme-mode-v1', themeMode);
    document.documentElement.dataset.theme = themeMode;
  }

  return (
    <ThemeOverrideProvider>
      <TaskCreateThemeSync themeMode={themeMode} />
      <div style={{ minHeight: '100vh', background: 'var(--color-bg-page)' }}>
        {args.variant === 'drawer' ? (
          <div style={{ minHeight: '100vh', position: 'relative' }}>
            <AntDrawer
              open
              mask={false}
              getContainer={false}
              size={projectSidePanelDrawerSize}
              title={args.data.title}
              className={kanbanStyles.taskCreateDrawer}
              onClose={() => {}}
            >
              <ProjectTaskCreateScreen {...args} />
            </AntDrawer>
          </div>
        ) : (
          <ProjectTaskCreateScreen {...args} />
        )}
      </div>
    </ThemeOverrideProvider>
  );
}

const meta = {
  title: 'Routes/Projects/Task Create Screen',
  component: TaskCreateStoryShell,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof TaskCreateStoryShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: {
    ...projectTaskCreateScenarios.happyPath,
    themeMode: 'light',
  },
};

export const EmptyResult: Story = {
  args: {
    ...projectTaskCreateScenarios.emptyResult,
    themeMode: 'light',
  },
};

export const Error: Story = {
  args: {
    ...projectTaskCreateScenarios.error,
    themeMode: 'light',
  },
};

export const SlowNetwork: Story = {
  args: {
    ...projectTaskCreateScenarios.slowNetwork,
    themeMode: 'light',
  },
};

export const DrawerLight: Story = {
  args: {
    ...projectTaskCreateScenarios.drawer,
    variant: 'drawer',
    themeMode: 'light',
  },
};

export const DrawerDark: Story = {
  args: {
    ...projectTaskCreateScenarios.drawer,
    variant: 'drawer',
    themeMode: 'dark',
  },
};

import type { Meta, StoryObj } from '@storybook/react';
import { useEffect, useState, type ComponentProps } from 'react';
import PipelineListScreen from '@/components/pipelines/pipeline-list-screen';
import { pipelineListScenarios } from '../scenarios/pipelineList.scenarios';
import {
  PipelineStoryThemeDecorator,
  type PipelineStoryThemeMode,
} from './theme-mode.decorator';

type StoryArgs = ComponentProps<typeof PipelineListScreen> & {
  themeMode?: PipelineStoryThemeMode;
};

const meta = {
  title: 'Routes/Pipelines/List',
  component: PipelineListScreenStoryShell,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof PipelineListScreenStoryShell>;

export default meta;

type Story = StoryObj<typeof meta>;
function PipelineListScreenStoryShell({
  themeMode = 'light',
  ...args
}: StoryArgs) {
  const [activeFilterTab, setActiveFilterTab] = useState<'all' | 'finished'>(
    args.activeFilterTab ?? 'all',
  );

  useEffect(() => {
    setActiveFilterTab(args.activeFilterTab ?? 'all');
  }, [args.activeFilterTab]);

  return (
    <PipelineStoryThemeDecorator themeMode={themeMode}>
      <PipelineListScreen
        {...args}
        activeFilterTab={activeFilterTab}
        onFilterTabChange={(nextTab) => {
          setActiveFilterTab(nextTab);
        }}
      />
    </PipelineStoryThemeDecorator>
  );
}

function ControlledPaginationStory({
  themeMode = 'light',
  ...args
}: StoryArgs) {
  const [currentPage, setCurrentPage] = useState(1);
  const [activeFilterTab, setActiveFilterTab] = useState<'all' | 'finished'>(
    args.activeFilterTab ?? 'all',
  );

  useEffect(() => {
    setActiveFilterTab(args.activeFilterTab ?? 'all');
  }, [args.activeFilterTab]);

  return (
    <PipelineStoryThemeDecorator themeMode={themeMode}>
      <PipelineListScreen
        {...args}
        currentPage={currentPage}
        activeFilterTab={activeFilterTab}
        onFilterTabChange={(nextTab) => {
          setActiveFilterTab(nextTab);
        }}
        onPageChange={(page) => {
          setCurrentPage(page);
        }}
      />
    </PipelineStoryThemeDecorator>
  );
}

export const HappyPath: Story = {
  render: (args) => <PipelineListScreenStoryShell {...args} />,
  args: {
    ...pipelineListScenarios.happyPath,
    themeMode: 'light',
  },
};

export const EmptyResult: Story = {
  render: (args) => <PipelineListScreenStoryShell {...args} />,
  args: {
    ...pipelineListScenarios.emptyResult,
    themeMode: 'light',
  },
};

export const Error: Story = {
  render: (args) => <PipelineListScreenStoryShell {...args} />,
  args: {
    ...pipelineListScenarios.error,
    themeMode: 'light',
  },
};

export const SlowNetwork: Story = {
  render: (args) => <PipelineListScreenStoryShell {...args} />,
  args: {
    ...pipelineListScenarios.slowNetwork,
    themeMode: 'light',
  },
};

export const FinishedTab: Story = {
  render: (args) => <PipelineListScreenStoryShell {...args} />,
  args: {
    ...pipelineListScenarios.finishedTab,
    themeMode: 'light',
  },
};

export const ControlledPagination: Story = {
  render: (args) => <ControlledPaginationStory {...args} />,
  args: {
    ...pipelineListScenarios.controlledPagination,
    themeMode: 'light',
  },
};

export const PageDetailsHydration: Story = {
  render: (args) => <PipelineListScreenStoryShell {...args} />,
  args: {
    ...pipelineListScenarios.pageDetailsHydration,
    themeMode: 'light',
  },
};
